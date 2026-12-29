import { AIR_DENSITY, type Axle, type CarModel, type Four } from "./model.ts";
import { stanceOf, type Stance } from "./stance.ts";
import { Chain, ratio, solverOf, type Off, type Solved, type Used } from "./tyres.ts";

/** inner/outer 指弯道内外侧 */
export interface AxleLoad { inner: number; outer: number }

/** 直线匀速开到这个车速（m/s）时，空气把每根轴往下压多少 N。车身已经被压低，下压力按压低以后的高度算 */
export function downforce(car: CarModel, speed: number): Record<Axle, number> {
  const { downF: f, downR: r } = stanceOf(car)(speed ** 2, 0, 0);
  return { f, r };
}
/** 静止高度下的三个气动面积。阻力几乎不随高度变，全程用这里的 */
const areasOf = ({ aero, axle }: CarModel) => aero.areas(axle.f.rideHeight, axle.r.rideHeight);

/** 直着开到这个车速的平方（m²/s²）时，一共被拖住多少 N：空气阻力，加上有束角的车轮斜着滚、左右互相较劲的那一份 */
export function straightDrag(car: CarModel, v2: number): number {
  const { axle, tyre } = car, { load, travel } = stanceOf(car)(v2, 0, 0), sliding = tyre.slip(1) > 0;
  const scrub = (a: Axle, i: number) => {
    // 内束时车轮往车身中间推，外束时往外推。倾斜要按推的方向算：顶部朝中间倒，对外束的车轮就是倒反了
    const { toe, camber, camberGain } = axle[a], angle = Math.abs(toe), lean = Math.sign(toe) * (camber + camberGain * travel[i]);
    return sliding && angle > 0 ? 2 * tyre.gripY(load[i], lean) * tyre.grab(angle) * Math.sin(angle) : 0;
  };
  return 0.5 * AIR_DENSITY * areasOf(car).drag * v2 + scrub("f", 0) + scrub("r", 2);
}

/** 车在路线上的一刻。四个量定了，每个车轮要出多少力就定了 */
export interface Moment {
  /** 路线曲率 1/m，向左弯为正。路线里只有左弯；向右弯是负的，结果左右对称，只是没有算到快要侧翻 */
  curvature: number;
  /** 曲率每米变化多少 1/m²：入弯为正，出弯为负 */
  curvatureRate: number;
  /** 车速的平方 m²/s²。所有的力都和它成正比，所以全程用它而不用车速 */
  v2: number;
  /** 沿路线的加速度 m/s²，刹车为负 */
  ax: number;
}

/** 四个轮胎此刻出的力 */
export interface Forces {
  /** 纵向力 N，沿着车轮，驱动为正 */
  fx: Four;
  /** 每个车轮、每根轴要出的侧向力 N，垂直于车轮，指向弯内为正 */
  side: Four;
  fy: Record<Axle, number>;
  /** 纵向力占用之后，每根轴还能出多少侧向力 N */
  room: Record<Axle, number>;
  /** 每根轴的侧偏角 rad，和侧向力同号。两个车轮在它上下各差一个束角，走的方向也略有不同 */
  slip: Record<Axle, number>;
  /** 空气阻力，加上轮胎斜着滚拖住的力 N：四个车轮的纵向力合计比加速要的多多少 */
  drag: number;
}

/** 问侧滑时侧偏角偏大，拖拽也偏大，顺便看到的“车轮离圈边多近”和真的最多差这么多倍。所有测试设定里最多差 9% */
const LOCK_NEAR = 1.1;
/** 照实解时，要出的力和拿得出的力本来就相等，只差计算误差。差得比这个比例再加 1 N 还多，才是撑不住 */
const SLACK = 1e-4;

/**
 * 某一刻四个轮胎的状态。怎么解见 tyres.ts，这里只管问什么：
 *
 * - 一根轴侧滑用掉了多少（slide）：把它放在最好的侧偏角上，看要出的力是拿得出的几成。侧偏角再大，抓住的多不了多少，
 *   要出的力却变多：力往后歪得更厉害，油门更重，前后的载荷也在变。所以最好的角度常常不到完全滑动的 8°，每试一个角度，载荷和力都重新解。
 *   另一根轴照实：撑得住就刚好够用；撑不住，也停在它自己最好的角度。问前轴时，后轴的侧偏角另有上限，见 tyres.ts 的 CALM
 * - 有没有车轮抱死、空转（wheel），此刻真正的力（now）：两根轴都照实
 *
 * 每一项都要反复解，所以读到哪一项才算哪一项
 */
