import { AIR_DENSITY, G, type Axle, type CarModel, type Four } from "./model.ts";
import { lockedShift } from "./diff.ts";
import { bodyOf, type Settled, type Stance } from "./stance.ts";

/*
 * 某一刻四个轮胎出多少力，车头、前轮、每个车轮各斜多少。这里只管解一组方程，问什么、怎么用在 wheels.ts。
 *
 * 所有的力和加速度都按车身自己的方向分：向前是 X，向弯内是 Y。车头比路线多转进弯里 nose，于是
 *   车身往前的加速度 = ax·cos nose + ay·sin nose，往弯内的 = ay·cos nose − ax·sin nose。
 * 过弯的加速度有一小份落在“往前”上，所以匀速过弯也会把载荷从前轴搬到后轴。
 *
 * 角度：
 * - 后轴的侧偏角定了，车头就定了：后轴走的方向由路线和轴距决定
 * - 前轴走的方向也由路线决定，前轮再往里多转一个侧偏角，就是打了多少方向
 * - 内侧轮离弯心近，走得慢，前后轮走的方向也比外侧轮斜得多一点；再加上束角，每个车轮的侧偏角都不一样
 *
 * 力：每个车轮的纵向力沿着车轮，侧向力垂直于车轮，车轮斜了，力就跟着斜。四个车轮合起来要满足三条：
 *   往前的合力 = 质量 × 往前的加速度 + 空气阻力（贴着路线往后拉）
 *   往弯内的合力 = 质量 × 往弯内的加速度
 *   绕重心的力矩 = 转动惯量 × 车头转动的加减速
 * 前轮斜着，外侧前轮的侧向力往后歪得更多、离重心半个轮距，会把车头往弯外拽；这一份在第三条里。
 *
 * 未知数是四个：前轴、后轴的侧偏角，一共要推多大力，前轴的侧向力。猜一组，算一遍（pass），得到新的一组，再猜，直到不变。
 *
 * 简化：重心随侧倾往外挪的那一点不计力矩；车头和路线的夹角还在变，它让车头多转、少转的那一点也不计；不计滚动阻力
 */

/** 问的是哪根轴用掉多少；now 是问此刻真正的力 */
export type Ask = Axle | "now";
/** 每根轴用掉了多少。求极限时只要这些 */
export interface Used {
  /** 每根轴要出的侧向力 N；这个侧偏角下拿得出的 N；斜到完全滑动时能出的 N */
  need: Record<Axle, number>; have: Record<Axle, number>; room: Record<Axle, number>;
  /** 每根轴两个车轮里，纵向力更接近圈边的那个，用掉了几成。1 就是抱死或空转 */
  lock: Record<Axle, number>;
  /** 四个车轮的纵向力合计 N */
  push: number;
}
/** 解好的一刻 */
export interface Solved extends Used {
  stance: Stance;
  /** 车轮相对路面的倾斜 rad，顶部朝弯内倒为正 */
  lean: Four;
  /** 摩擦椭圆的纵向、侧向半轴 N。侧向取这个车轮正在推的那一边 */
  gripX: Four; gripY: Four;
  /** 纵向力 N，驱动为正；侧向力 N，指向弯内为正。都按车轮自己的方向 */
  fx: Four; side: Four;
  /** 两根轴的侧偏角 rad，和侧向力同号 */
  slip: Record<Axle, number>;
  /** 四个数是不是都不再变。不是，力就加不平，这一刻不能算数 */
  sure: boolean;
  /** 车头比路线多转进弯里多少 rad，前轮相对车头转了多少 rad */
  nose: number; steer: number;
}

/**
 * 问前轴还剩多少时，后轴的侧偏角最多算到完全滑动时的几成（这时后轴用掉 97%）。这是约定，不是测出来的。
 * 后轴用掉最后这 3% 时，侧偏角猛增，拖拽也猛增：刹车时替前轮刹掉一部分，加油时让差速器更用力地推着车头转弯，前轮反而松一口气。
 * 照实算，前轴的用量就会先冒个尖、再落下去；尖顶刚好碰到 1 的那一格滑块，平衡会突然跳两三个百分点。
 * 前轴能不能撑住，不该指望后轴快滑走，所以不算这一份。弯中用不到它；出弯时前轴的倍数靠它，改成 0.6 或 1，出弯那一格会差两三个百分点
 */
const CALM = 0.7;
/**
 * 反过来，刹车时问后轴还剩多少，前轴的侧偏角也只算到完全滑动时的这几成。同样是约定，不是测出来的，理由也一样：
 * 前轴刚过自己的极限，侧偏角就猛增，拖拽替后轮刹掉一部分，后轴反而松一口气，入弯的平衡跟着滑块突然跳一截。
 * 不要这一条（写成 1），慢、中、快三个弯入弯的平衡是 +23.1 / +13.7 / +4.5，有它是 +22.2 / +13.0 / +3.2；弯中和出弯不刹车，不受影响
 */