export class Tyres {
  readonly ay: number;
  readonly yawAccel: number;
  private f?: Used; private r?: Used; private real?: Solved; private rough?: Used;

  constructor(private readonly car: CarModel, private readonly solver: ReturnType<typeof solverOf>, private readonly m: Moment, readonly chain: Chain, private readonly fine = false) {
    const { curvature, curvatureRate, v2, ax } = m;
    this.ay = v2 * curvature;
    // 转动快慢 = 车速 × 曲率，对时间求导
    this.yawAccel = ax * curvature + v2 * curvatureRate;
  }
  private asked(a: Axle): Used { return a === "f" ? (this.f ??= this.solver.ask(this.m, "f", this.chain, this.fine)) : (this.r ??= this.solver.ask(this.m, "r", this.chain, this.fine)); }
  private get settled(): Solved { return (this.real ??= this.solver.now(this.m, this.chain)); }
  /** 同一件事，只问车轮抱死没有、发动机够不够时，不用那么准 */
  private get nearly(): Used { return this.real ?? (this.rough ??= this.solver.ask(this.m, "now", this.chain, this.fine)); }

  /** 一根轴侧滑用掉了多少，1 就是用满。侧滑看整根轴：两个车轮一起用满 */
  slide(a: Axle): number { const { need, have } = this.asked(a); return Math.min(ratio(need[a], have[a]), 1e3); }
  /** 同两个数，算准。找到倍数以后再用它们修最后一点 */
  exactly(a: Axle, wheel: boolean): number {
    if (wheel) return this.solver.ask(this.m, "now", this.chain, true).lock[a];
    const { need, have } = this.solver.ask(this.m, a, this.chain, true);
    return ratio(need[a], have[a]);
  }
  /** 问一根轴的时候，另一根轴大约用掉了多少。只用来判断另一根要不要细算 */
  other(asked: Axle): number { const { need, room } = this.asked(asked), a = asked === "f" ? "r" : "f"; return ratio(need[a], room[a]); }
  /** 两个车轮里纵向力更接近圈边的那个，用掉了多少。1 就是抱死或空转 */
  wheel(a: Axle): number { return this.nearly.lock[a]; }
  /** 问侧滑时顺便看到的同一个数，只差侧偏拖拽大一些 */
  private lockSeen(a: Axle): number { return (this.f ?? this.r ?? this.asked(a)).lock[a]; }
  /** 一根轴用掉了多少，1 就是用满：侧滑，或者有一个车轮抱死、空转 */
  use(a: Axle): number { const slide = this.slide(a); return this.mayLock(a, slide) ? Math.max(slide, this.wheel(a)) : slide; }
  /** 有没有车轮抱死、空转得比 use 还早。要在问过侧滑以后问 */
  mayLock(a: Axle, use: number): boolean { return LOCK_NEAR * this.lockSeen(a) > use; }
  /** 求极限时用的 use：离用满还远，或者早就超出，就用顺便看到的数，不再细算。大于 1 还是不大于 1，和 use 总是一致 */
  strain(a: Axle): number {
    const slide = this.slide(a), seen = this.lockSeen(a);
    if (slide > 1 || seen * LOCK_NEAR <= 1 || seen >= LOCK_NEAR) return Math.max(slide, seen);
    // 四个车轮都快抱死时，剩不下多少侧向力。各问一根轴都说还行，两根轴照实放在一起却可能撑不住
    return Math.max(slide, this.together(this.nearly, a));
  }
  private together({ need, have, lock }: Used, a: Axle): number {
    const held = (b: Axle) => (Math.abs(need[b]) > Math.abs(have[b]) * (1 + SLACK) + 1 ? ratio(need[b], have[b]) : 0);
    return Math.max(lock[a], held("f"), held("r"));
  }
  /**
   * 两根轴都照实时，车轮抱死得最厉害的用掉多少；撑不住就是撑不住的那根轴差多少。1 就是到头。
   * 问前轴时它停在最好的角度，拖拽替刹车出了力，后轮看着没那么紧；前轴其实还很闲时，会漏掉后轮抱死
   */
  get locked(): number { return Math.max(this.together(this.nearly, "f"), this.together(this.nearly, "r")); }
  /** 从头解、算准，和回放里那一帧一样：用得最多的车轮用掉几成，一共要推多少 N。没解出来，用量就算无穷大 */
  get afresh(): { use: number; push: number } {
    const { sure, fx, side, gripX, gripY, push } = this.solver.now(this.m, new Chain());
    return { use: sure ? Math.max(...fx.map((x, i) => (gripX[i] > 0 && gripY[i] > 0 ? Math.hypot(x / gripX[i], side[i] / gripY[i]) : 0))) : Infinity, push };
  }
  /** 发动机此刻要出多少力 N。pushSeen 是问侧滑时顺便看到的，侧偏角不一样，会差几十 N，只够判断要不要细算 */
  get push(): number { return Math.max(this.nearly.push, 0); }
  get pushSeen(): number { return Math.max((this.r ?? this.f ?? this.asked("r")).push, 0); }