const CALM_F = 0.7;
/** 上一条随刹车慢慢加上：轮胎要出的减速力到了车重的这么多，才算全用上。一刹车就全用上的话，平衡会在那里跳一下 */
const HEAVY = 0.3;
/** 求最好的侧偏角时，往回挪多少 rad 再算一遍。离合片锁住和松开的分界两边，斜率不一样，挪大了会跨过去；算得准时就挪小一点 */
const NUDGE = 0.01, NIP = 0.002;
/** 侧偏角每多 1 rad，要出的力多几成。还没算过时先用这个数 */
const CLIMB = 0.4;
/** 算到多准：角度 rad、力 N；flat：最好的侧偏角离得这么近就不再挪，这根轴的用量在那里是平的，另一根轴的却会跟着变。此刻的力要给画面和测试用，算得准一些 */
const ROUGH = { angle: 1e-5, force: 0.2, height: 1e-7, flat: 5e-4 }, FINE = { angle: 1e-9, force: 1e-4, height: 1e-9, flat: 2e-5 };
/** 停不下来时，力加得差不到这么多 N，就当作解出来了。一辆车的轮胎一共要出一万多 N */
const EVEN = 0.05;
/** 用量不到这么多，离极限还远，最好的侧偏角差一点也不要紧，不量斜率 */
const ASK = 0.8;
/** 斜率在差不多的一刻量过就接着用：横向加速度差这个比例、纵向差多少 m/s²、侧偏角差多少 rad 以内 */
const SAME = { ay: 0.15, ax: 3, angle: 0.015 };
/** 量撑不住的轴时，用这两个角度，相对完全滑动 */
const ENDS = [0.98, 0.8] as const;
/** 离用满不到这么多，离合片又差不到这么多倍就要锁住或松开，才值得从另一头再找一次；斜过了完全滑动的 HIGH，另一头就是小的那一头 */
const BRIEF = 0.008, LOOSE = 1.7, HIGH = 0.9;
/** 两个角度几乎一样好时会来回挑，挑了这么多遍就定下来 */
const STAY = 10;
/** 一连这么多遍车身都停不住，就不再往下算 */
const LOST = 5;
/** 猜的数差太多时，先按这个大小看待：角度 rad、力 N */
const UNIT = [0.01, 0.01, 1000, 1000] as const;

/** 从哪里猜起。求极限时一刻接一刻，每次都从上一刻的答案接着找 */
class Seed {
  af = 0; ar = 0; push = 0; yf = 0; near?: Settled; ready = false;
  /** 每根轴的侧偏角每多 1 rad，要出的力多几成；在哪一刻算的（at 是它自己的侧偏角，by 是另一根轴的） */
  climbF = CLIMB; climbR = CLIMB; bendF = 0; bendR = 0; ayF = NaN; axF = NaN; atF = 0; byF = 0; ayR = NaN; axR = NaN; atR = 0; byR = 0; pushAt = 0; yfAt = 0;
  /** 猜的数差多少 → 该挪多少。从“差多少挪多少”开始，边算边学 */
  readonly turn = new Float64Array(16);
  constructor() { this.plain(); }
  /** 上次在哪一刻，从另一头另找过一次；那次算得准不准。定最后的倍数时要再找一次：哪一头好，离极限差一点点就会换 */
  ayTop = NaN; axTop = NaN; fineTop = 0;
  copy(): Seed { const s = new Seed(); s.take(this); return s; }
  take(from: Seed) { const { turn } = this; turn.set(from.turn); Object.assign(this, from, { turn }); }
  plain() { this.turn.fill(0); for (let i = 0; i < 4; i++) this.turn[5 * i] = 1; }
}
/** 一串挨着的时刻共用的起点。同一串里先问什么后问什么是固定的，所以结果不随外面读的顺序变 */
export class Chain { readonly f = new Seed(); readonly r = new Seed(); readonly now = new Seed(); }

/**
 * 给 causes 和 assess 用：轮胎斜着，一次只关掉一半影响。
 * - slipDrag：侧向力顺着路线往后的那一份，由一只看不见的手在重心处、贴着地面、顺着路线推回去，车轮不用为它多推。
 *   侧偏角、车头和车轮的朝向、力的方向都照旧
 * - slant：重心处的路线朝哪边，车身和车轮就朝哪边（束角照旧），侧向力不再歪，也没有哪一份加速度落在“往前”上。
 *   侧偏角照旧，侧向力 × sin 侧偏角 的拖拽也照旧，由驱动轮或刹车来平衡
 */
export type Off = "slipDrag" | "slant";

/** 车在路线上的一刻，见 wheels.ts 的 Moment */
interface Instant { curvature: number; curvatureRate: number; v2: number; ax: number }
/** 这根轴怎么定侧偏角：正被问，停在最好的角度；照实，刚好够用；不许动（求斜率时） */
type Way = "best" | "true" | "still";

/** 用掉几成。要出的力不到 0.01 N 就是计算误差，算没用 */
export const ratio = (need: number, have: number) => (Math.abs(need) < 0.01 ? 0 : Math.abs(need) / Math.max(Math.abs(have), 1e-9));
/** 纵向力占用之后，一个车轮还能出多少侧向力。x、y 是摩擦椭圆的两个半轴 */
export const left = (x: number, y: number, fx: number) => (x > 0 ? (y / x) * Math.sqrt(Math.max(x * x - fx * fx, 0)) : 0);

export function solverOf(car: CarModel, off?: Off) {
  const { body, axle, tyre, aero, drive: { wheelRadius, engineBrake, diff } } = car, { mass, brakeFront } = body, stand = bodyOf(car);
  const air = 0.5 * AIR_DENSITY * aero.areas(axle.f.rideHeight, axle.r.rideHeight).drag, half = body.track / 2;
  const a = body.wheelbase * (1 - body.frontWeight), b = body.wheelbase * body.frontWeight, { gripX, gripY, grab } = tyre;
  /** 完全滑动时的侧偏角。是 0 的假想轮胎（causes 用它）没有任何角度：力都沿着路线、垂直于路线，也不谈束角 */
  const full = tyre.slip(1), flat = !(full > 0), toeF = flat ? 0 : axle.f.toe, toeR = flat ? 0 : axle.r.toe;
  const handed = off === "slipDrag" && !flat, straight = off === "slant" && !flat;
  const sinF = Math.sin(toeF), cosF = Math.cos(toeF), sinR = Math.sin(toeR), cosR = Math.cos(toeR);
  const camF = axle.f.camber, camR = axle.r.camber, gainF = axle.f.camberGain, gainR = axle.r.camberGain;
  const preload = diff.preload / wheelRadius, engine = engineBrake / wheelRadius, spreadPer = body.track / tyre.slipRatio;

  // 这一刻的已知量
  let k = 0, v2 = 0, ax = 0, ay = 0, wind = 0, spin = 0, signF = 1, signR = 1, capF = full;
  // 试算的中间量。放在这里而不是每次新建：求极限时要跑上万遍
  let stance!: Settled, l0 = 0, l1 = 0, l2 = 0, l3 = 0, x0 = 0, x1 = 0, x2 = 0, x3 = 0, y0 = 0, y1 = 0, y2 = 0, y3 = 0, g0 = 0, g1 = 0, g2 = 0, g3 = 0, d0 = 0, d1 = 0, d2 = 0, d3 = 0;
  let n0 = 0, n1 = 0, n2 = 0, n3 = 0, front = 0, rl = 0, rr = 0, nose = 0, steer = 0;
  /** 那只看不见的手此刻推多少 N */
  let hand = 0;
  /** 上一次有没有解到四个数都不变 */
  let sure = false;
  let most = 0, each = 0, softIn = 1, softOut = 1, needF = 0, needR = 0, haveF = 0, haveR = 0, s0 = 0, s1 = 0, s2 = 0, s3 = 0, missing = 0, sideF = 0;

  /** 一个车轮斜 angle 时抓住几成，和角度同号 */
  const bite = (angle: number, sign: number) => (flat ? sign : angle < 0 ? -grab(-angle) : grab(angle));
  const soft = (angle: number) => { if (flat) return 1; const v = Math.max(Math.abs(angle) / full, 1e-3); return v < 1 ? v / grab(v * full) : 1; };

  /** 前、后轴的侧偏角是 af、ar，一共推 push 牛，前轴侧向力是 yf 时，各轮要出多少力。判断这组数对不对，看 missing 和 sideF */
  function pass(af: number, ar: number, push: number, yf: number, near: Settled | undefined, eps: number, bestF: boolean, bestR: boolean) {
    let sin = 0, cos = 1, sinD = 0, cosD = 1;
    if (straight) { d0 = -toeF; d1 = toeF; d2 = -toeR; d3 = toeR; }
    else if (!flat) {
      nose = ar - Math.asin(b * k * Math.cos(ar)); sin = Math.sin(nose); cos = Math.cos(nose);
      // 每个车轮走的方向和它那根轴正中的差多少
      const inner = cos - half * k, outer = cos + half * k, uf = (a * k - sin) / cos, ur = (-b * k - sin) / cos;
      const turn = (u: number, at: number) => { const d = (at - u) / (1 + at * u); return d - (d * d * d) / 3; };
      steer = Math.atan(uf) + af; sinD = Math.sin(steer); cosD = Math.cos(steer);
      d0 = -toeF - turn(uf, (a * k - sin) / inner); d1 = toeF - turn(uf, (a * k - sin) / outer);
      d2 = -toeR - turn(ur, (-b * k - sin) / inner); d3 = toeR - turn(ur, (-b * k - sin) / outer);
    }
    const axc = ax * cos + ay * sin, ayc = ay * cos - ax * sin, across = mass * ayc - (wind - hand) * sin;
    stance = stand(v2, axc, ayc, yf, across - yf, near, eps);
    // 车身往外倾，车轮跟着往外倒；车轮收进去，外倾角变大：外侧轮因此扳回来一些，刹车和高速时整根轴都多倒一点
    const { roll, load, travel } = stance;
    n0 = -camF - gainF * travel[0] - roll; n1 = camF + gainF * travel[1] - roll; n2 = -camR - gainR * travel[2] - roll; n3 = camR + gainR * travel[3] - roll;
    g0 = bite(af + d0, signF); g1 = bite(af + d1, signF); g2 = bite(ar + d2, signR); g3 = bite(ar + d3, signR);
    x0 = gripX(load[0], n0); x1 = gripX(load[1], n1); x2 = gripX(load[2], n2); x3 = gripX(load[3], n3);
    // 车轮朝它推的那一边倒，抓地才变大，所以往弯外推的车轮要把倾斜反过来
    y0 = gripY(load[0], g0 < 0 ? -n0 : n0); y1 = gripY(load[1], g1 < 0 ? -n1 : n1); y2 = gripY(load[2], g2 < 0 ? -n2 : n2); y3 = gripY(load[3], g3 < 0 ? -n3 : n3);
    // 刹车左右相同、前后按比例；发动机只推后轮。经过差速器的只有发动机的力：减速时先用发动机制动，不够再用刹车，刹车直接作用在车轮上
    const rear = push > 0 ? push : push * (1 - brakeFront), hold = preload + (push > 0 ? diff.power * push : diff.coast * Math.min(-rear, engine));
    front = push > 0 ? 0 : (push * brakeFront) / 2;
    let shift = 0; most = hold; each = rear / 2;
    if (hold > 0) { softIn = soft(ar + d2); softOut = soft(ar + d3); shift = lockedShift({ each, inner: x2, outer: x3, gap: spreadPer * k, softIn, softOut, hold }); }
    rl = (rear + shift) / 2; rr = (rear - shift) / 2;
    l0 = left(x0, y0, front); l1 = left(x1, y1, front); l2 = left(x2, y2, rl); l3 = left(x3, y3, rr);
    // 每个车轮的侧向力 = 固定的一份 c + 整根轴要出的力 × u。正被问的轴，两个车轮按此刻各自拿得出的分；其余的轴照各自的侧偏角出，差的按剩下的能力分
    const a0 = l0 * g0, a1 = l1 * g1, a2 = l2 * g2, a3 = l3 * g3;
    haveF = a0 + a1; haveR = a2 + a3;
    let u1 = l0 + l1 > 0 ? l1 / (l0 + l1) : 0.5, u3 = l2 + l3 > 0 ? l3 / (l2 + l3) : 0.5, c1 = 0, c3 = 0;
    if (bestF && haveF !== 0) u1 = a1 / haveF; else c1 = a1 - u1 * haveF;
    if (bestR && haveR !== 0) u3 = a3 / haveR; else c3 = a3 - u3 * haveR;
    const u0 = 1 - u1, sin0 = sinD * cosF - cosD * sinF, sin1 = sinD * cosF + cosD * sinF, cos0 = cosD * cosF + sinD * sinF, cos1 = cosD * cosF - sinD * sinF;
    // 往弯内的合力、绕重心的力矩：先扣掉纵向力和固定的一份，剩下的由两根轴的侧向力凑齐
    const stillF = front * (sin0 + sin1) + c1 * (cos1 - cos0), stillR = (rr - rl) * sinR;
    const perF = u0 * cos0 + u1 * cos1, turnF = a * perF + half * (u0 * sin0 - u1 * sin1), turnR = -b * cosR - half * sinR;
    const want = across - stillF - stillR, twist = spin - (a * stillF - half * (front * (cos0 - cos1) + c1 * (sin0 + sin1)) - b * stillR + half * (rr - rl) * cosR);
    const det = perF * turnR - cosR * turnF;
    needF = (want * turnR - cosR * twist) / det; needR = (perF * twist - turnF * want) / det;
    s1 = c1 + u1 * needF; s0 = needF - s1; s3 = c3 + u3 * needR; s2 = needR - s3;
    sideF = stillF + perF * needF;
    if (straight) { missing = mass * ax + wind + s0 * Math.sin(af + d0) + s1 * Math.sin(af + d1) + s2 * Math.sin(ar + d2) + s3 * Math.sin(ar + d3) - (front * (cos0 + cos1) + rear * cosR); return; }
    // 侧向力往后歪的合计，和往弯内的合计，投到路线上，就是那只手要推的
    if (handed) hand = (s0 * sin0 + s1 * sin1 - (s2 - s3) * sinR) * cos + (s0 * cos0 + s1 * cos1 + (s2 + s3) * cosR) * sin;
    missing = mass * axc + (wind - hand) * cos - (front * (cos0 + cos1) - s0 * sin0 - s1 * sin1 + rear * cosR + (s2 - s3) * sinR);
  }

  /** 离合片是不是正要锁住或松开：两个后轮锁死要的力差，和它扛得住的差不多 */
  function turningLoose(): boolean {
    if (!(most > 0)) return false;
    const want = Math.abs(lockedShift({ each, inner: x2, outer: x3, gap: spreadPer * k, softIn, softOut, hold: 1e6 })) / most;
    return want > 1 / LOOSE && want < LOOSE;
  }

  // 从刚才那一遍出发，侧偏角挪一点会怎样。油门和刹车跟着拖拽变：侧偏角每多 1 rad，拖拽多“侧向力 × 余弦”，push0 是还没挪时该推的力
  let push0 = 0, pullF = 0, pullR = 0;
  /** 整根轴的侧偏角是 angle 时拿得出多少侧向力。载荷和椭圆当作不变，纵向力按新的拖拽算 */
  function haveAt(f: boolean, angle: number, from: number): number {
    if (f) {
      const push = push0 + pullF * (angle - from), fx = push > 0 ? 0 : (push * brakeFront) / 2;
      return left(x0, y0, fx) * bite(angle + d0, signF) + left(x1, y1, fx) * bite(angle + d1, signF);
    }
    const push = push0 + pullR * (angle - from), move = ((push > 0 ? push : push * (1 - brakeFront)) - rl - rr) / 2;
    return left(x2, y2, rl + move) * bite(angle + d2, signR) + left(x3, y3, rr + move) * bite(angle + d3, signR);
  }
  const H = 1e-4;
  /**
   * 这根轴最好的侧偏角：再斜一点，拿得出的力多出来的，刚好被要出的力多出来的抵掉。最多到完全滑动。
   * sign：朝哪边出力；climb：朝那边多斜 1 rad，haveAt 没算到的那些（方向、载荷）让要出的力多几成
   */
  function best(f: boolean, sign: number, climb: number, from: number, bend = 0): number {
    let lo = 0.2 * full, hi = full;
    const gain = (x: number) => { const up = sign * haveAt(f, sign * (x + H), from), down = sign * haveAt(f, sign * (x - H), from); return (up - down) / (2 * H) - ((climb + bend * (x - full)) * (up + down)) / 2; };
    // 抓地曲线在顶上是抛物线，斜率随 x 差不多是直线，割线法三四步就到
    let was = Math.min(Math.max(Math.abs(from), lo), hi - H), wasY = gain(was), x = was + (wasY > 0 ? 0.05 : -0.05) * full;
    if (wasY > 0) lo = was; else hi = was;
    x = Math.min(Math.max(x, lo), hi);
    for (let i = 0; i < 20 && hi - lo > 1e-7; i++) {
      const y = gain(x);
      if (y > 0) lo = x; else hi = x;
      let next = x - (y * (x - was)) / (y - wasY);
      if (!(next > lo && next < hi)) next = i ? (lo + hi) / 2 : y > 0 ? hi : lo;
      was = x; wasY = y; x = next;
      if (Math.abs(x - was) < 1e-6) break;
    }
    // 重刹车时会有两个好角度：斜到头，拖拽替刹车出的力最多，也可能更好
    if (haveAt(f, sign * full, from) * sign * Math.exp(climb * (x - full)) > haveAt(f, sign * x, from) * sign) x = full;
    return sign * x;
  }
  /** 照实的侧偏角：拿得出的刚好等于要出的。撑不住就停在最好的角度，cap 是最多斜到哪 */
  function exact(f: boolean, need: number, climb: number, from: number, cap: number, near: number, bend: number): number {
    const sign = need < 0 ? -1 : 1, size = Math.abs(need), start = sign * from, miss = (x: number) => sign * haveAt(f, sign * x, from) - size * (1 + climb * (x - start));
    let lo = -0.2 * full, hi = cap, x = Math.min(Math.max(start, lo), hi), y = miss(x), seen = false;
    for (let i = 0; i < 40 && Math.abs(y) > near && hi - lo > 1e-12; i++) {
      if (y > 0) hi = x; else lo = x;
      const slope = (miss(x + 1e-6) - y) / 1e-6; let next = x - y / slope;
      if (!(slope > 0 && next > lo && next < hi)) {
        // 往上走出了范围：先看斜到头撑不撑得住
        if (y <= 0 && !seen) {
          seen = true;
          if (miss(hi) < 0) {
            if (cap <= CALM * full) return sign * cap;
            hi = Math.min(Math.abs(best(f, sign, climb, from, bend)), cap);
            if (miss(hi) <= 0) return sign * hi;
          }
          next = slope > 0 ? x - y / slope : hi;
        }
        if (!(next > lo && next < hi)) next = (lo + hi) / 2;
      }
      x = next; y = miss(x);
    }
    return sign * x;
  }

  // 猜的四个数和各自差多少
  const z = new Float64Array(4), kept = new Float64Array(4), r = new Float64Array(4), was = new Float64Array(4), step = new Float64Array(4), dr = new Float64Array(4), hy = new Float64Array(4), vh = new Float64Array(4);
  /** 反复算，直到四个数都不变 */
  function settle(seed: Seed, wayF: Way, wayR: Way, capR: number, eps: typeof ROUGH, gently = false): boolean {
    z[0] = seed.af; z[1] = seed.ar; z[2] = seed.push; z[3] = seed.yf;
    let worst = Infinity, moved = false, lost = 0;
    // 直着开时没有侧偏角可言
    const whole = !(wayF === "still" && wayR === "still" && z[0] === 0 && z[1] === 0);
    for (let i = 0; i < (gently ? 120 : 40); i++) {
      pass(z[0], z[1], z[2], z[3], seed.near, eps.height, whole && wayF !== "true", whole && wayR !== "true"); seed.near = stance.lost ? undefined : stance;
      // 问的是根本做不到的一刻（例如 3 g 的刹车），车身停不住：再算也没有答案
      lost = stance.lost ? lost + 1 : 0; if (lost >= LOST) break;
      let toF = z[0], toR = z[1]; push0 = z[2] + missing;
      // 最好的角度只在开头找；挪开了，下一遍再看一次
      const look = i < 1 || (moved && i < STAY); moved = false;
      if (!flat) {
        pullF = handed ? 0 : needF * Math.cos(z[0]); pullR = handed ? 0 : needR * Math.cos(z[1]);
        if (wayF === "best" && look) { toF = best(true, signF, seed.climbF, z[0]); if (Math.abs(toF - z[0]) < eps.flat) toF = z[0]; else moved = true; }
        else if (wayF === "true") toF = exact(true, needF, seed.climbF, z[0], capF, eps.force / 4, seed.bendF);
        push0 += pullF * (toF - z[0]);
        if (wayR === "best" && look) { toR = best(false, signR, seed.climbR, z[1]); if (Math.abs(toR - z[1]) < eps.flat) toR = z[1]; else moved = true; }
        else if (wayR === "true") toR = exact(false, needR, seed.climbR, z[1], capR, eps.force / 4, seed.bendR);
        push0 += pullR * (toR - z[1]);
      }
      r[0] = (toF - z[0]) / UNIT[0]; r[1] = (toR - z[1]) / UNIT[1]; r[2] = (push0 - z[2]) / UNIT[2]; r[3] = (sideF - z[3]) / UNIT[3];
      const off = Math.max(Math.abs(r[0]) * UNIT[0] / eps.angle, Math.abs(r[1]) * UNIT[1] / eps.angle, Math.abs(missing) / eps.force, Math.abs(sideF - z[3]) / eps.force);
      if (off < 1) { seed.af = z[0]; seed.ar = z[1]; seed.push = z[2]; seed.yf = z[3]; seed.ready = true; return true; }
      if (gently && off < worst) kept.set(z);
      const h = seed.turn;
      if (i > 0) {
        // 上一步挪了 step，差的数变了多少，由此改进“差多少该挪多少”
        for (let n = 0; n < 4; n++) dr[n] = was[n] - r[n];
        let below = 0;
        for (let n = 0; n < 4; n++) { hy[n] = h[4 * n] * dr[0] + h[4 * n + 1] * dr[1] + h[4 * n + 2] * dr[2] + h[4 * n + 3] * dr[3]; vh[n] = step[0] * h[n] + step[1] * h[4 + n] + step[2] * h[8 + n] + step[3] * h[12 + n]; }
        for (let n = 0; n < 4; n++) below += step[n] * hy[n];
        const size = step[0] ** 2 + step[1] ** 2 + step[2] ** 2 + step[3] ** 2;
        if (Math.abs(below) > 0.05 * size) for (let n = 0; n < 4; n++) { const w = (step[n] - hy[n]) / below; for (let c = 0; c < 4; c++) h[4 * n + c] += w * vh[c]; }
        else seed.plain();
        if (off > 3 * worst || i % 12 === 11) seed.plain();
      }
      worst = Math.min(worst, off);
      const slow = gently ? 0.3 : i < 15 ? 1 : i < 25 ? 0.5 : 0.25;
      const go = (n: number) => h[4 * n] * r[0] + h[4 * n + 1] * r[1] + h[4 * n + 2] * r[2] + h[4 * n + 3] * r[3], size = (a: number, b: number, c: number, d: number) => a * a + b * b + c * c + d * d;
      // 学歪了，几乎不动：重新学
      if (size(go(0), go(1), go(2), go(3)) < 2.5e-3 * size(r[0], r[1], r[2], r[3])) seed.plain();
      for (let n = 0; n < 4; n++) {
        let d = slow * go(n);
        const far = n < 2 ? (0.4 * full) / UNIT[n] : 8; d = Math.min(Math.max(d, -far), far);
        if (n < 2 && !flat) { const most = (n ? (wayR === "true" ? capR : full) : wayF === "true" ? capF : full) / UNIT[n], at = z[n] / UNIT[n]; d = Math.min(Math.max(at + d, -most), most) - at; }
        was[n] = r[n]; step[n] = d; z[n] += d * UNIT[n];
      }
    }
    // 停不下来：退回差得最少的那一遍
    if (gently && worst < Infinity) { z.set(kept); pass(z[0], z[1], z[2], z[3], seed.near, eps.height, whole && wayF !== "true", whole && wayR !== "true"); }
    seed.af = z[0]; seed.ar = z[1]; seed.push = z[2]; seed.yf = z[3];
    // 只剩侧偏角还在万分之几度里来回，力已经加得平，也算解出来了
    return gently && Math.max(Math.abs(missing), Math.abs(sideF - z[3])) < EVEN;
  }
  /** 这根轴的侧偏角往回挪一点，别的重新解好，看用量和 haveAt 估的差几成。没解好就是 NaN */
  function climb(seed: Seed, f: boolean, other: Way, capR: number, eps: typeof ROUGH): number {
    const NUDGED = eps === FINE ? NIP : NUDGE;
    const near = seed.near, from = f ? seed.af : seed.ar, to = from - (f ? signF : signR) * NUDGED;
    push0 = seed.push; pullF = handed ? 0 : needF * Math.cos(seed.af); pullR = handed ? 0 : needR * Math.cos(seed.ar);
    const guess = (f ? needF : needR) / haveAt(f, to, from);
    kept[0] = seed.af; kept[1] = seed.ar; kept[2] = seed.push; kept[3] = seed.yf;
    if (f) seed.af = to; else seed.ar = to;
    // 撑不住、停在最好角度的另一根轴，要是突然换了个停法（重刹车时它有两个好角度），量到的就不是这根轴自己的
    const parked = Math.abs(f ? needR / haveR : needF / haveF) > 1 + 1e-5;
    const ok = settle(seed, f ? "still" : other, f ? other : "still", capR, eps) && !(parked && Math.abs(f ? seed.ar - kept[1] : seed.af - kept[0]) > NUDGE), real = f ? needF / haveF : needR / haveR;
    seed.af = kept[0]; seed.ar = kept[1]; seed.push = kept[2]; seed.yf = kept[3]; seed.near = near;
    return ok && guess / real > 0 && guess / real < 10 ? Math.log(guess / real) / NUDGED : NaN;
  }
  /**
   * 撑不住、停在最好角度的轴：别的不动，在两个固定的角度上各量一次，中间连成直线，返回斜到头时的值，直线的斜率记在 bend 里。
   * 用量在那附近很平，差一点点斜率，角度就差不少，另一根轴的拖拽也跟着变；量的地方固定，结果才不随从哪里算起而变
   */
  function line(seed: Seed, f: boolean, capR: number, eps: typeof ROUGH): number {
    const { af, ar, push, yf, near } = seed, sign = f ? signF : signR;
    const at = (x: number) => {
      if (f) seed.af = sign * x; else seed.ar = sign * x;
      return settle(seed, "still", "still", capR, eps) ? climb(seed, f, "still", capR, eps) : NaN;
    };
    const high = at(ENDS[0] * full), low = at(ENDS[1] * full), slope = (high - low) / ((ENDS[0] - ENDS[1]) * full);
    seed.af = af; seed.ar = ar; seed.push = push; seed.yf = yf; seed.near = near;
    if (slope !== slope) return NaN;
    if (f) seed.bendF = slope; else seed.bendR = slope;
    return high + slope * ((1 - ENDS[0]) * full + NIP / 2);
  }
  /** 停在最好角度的轴，那个角度是不是按差不多的一刻算的；不是就重算一根，返回有没有重算。重算完要重新解，再看另一根 */
  function refresh(seed: Seed, ask: Ask, capR: number, eps: typeof ROUGH): boolean {
    const fine = eps === FINE;
    const share = (need: number, have: number) => Math.abs(need) / Math.abs(have), over = (need: number, have: number) => share(need, have) > 1 + 1e-5, far = (need: number, have: number) => share(need, have) < ASK;
    // 离用满越近，要得越准
    const near = (y: number, x: number, from: number, at: number, by: number, other: number, use: number, parked: boolean) => {
      const loose = fine ? 0.1 : Math.abs(use - 1) > 0.03 ? 1 : 0.5;
      return Math.abs(ay - y) < loose * SAME.ay * Math.abs(ay) && Math.abs(ax - x) < loose * SAME.ax && (fine && parked || Math.abs(at - from) < loose * SAME.angle) && !(fine && Math.abs(by - other) > loose * SAME.angle);
    };
    const topF = ask === "f" ? !far(needF, haveF) : capF > CALM * full && over(needF, haveF), topR = ask === "r" ? !far(needR, haveR) : (capR === full && over(needR, haveR));
    const doF = topF && !near(seed.ayF, seed.axF, seed.atF, seed.af, seed.byF, seed.ar, share(needF, haveF), ask === "r"), doR = topR && !near(seed.ayR, seed.axR, seed.atR, seed.ar, seed.byR, seed.af, share(needR, haveR), ask === "f");
    /** 另一根轴照实跟着动，量得最准；它快撑不住时挪得太猛，解不出来，就让它不动再量一次 */
    const measure = (f: boolean, other: Way) => { const y = climb(seed, f, other, capR, eps); return y === y || other === "still" ? y : climb(seed, f, "still", capR, eps); };
    if (doF) {
      const y = fine && ask === "r" ? line(seed, true, capR, eps) : measure(true, ask === "r" || topR ? "still" : "true");
      if (y === y) { seed.climbF = y; seed.ayF = ay; seed.axF = ax; seed.atF = seed.af; seed.byF = seed.ar; return true; }
    }
    if (doR) {
      const y = fine && ask === "f" ? line(seed, false, capR, eps) : measure(false, topF && ask !== "r" ? "still" : "true");
      if (y === y) { seed.climbR = y; seed.ayR = ay; seed.axR = ax; seed.atR = seed.ar; seed.byR = seed.af; return true; }
    }
    return false;
  }

  /** 解这一刻。ask：问哪根轴，还是问此刻真正的力 */
  function solve(m: Instant, ask: Ask, chain: Chain, fine: boolean): void {
    k = m.curvature; v2 = m.v2; ax = m.ax; ay = v2 * k; wind = air * v2; spin = body.yawInertia * (ax * k + v2 * m.curvatureRate);
    // 这根轴要往哪边出力。车头的朝向改变不了它，所以先按路线定好
    signF = b * mass * ay + spin < 0 ? -1 : 1; signR = a * mass * ay - spin < 0 ? -1 : 1;
    // 刹得越重，前轴的上限越低，从完全滑动一直收到 CALM
    capF = ask === "r" && !flat ? full * (1 - (1 - CALM_F) * Math.min(Math.max(-(mass * ax + wind) / (HEAVY * mass * G), 0), 1)) : full;
    const seed = chain[ask], idle = flat || (k === 0 && spin === 0), wayF: Way = idle ? "still" : ask === "f" ? "best" : "true", wayR: Way = idle ? "still" : ask === "r" ? "best" : "true", capR = ask === "f" && !flat ? CALM * full : full, eps = fine ? FINE : ROUGH;
    // 上一刻的答案，先按该推的力、该拐的力变了多少挪一挪
    const pushAt = mass * ax + wind, yfAt = (b * mass * ay + spin) / (a + b);
    if (seed.ready) { seed.push += pushAt - seed.pushAt; seed.yf += yfAt - seed.yfAt; }
    seed.pushAt = pushAt; seed.yfAt = yfAt;
    if (!seed.ready) {
      seed.af = flat ? 0 : (ask === "f" ? 0.85 : 0.4) * full * signF; seed.ar = flat ? 0 : (ask === "r" ? 0.85 : 0.4) * full * signR;
      seed.push = pushAt; seed.yf = yfAt;
    }
    if (idle) { seed.af = 0; seed.ar = 0; if (!flat) seed.yf = 0; }
    // 要给画面看的力必须算准：没解出来，就从刚才停下的地方小步再走一遍
    const solved = () => { sure = settle(seed, wayF, wayR, capR, eps); if (!sure && fine && !stance.lost) { seed.plain(); sure = settle(seed, wayF, wayR, capR, eps, true); } return sure; };
    solved();
    if (ask === "now" && !fine) { if (chain.f.ready) seed.climbF = chain.f.climbF; if (chain.r.ready) seed.climbR = chain.r.climbR; }
    // 车身停不住的一刻离极限很远，最好的角度也不用再修
    else if (!idle && !stance.lost) {
      const steady = () => { for (let i = 0; i < 12 && refresh(seed, ask, capR, eps); i++) { solved(); if (stance.lost) break; } }, used = () => (ask === "f" ? needF / haveF : needR / haveR);
      steady();
      // 差速器正好锁住或松开时，好角度可能有两个，隔着一两度。接着上一刻找，会一直停在其中一个。快用满时从另一头再找一次，挑用得少的
      if (Math.abs(used() - 1) < BRIEF && (Math.abs(ask === "f" ? seed.af : seed.ar) > HIGH * full || turningLoose()) && !(seed.fineTop >= +fine && Math.abs(ay - seed.ayTop) < (fine ? 0.003 : 0.03) * ay && Math.abs(ax - seed.axTop) < (fine ? 0.15 : 1.5))) {
        const at = used(), old = seed.copy();
        // 往大的那一头找时，先当作要出的力不随角度涨，免得一开始就被拉回来
        const from = ask === "f" ? seed.af : seed.ar, down = Math.abs(from) > HIGH * full, to = (down ? 0.7 : 1) * full * Math.sign(from), climb = down ? CLIMB : 0;
        if (ask === "f") { seed.af = to; seed.climbF = climb; seed.ayF = NaN; } else { seed.ar = to; seed.climbR = climb; seed.ayR = NaN; }
        seed.plain(); solved(); steady();
        // 没解出来的一组数，用量可能看着更小，不能要
        if (!(sure && used() < at - 1e-6)) { seed.take(old); solved(); }
        seed.ayTop = ay; seed.axTop = ax; seed.fineTop = +fine;
      }
    }
  }
  const usedUp = (): Used => ({
    need: { f: needF, r: needR }, have: { f: haveF, r: haveR }, room: { f: l0 + l1, r: l2 + l3 }, push: 2 * front + rl + rr,
    lock: { f: Math.max(ratio(front, x0), ratio(front, x1)), r: Math.max(ratio(rl, x2), ratio(rr, x3)) },
  });
  return {
    /** 把一根轴放在它最好的侧偏角上，看用掉多少；now 是两根轴都照实，只为了看车轮和发动机，不用很准。fine：定最后的倍数时算准 */
    ask(m: Instant, ask: Ask, chain: Chain, fine = false): Used { solve(m, ask, chain, fine); return usedUp(); },
    /** 此刻真正的力，算准 */
    now(m: Instant, chain: Chain): Solved {
      solve(m, "now", chain, true);
      const { load, travel, roll, zf, zr, downF, downR, floorF, floorR } = stance;
      return {
        ...usedUp(), sure, stance: { load, travel, roll, zf, zr, downF, downR, floorF, floorR }, lean: [n0, n1, n2, n3], gripX: [x0, x1, x2, x3], gripY: [y0, y1, y2, y3], fx: [front, front, rl, rr], side: [s0, s1, s2, s3],
        slip: { f: chain.now.af, r: chain.now.ar }, nose: flat ? 0 : nose, steer: flat ? 0 : steer,
      };
    },
  };
}