  /** 车头比路线多转进弯里多少 rad，前轮相对车头转了多少 rad */
  get nose(): number { return this.settled.nose; }
  get steer(): number { return this.settled.steer; }
  get stance(): Stance { return this.settled.stance; }
  get load(): Four { return this.settled.stance.load; }
  get roll(): number { return this.settled.stance.roll; }
  /** 车轮相对路面的倾斜 rad，顶部朝弯内倒为正 */
  get lean(): Four { return this.settled.lean; }
  /** 摩擦椭圆的纵向、侧向半轴 N。侧向取这个车轮此刻真正在推的那一边 */
  get gripX(): Four { return this.settled.gripX; }
  get gripY(): Four { return this.settled.gripY; }
  /** 此刻各轮真正出的力 */
  get now(): Forces {
    const { fx, side, need, room, slip, push } = this.settled;
    return { fx, side, fy: need, room, slip, drag: push - this.car.body.mass * this.m.ax };
  }
}

/** 给一刻，返回四个轮胎的状态。求极限时要问一串挨着的时刻，共用一个 chain 就从上一刻的答案接着解 */
export type Ask = (m: Moment, chain?: Chain) => Tyres;
/** 引擎里面用，比 tyresOf 多一个 chain；off 给 causes 和 assess 用，见 tyres.ts */
export function asker(car: CarModel, off?: Off): Ask {
  const solver = solverOf(car, off);
  return (m, chain = new Chain()) => new Tyres(car, solver, m, chain);
}
/** 给一辆车，返回“某一刻四个轮胎的状态”。只问这一刻，每一项都算准 */
export const tyresOf = (car: CarModel): ((m: Moment) => Tyres) => { const solver = solverOf(car); return (m) => new Tyres(car, solver, m, new Chain(), true); };

/**
 * 找倍数时，用到 99.9% 就算用满。抬起的内侧前轮会在一大段车速里几乎刚好抱死，前轮也可能刚碰到圈边又松开，
 * 不留这点余量，结论会随计算误差来回变
 */
export const FULL = 0.999;

/** 极限车速的平方算到多准（相对值） */
const TOLERANCE = 1e-5;
/**
 * f 在 lo 处不大于 0、在 hi 处大于 0 时，找它变号的位置，返回仍不大于 0 的一点（所以绝不会越过极限）。
 * 每次连一条直线，瞄准变号处稍低一点的地方；总是同一头在动时，把另一头的分量减半，几次还缩不小就对半。
 * 落点不大于 0，而且按这一段的斜率离变号处够近，就停。用量偶尔会跳一下，那里的斜率没有意义，所以还要求落点本身几乎是 0
 */
export function lastBelow(f: (x: number) => number, lo: number, hi: number, fLo: number, fHi: number, tolerance = TOLERANCE, close = 3e-4): number {
  let low = fLo, high = fHi, side = 0, wide = hi - lo;
  for (let i = 0; i < 80 && hi - lo > tolerance * Math.abs(hi); i++) {
    const gap = 0.4 * tolerance * Math.abs(hi), halve = i % 4 === 3 && hi - lo > wide / 4;
    if (i % 4 === 3) wide = hi - lo;
    let x = hi - (high * (hi - lo)) / (high - low) - gap;
    if (halve || !(x < hi)) x = (lo + hi) / 2; else if (x <= lo) x = lo + Math.min(gap, (hi - lo) / 2);
    const y = f(x);
    if (y <= 0) {
      const slope = (fHi - y) / (hi - x);
      lo = x; low = fLo = y;
      if (-y < Math.min(2.5 * gap * slope, close)) break;
      if (side < 0) high /= 2; side = -1;
    } else { hi = x; high = fHi = y; if (side > 0) low /= 2; side = 1; }
  }
  return lo;
}

export type LimitReason = "slide" | "lock" | "spin";
/** 沿同一条路线、同样的刹车和油门节奏，车速平方再乘多少，这根轴用满；以及先顶到圈边的是哪个轮子、因为什么 */
export interface AxleMargin { factor: number; reason: LimitReason; wheel: 0 | 1 | 2 | 3 }
/** 直道上几乎不用的轴，怎么加快都用不满。超过这个倍数就不再往上算 */
export const FACTOR_MAX = 100;

/** 往下每隔 0.4% 看一次，一直看到低 6% */
const EARLIER = Array.from({ length: 15 }, (_, i) => 1 - 0.004 * (i + 1));
/** 离用满不到 0.5% 的峰，才值得细看 */
const GRAZE = 0.005;
/**
 * 已知 f 在 top 处变号，看下面不远处有没有更早的一次；返回最早的那个区间，没有就返回 undefined。
 *
 * 用量不总是随车速一直上升。两种情况会先用满、再松开：
 * - 差速器锁着时阻碍转弯，前轮先用满；再快一点后轮滑得更多，阻力矩变小，前轮又松开
 * - 刹车时侧偏拖拽猛增，替刹车出了一部分力，几乎抬起的内侧前轮先抱死，又松开
 * 车是从慢往快开的，所以算数的是第一次用满
 */
export function earlier(f: (x: number) => number, top: number): { lo: number; hi: number; fLo: number; fHi: number } | undefined {
  let hi = 0, fHi = 0, lo = 0, fLo = -1;
  const xs = [top], ys = [0];
  for (const share of EARLIER) {
    const x = top * share, y = f(x);
    xs.push(x); ys.push(y);
    if (y > 0) { hi = x; fHi = y; lo = 0; fLo = -1; } else if (hi && !lo) { lo = x; fLo = y; }
  }
  // 用量的峰可能很窄，正好落在两次查看之间。某一处比两边都高、又几乎用满时，在它附近对半细看几次
  for (let i = ys.length - 2; i > 0 && !hi; i--) {
    if (ys[i] <= -GRAZE || ys[i] < ys[i + 1] || (i > 1 && ys[i] < ys[i - 1])) continue;
    let x = xs[i], y = ys[i], step = (xs[0] - xs[1]) / 2;
    for (let k = 0; k < 6 && y <= 0; k++, step /= 2) for (const at of [x - step, x + step]) { const z = f(at); if (z > y) { x = at; y = z; } }
    if (y > 0) { hi = x; fHi = y; lo = xs[i + 1]; fLo = ys[i + 1]; }
  }
  return hi ? { lo, hi, fLo, fHi } : undefined;
}

/** 倍数已经差不多了，用算准的用量再修几步。用量在附近不是一路平滑地变，修歪了，就用原来的 */
function polish(f: (k: number) => number, from: number): number {
  let x = from, y = f(x), slope = 1 / from, best = x, off = Math.abs(y);
  for (let i = 0; i < 4 && off > 1e-7; i++) {
    const next = x - y / slope;
    if (!(Math.abs(next / from - 1) < NEARLY)) {
      // 差得多：找的时候停在了另一个角度上。用算准的用量重新找
      const far = from * (y < 0 ? 1 + FAR : 1 - FAR), z = i ? NaN : f(far);
      if (y < 0 && z > 0) return lastBelow(f, x, far, y, z); if (y > 0 && z < 0) return lastBelow(f, far, x, z, y);
      break;
    }
    const z = f(next);
    if (z !== y) slope = (z - y) / (next - x);
    x = next; y = z;
    if (Math.abs(y) < off) { best = x; off = Math.abs(y); }
  }
  return best;
}
/** 找倍数时先找到差千分之一以内，剩下的交给 polish */
const AIM = [1e-3, 2e-3] as const;
/** 修的时候最多挪这么多 */
const NEARLY = 0.003;
/** 差得更多时，重新找的范围 */
const FAR = 0.02;

/** 从合加速度是多少 m/s² 的时候开始找 */
const START = 12;
/**
 * 从静止开始往上加，这根轴第一次用满的地方：先找侧滑，再看有没有车轮更早抱死或空转。
 * 同一处、同样的节奏，不管回放开到极限的几成，都从同样的合加速度找起，所以找到的是同一个地方
 */
export function axleMargin(tyres: Ask, m: Moment, a: Axle): AxleMargin {
  const size = Math.hypot(m.ax, m.v2 * m.curvature), scale = size > 1e-6 ? START / size : 1, chain = new Chain();
  const found = search(tyres, { ...m, v2: m.v2 * scale, ax: m.ax * scale }, chain, a, FACTOR_MAX / scale);
  return { ...found, factor: Math.min(found.factor * scale, FACTOR_MAX) };
}
function search(tyres: Ask, m: Moment, chain: Chain, a: Axle, most: number): AxleMargin {
  const at = (k: number) => tyres({ ...m, v2: m.v2 * k, ax: m.ax * k }, chain);
  const slide = (k: number) => at(k).slide(a) - FULL, wheel = (k: number) => at(k).wheel(a) - FULL;
  let lo = 0, fLo = -1, hi = 1, fHi = slide(1);
  // 用量大致和倍数成正比，由此猜下一个倍数，直到超过极限
  while (fHi <= 0 && hi < most) {
    lo = hi; fLo = fHi;
    hi = Math.min(most, Math.max(hi * 1.02, (hi / Math.max(fHi + 1, 1e-6)) * 1.02));
    fHi = slide(hi);
  }
  let factor = fHi <= 0 ? most : lastBelow(slide, lo, hi, fLo, fHi, ...AIM), reason: LimitReason = "slide";
  const sooner = a === "f" && fHi > 0 ? earlier(slide, factor) : undefined;
  if (sooner) factor = lastBelow(slide, sooner.lo, sooner.hi, sooner.fLo, sooner.fHi, ...AIM);
  const over = wheel(factor), first = (LOCK_NEAR * (over + FULL) > FULL ? earlier(wheel, factor) : undefined) ?? (over > 0 ? { lo: 0, hi: factor, fLo: -1, fHi: over } : undefined);
  if (first) { factor = lastBelow(wheel, first.lo, first.hi, first.fLo, first.fHi, ...AIM); }
  if (fHi > 0) factor = polish((k) => at(k).exactly(a, !!first) - FULL, factor);
  // 侧滑时两个轮子同时用满，指出出力更多的外侧轮；抱死或空转指出那一个轮子
  let inner = false;
  if (first) {
    const end = at(factor), { fx } = end.now, { gripX } = end, i = a === "f" ? 0 : 2;
    reason = fx[i] + fx[i + 1] < 0 ? "lock" : "spin"; inner = ratio(fx[i], gripX[i]) >= ratio(fx[i + 1], gripX[i + 1]);
  }
  return { factor, reason, wheel: ((a === "f" ? 0 : 2) + (inner ? 0 : 1)) as AxleMargin["wheel"] };
}

export type Verdict = "understeer" | "neutral" | "oversteer";
/** 前后轴的倍数相差 2% 以内算中性。2% 是假设值 */
export const NEUTRAL = 0.02;
/**
 * 先取整到 0.1 个百分点再判断。界面上的平衡也只写到这一位，旁边写着“2% 以内算中性”：
 * 不取整的话，−2.04% 会写成“−2.0%，甩尾”，和这条规则矛盾。模型本来也没有准到百分之零点几
 */
export function verdictOf(balance: number): Verdict {
  const tenths = Math.round(balance * 1000), edge = Math.round(NEUTRAL * 1000);
  return tenths > edge ? "understeer" : tenths < -edge ? "oversteer" : "neutral";
}
/** 唯一的平衡定义。正：前轴先用满，推头；负：后轴先用满，甩尾 */
export const balanceOf = (m: Record<Axle, AxleMargin>) => m.r.factor / m.f.factor - 1;
