import { AIR_DENSITY, G, type Axle, type CarModel, type Four } from "./model.ts";
import { lockedShift } from "./diff.ts";
import { rates } from "./rates.ts";

/** inner/outer 指弯道内外侧 */
export interface AxleLoad { inner: number; outer: number }

/** 把两轴的横向载荷转移限制在物理范围内：内侧轮离地后，多余的力矩由另一轴承担。 */
export function distributeTransfer(
  wF: number, wR: number, dF: number, dR: number,
): { f: AxleLoad; r: AxleLoad } {
  const maxF = wF / 2, maxR = wR / 2;
  if (dF > maxF) { dR += dF - maxF; dF = maxF; }
  if (dR > maxR) { dF = Math.min(maxF, dF + dR - maxR); dR = maxR; }
  return {
    f: { inner: maxF - dF, outer: maxF + dF },
    r: { inner: maxR - dR, outer: maxR + dR },
  };
}

/** 这个车速下，空气把每根轴往下压多少 N。车速单位 m/s */
export function downforce(car: CarModel, speed: number): Record<Axle, number> {
  const { f, r } = areasOf(car), q = 0.5 * AIR_DENSITY * speed ** 2;
  return { f: q * f, r: q * r };
}
/** 静止高度下的三个气动面积 */
export const areasOf = ({ aero, axle }: CarModel) => aero.areas(axle.f.rideHeight, axle.r.rideHeight);

/** 车在路线上的一刻。四个量定了，每个车轮要出多少力就定了 */
export interface Moment {
  /** 路线曲率 1/m，向左弯为正，不为负 */
  curvature: number;
  /** 曲率每米变化多少 1/m²：入弯为正，出弯为负 */
  curvatureRate: number;
  /** 车速的平方 m²/s²。所有的力都和它成正比，所以全程用它而不用车速 */
  v2: number;
  /** 沿路线的加速度 m/s²，刹车为负 */
  ax: number;
}

/** 纵向力占用之后，一个车轮还能出多少侧向力。x、y 是摩擦椭圆的两个半轴 */
export const left = (x: number, y: number, fx: number) => (x > 0 ? (y / x) * Math.sqrt(Math.max(x * x - fx * fx, 0)) : 0);
const ratio = (need: number, have: number) => (need === 0 ? 0 : Math.abs(need) / Math.max(have, 1e-9));
/**
 * 侧偏拖拽算到多准 N，求极限时粗一些。快抱死时，拖拽差一点，剩下的侧向能力就差很多：
 * 原来求极限只算到 0.5 N，前弹簧 310、后弹簧 170 时，慢弯入弯的极限因此高估了千分之一
 */
const DRAG_EPS = 0.01, DRAG_EPS_NOW = 1e-4;

/** 一辆车里不随时刻变化的量，先算好 */
function constants(car: CarModel) {
  const { body, axle, tyre, drive: { wheelRadius, engineBrake, diff } } = car, { roll: k, mass, arm, cgTo } = rates(car), air = areasOf(car), q = 0.5 * AIR_DENSITY;
  const rollPer = (body.mass * arm) / (k.f + k.r - body.mass * G * arm);
  /** 每 1 m/s² 横向加速度，一根轴从内侧转移到外侧多少 N */
  const moved = (a: Axle) => (k[a] * rollPer + mass[a] * axle[a].rollCenter) / body.track;
  return {
    body, tyre, mass, cgTo, rollPer, moved: { f: moved("f"), r: moved("r") }, lift: { f: q * air.f, r: q * air.r }, air: q * air.drag,
    camber: { f: axle.f.camber, r: axle.r.camber },
    // 车身往外倾，车轮跟着往外倒；外侧车轮收进去，外倾角变大，又扳回来一些
    leanPer: { f: axle.f.camberGain * body.track / 2 - 1, r: axle.r.camberGain * body.track / 2 - 1 },
    pitch: (body.mass * body.cgHeight) / body.wheelbase, slipPeak: tyre.slip(1), sinPeak: Math.sin(tyre.slip(1)),
    preload: diff.preload / wheelRadius, power: diff.power, coast: diff.coast, engineBrake: engineBrake / wheelRadius,
  };
}

/** 四个轮胎此刻出的力 */
export interface Forces {
  /** 纵向力 N，驱动为正 */
  fx: Four;
  /** 每根轴要出的侧向力 N，指向弯内为正 */
  fy: Record<Axle, number>;
  /** 纵向力占用之后，每根轴还能出多少侧向力 N */
  room: Record<Axle, number>;
  /** 每根轴的侧偏角 rad，和侧向力同号 */
  slip: Record<Axle, number>;
  /** 空气阻力加侧偏拖拽 N */
  drag: number;
}

/**
 * 某一刻四个轮胎的状态。
 *
 * 1. 由路线和车速得到横向加速度、车身转动的加减速
 * 2. 载荷 = 车重 + 下压力 + 纵向转移 + 横向转移；载荷和车轮的倾斜决定摩擦椭圆多大
 * 3. 纵向：刹车左右相同、前后按制动比例；发动机只作用在后轮，左右由差速器决定。合力还要抵消空气阻力和侧偏拖拽
 * 4. 侧向：两根轴的合力让车拐弯，力矩差让车头转起来或停下来（左右驱动力不等也会产生力矩）
 *
 * 侧偏拖拽：轮胎斜着滚，侧向力就有一部分朝后，大小 = 侧向力 × 侧偏角的正弦。参考车弯中接近极限时约 2000 N，和 195 km/h 时的空气阻力一样大。
 * 它取决于侧偏角曲线，而完全滑动时的侧偏角（8°）是假设值。
 * 拖拽改变油门和刹车，油门和刹车占用抓地，又改变侧偏角，所以两者要反复代入。平衡表只问用了多少，不问别的，因此读到哪一项才算哪一项。
 *
 * 简化：车身始终沿着路线，不计滚动阻力，侧偏角余弦的影响（最多 1%）也不计
 */
export class Tyres {
  readonly load: Four;
  /** 车轮相对路面的倾斜 rad，顶部朝弯内倒为正 */
  readonly lean: Four;
  /** 摩擦椭圆的纵向、侧向半轴 N */
  readonly gripX: Four;
  readonly gripY: Four;
  readonly ay: number;
  readonly yawAccel: number;
  readonly roll: number;
  /** 侧偏拖拽之外，要推着车走的力 N，刹车为负 */
  private readonly need: number;
  private readonly air: number;
  /** 两个后轮走过的路差多少（占车走过的路的比例） */
  private readonly spread: number;
  // 试算时的中间量。用普通数字而不用数组：求极限时这一段要跑上万次
  private front = 0; private rl = 0; private rr = 0;
  private fyF = 0; private fyR = 0; private roomF = 0; private roomR = 0;
  private slideF = -1; private slideR = -1;
  /** 离合片扛不住、正在打滑（开放式差速器总是这样） */
  private slipping = true;
  /** 后轴当作完全滑动时的侧偏拖拽，不小于真正的拖拽 */
  private dragR = 0;
  /** 刹车时，不大于真正的侧偏拖拽 */
  private dragF = 0;
  /** 后轴侧偏角是完全滑动时的几倍 0–1 */
  private u = 0;
  private settled?: Forces; private bounds?: Tyres["most"];
  private wheels?: Record<Axle, number> & { push: number };

  constructor(private readonly c: ReturnType<typeof constants>, { curvature, curvatureRate, v2, ax }: Moment) {
    const { body, mass, tyre } = c;
    this.spread = body.track * curvature;
    this.ay = v2 * curvature; this.roll = c.rollPer * this.ay;
    // 转动快慢 = 车速 × 曲率，对时间求导
    this.yawAccel = ax * curvature + v2 * curvatureRate;
    this.air = c.air * v2; this.need = body.mass * ax + this.air;
    const w0 = mass.f * G + c.lift.f * v2, w1 = mass.r * G + c.lift.r * v2;
    // 前轮或后轮全部离地后，不会再转移更多
    const shift = Math.min(Math.max(c.pitch * ax, -w1), w0);
    const { f, r } = distributeTransfer(w0 - shift, w1 + shift, c.moved.f * this.ay, c.moved.r * this.ay);
    this.load = [f.inner, f.outer, r.inner, r.outer];
    const kf = c.leanPer.f * this.roll, kr = c.leanPer.r * this.roll, l = (this.lean = [kf - c.camber.f, kf + c.camber.f, kr - c.camber.r, kr + c.camber.r]);
    this.gripX = [tyre.gripX(f.inner, l[0]), tyre.gripX(f.outer, l[1]), tyre.gripX(r.inner, l[2]), tyre.gripX(r.outer, l[3])];
    this.gripY = [tyre.gripY(f.inner, l[0]), tyre.gripY(f.outer, l[1]), tyre.gripY(r.inner, l[2]), tyre.gripY(r.outer, l[3])];
  }

  /**
   * 侧偏拖拽是 d、后轴侧偏角是完全滑动时的 u 倍，各轮要出的力。
   * 侧偏角影响差速器：轮胎已经侧偏得越多，同样的打滑差换来的纵向力差越小（见 diff.ts）
   */
  private at(d: number, u: number) {
    const { body, tyre, cgTo, slipPeak, preload, power, coast, engineBrake } = this.c, { gripX: x, gripY: y } = this, push = this.need + d;
    const rear = push > 0 ? push : push * (1 - body.brakeFront);
    this.front = push > 0 ? 0 : (push * body.brakeFront) / 2;
    // 经过差速器的只有发动机的力：给油时是全部；减速时先用发动机制动，不够再用刹车。刹车直接作用在车轮上
    const hold = preload + (push > 0 ? power * push : coast * Math.min(-rear, engineBrake));
    let shift = 0; this.slipping = true;
    if (hold > 0) {
      const v = Math.max(u, 1e-3), soft = v < 1 && slipPeak > 0 ? v / tyre.grab(v * slipPeak) : 1;
      shift = lockedShift({ each: rear / 2, inner: x[2], outer: x[3], gap: this.spread / (tyre.slipRatio * soft), hold });
      this.slipping = Math.abs(shift) >= hold;
    }
    this.rl = (rear + shift) / 2; this.rr = (rear - shift) / 2;
    // 让车头向弯内转，还需要轮胎的侧向力出多少力矩：左右驱动力不等已经出了一部分
    const side = body.mass * this.ay, rest = body.yawInertia * this.yawAccel + (shift * body.track) / 2;
    this.fyF = (cgTo.r * side + rest) / body.wheelbase; this.fyR = (cgTo.f * side - rest) / body.wheelbase;
    this.roomF = left(x[0], y[0], this.front) + left(x[1], y[1], this.front); this.roomR = left(x[2], y[2], this.rl) + left(x[3], y[3], this.rr);
  }
  /**
   * 后轴侧偏角定为完全滑动时的 u 倍，反复代入，直到假设的拖拽和算出来的一致。返回拖拽 N。
   * f：前轴也当作已经完全滑动。from：从多大的拖拽猜起
   */
  private solve(f: boolean, u: number, eps: number, from = 0): number {
    const { tyre, slipPeak, sinPeak } = this.c;
    if (sinPeak === 0) { this.at(0, u); return 0; }
    const sinR = u < 1 ? Math.sin(u * slipPeak) : sinPeak;
    const more = (d: number) => {
      this.at(d, u);
      const use = f ? 1 : ratio(this.fyF, this.roomF);
      return Math.abs(this.fyF) * (use < 1 ? Math.sin(tyre.slip(use)) : sinPeak) + Math.abs(this.fyR) * sinR - d;
    };
    // 割线法。前轴接近极限时曲线几乎竖直，割线会走得很慢，所以每三步对半分一次
    let x0 = from, y0 = more(from);
    if (Math.abs(y0) <= eps) return from;
    let lo = y0 > 0 ? from : 0, hi = y0 > 0 ? Infinity : from, x1 = from + y0, y1 = more(x1);
    for (let i = 0; i < 80 && Math.abs(y1) > eps && hi - lo > 1e-8; i++) {
      if (y1 > 0) lo = x1; else hi = x1;
      let x = x1 - (y1 * (x1 - x0)) / (y1 - y0);
      if (!(x > lo && x < hi) || (i % 3 === 2 && hi < Infinity)) x = hi < Infinity ? (lo + hi) / 2 : x1 + y1;
      x0 = x1; y0 = y1; x1 = x; y1 = more(x);
    }
    return x1;
  }
  /**
   * 求后轴真正的侧偏角，返回拖拽。
   *
   * 侧偏角越大，后轴能出的侧向力越大，拖拽也越大；拖拽要靠油门抵消，油门又占用抓地。
   * 先看完全滑动时撑不撑得住：撑不住就是超出极限；撑得住，中间必有一个侧偏角正好够用。
   * 直接猜侧偏角而不猜用量：接近极限时，用量差一点，侧偏角就差很多，反过来则平缓
   */
  private settle(f: boolean, eps: number, close: number): number {
    const { tyre, slipPeak } = this.c;
    // 后轴完全滑动、前轴照实算的情形，slide("r") 已经算过
    const known = !f && this.slide("r") < 1;
    let d = known ? this.dragR : this.solve(f, 1, eps), use = known ? this.slideR : ratio(this.fyR, this.roomR);
    if (slipPeak === 0) { this.u = 1; if (known) this.at(d, 1); return d; }
    let lo = 0, hi = 1, x0 = 1, y0 = 1 - use;
    if (y0 <= 0) {
      if (!f) { this.u = 1; return d; }
      const best = this.strongest(eps, d, y0);
      if (best.y <= 0) { this.u = best.x; return best.d; }
      hi = x0 = best.x; y0 = best.y; d = best.d; use = tyre.grab(hi * slipPeak) - y0;
    }
    let x = Math.min(tyre.slip(use) / slipPeak, hi);
    for (let i = 0; i < 60; i++) {
      d = this.solve(f, x, eps, d); use = ratio(this.fyR, this.roomR); this.u = x;
      const y = tyre.grab(x * slipPeak) - use;
      if (Math.abs(y) < close || hi - lo < 1e-9) break;
      if (y > 0) hi = x; else lo = x;
      let next = x - (y * (x - x0)) / (y - y0);
      if (!(next > lo && next < hi)) next = (lo + hi) / 2;
      x0 = x; y0 = y; x = next;
    }
    return d;
  }

  /**
   * 前轴当作完全滑动、后轴完全滑动时差 −y1 撑不住：找后轴最撑得住的侧偏角，返回那里的余量 y。
   *
   * 侧偏角比完全滑动小 w 时，抓地只少 w³，拖拽和油门却小了，用量少了约 k × w，所以余量最大的地方是 w = √(k ÷ 3)。
   * 那里撑得住，车就还没到后轴的极限；那里也撑不住，后轴就停在这个角度，继续问前轴。
   * 以前直接当作完全滑动，两边的差速器力矩不同，前轴的用量会突然少百分之二，极限因此高估了千分之一二
   */
  private strongest(eps: number, d1: number, y1: number): { x: number; y: number; d: number } {
    const { tyre, slipPeak } = this.c, probe = 0.15;
    const at = (w: number) => { const x = 1 - w, d = this.solve(true, x, eps, d1); return { x, y: tyre.grab(x * slipPeak) - ratio(this.fyR, this.roomR), d }; };
    const k = (at(probe).y - y1 + probe ** 3) / probe;
    return at(Math.sqrt(Math.max(k, 0) / 3));
  }

  /**
   * 一根轴侧滑用掉了多少，1 就是用满。侧滑看整根轴：两个车轮侧偏角相同，按各自剩下的能力出侧向力，所以同时用满。
   * 量的时候当这根轴已经完全滑动，拖拽取最大：正好在极限处等于 1，之前随车速平稳上升。
   * 不这样量，接近极限时拖拽猛增，用量几乎停在 1 附近不动，极限就找不准
   */
  slide(a: Axle): number {
    if (a === "f") {
      if (this.slideF < 0) {
        this.settle(true, DRAG_EPS, 1e-5);
        this.slideF = ratio(this.fyF, this.roomF);
        // 刹车时侧偏拖拽越大，刹得越轻，前轮侧偏角越小。所以把上面算出的用量换回拖拽，得到的比真正的略小
        const { tyre, slipPeak } = this.c;
        this.dragF = Math.abs(this.fyF) * Math.sin(tyre.slip(this.slideF)) + Math.abs(this.fyR) * Math.sin(this.u * slipPeak);
      }
      return this.slideF;
    }
    if (this.slideR < 0) { this.dragR = this.solve(false, 1, DRAG_EPS); this.slideR = ratio(this.fyR, this.roomR); }
    return this.slideR;
  }
  /**
   * 一根轴用掉了多少，1 就是用满：侧滑，或者有一个车轮抱死、空转。能不反复代入就不代入。
   *
   * 车轮先看上限。后轴的上限没算差速器，不够时再连差速器一起，按最重的刹车或油门算一次：差速器扛得住的力差比输入力长得慢，
   * 所以力越大，内侧轮越接近圈边。两个后轮还锁在一起时，谁也不会单独空转，这个数已经够用
   */
  use(a: Axle): number {
    const slide = this.slide(a);
    let most = this.most.wheel[a];
    if (most <= slide) return slide;
    if (a === "f") {
      const { body: { brakeFront } } = this.c, { gripX: x } = this;
      if (ratio((Math.min(this.need + this.dragF, 0) * brakeFront) / 2, Math.min(x[0], x[1])) <= slide) return slide;
    } else {
      this.at(this.need + this.dragR > 0 ? this.dragR : 0, 1);
      most = Math.max(ratio(this.rl, this.gripX[2]), ratio(this.rr, this.gripX[3]));
      if (!this.slipping || most <= slide) return Math.max(slide, most);
    }
    return Math.max(slide, this.wheel(a));
  }
  /** 发动机最多要出多少力 N */
  get mostPush(): number { this.slide("r"); return Math.max(this.need + this.dragR, 0); }
  /** 两个车轮里纵向力更接近圈边的那个，用掉了多少。1 就是抱死或空转 */
  wheel(a: Axle): number {
    // 求极限时不需要 now 那么准
    if (!this.wheels) {
      this.settle(false, DRAG_EPS, 1e-5);
      const { gripX: x, front, rl, rr } = this;
      this.wheels = { f: ratio(front, Math.min(x[0], x[1])), r: Math.max(ratio(rl, x[2]), ratio(rr, x[3])), push: 2 * front + rl + rr };
    }
    return this.wheels[a];
  }
  /** 发动机此刻要出多少力 N */
  get push(): number { this.wheel("r"); return Math.max(this.wheels!.push, 0); }
  /** 最近一次试算里，一根轴用掉了多少 */
  last(a: Axle): number { return a === "f" ? ratio(this.fyF, this.roomF) : ratio(this.fyR, this.roomR); }
  /**
   * 不用反复代入就能得到的上限。拖拽在 0 和“两根轴都完全滑动”之间：刹车时拖拽越小刹得越重，给油时拖拽越大推得越重。
   * 上限没到 1，就不可能用满，不必再细算。
   * 车轮的上限按开放式差速器算：限滑差速器只会让两个后轮的转速更接近，自己不会把哪个轮子推到圈边
   */
  get most(): { slide: Record<Axle, number>; wheel: Record<Axle, number>; push: number } {
    if (this.bounds) return this.bounds;
    const { body, cgTo, sinPeak, preload, power, coast, engineBrake } = this.c, { gripX: x, gripY: y } = this;
    const side = body.mass * this.ay, turn = body.yawInertia * this.yawAccel, brake = Math.max(-this.need, 0);
    let fyF = Math.abs(cgTo.r * side + turn) / body.wheelbase, fyR = Math.abs(cgTo.f * side - turn) / body.wheelbase;
    // 差速器扛住的力差 hold 会让两根轴各多出 hold × 轮距 ÷ 2 ÷ 轴距 的侧向力，拖拽和油门也跟着变大
    const arm = body.track / 2 / body.wheelbase, more = 2 * arm * sinPeak, open = this.need + (fyF + fyR) * sinPeak;
    const hold = Math.max(preload + coast * Math.min(brake * (1 - body.brakeFront), engineBrake), (preload + power * open) / (1 - power * more));
    fyF += hold * arm; fyR += hold * arm;
    const push = Math.max(open + hold * more, 0);
    const front = (brake * body.brakeFront) / 2, rear = Math.max(brake * (1 - body.brakeFront), push) / 2, most = rear + hold / 2;
    return (this.bounds = {
      slide: { f: ratio(fyF, left(x[0], y[0], front) + left(x[1], y[1], front)), r: ratio(fyR, left(x[2], y[2], most) + left(x[3], y[3], most)) },
      wheel: { f: ratio(front, Math.min(x[0], x[1])), r: ratio(rear, Math.min(x[2], x[3])) }, push,
    });
  }
  /** 此刻各轮真正出的力 */
  get now(): Forces {
    if (this.settled) return this.settled;
    const { tyre, slipPeak } = this.c, d = this.settle(false, DRAG_EPS_NOW, 1e-7), useF = ratio(this.fyF, this.roomF);
    return (this.settled = {
      fx: [this.front, this.front, this.rl, this.rr], fy: { f: this.fyF, r: this.fyR }, room: { f: this.roomF, r: this.roomR },
      slip: { f: tyre.slip(this.fyF < 0 ? -useF : useF), r: (this.fyR < 0 ? -this.u : this.u) * slipPeak }, drag: this.air + d,
    });
  }
}

/** 给一辆车，返回“某一刻四个轮胎的状态” */
export function tyresOf(car: CarModel): (m: Moment) => Tyres {
  const c = constants(car);
  return (m) => new Tyres(c, m);
}

/**
 * 找倍数时，用到 99.9% 就算用满。抬起的内侧前轮会在一大段车速里几乎刚好抱死，前轮也可能刚碰到圈边又松开，
 * 不留这点余量，结论会随计算误差来回变
 */
export const FULL = 0.999;

/** 极限车速的平方算到多准（相对值） */
const TOLERANCE = 1e-5;
/**
 * f 在 lo 处不大于 0、在 hi 处大于 0 时，找它变号的位置，返回仍不大于 0 的一点（所以绝不会越过极限）。
 * 割线法加区间保护。每次瞄准变号处稍低一点的地方；落点不大于 0，而且按这一带的斜率离变号处够近，就停。
 * 后轴开始滑动时用量会跳一下，跳跃两侧估出的斜率没有意义，所以还要求落点本身几乎是 0
 */
export function lastBelow(f: (x: number) => number, lo: number, hi: number, fLo: number, fHi: number): number {
  // 最近算过的两点，用来估斜率
  let x0 = lo, y0 = fLo, x1 = hi, y1 = fHi;
  for (let i = 0; i < 80 && hi - lo > TOLERANCE * Math.abs(hi); i++) {
    const slope = (y1 - y0) / (x1 - x0), gap = 0.4 * TOLERANCE * Math.abs(hi);
    let x = x1 - y1 / slope - gap;
    if (!(x > lo && x < hi) || i % 4 === 3) x = (lo + hi) / 2;
    const y = f(x);
    if (y <= 0) { lo = x; if (i % 4 !== 3 && slope > 0 && -y < Math.min(2.5 * gap * slope, 1e-4)) break; } else hi = x;
    x0 = x1; y0 = y1; x1 = x; y1 = y;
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

/** 从静止开始往上加，这根轴第一次用满的地方：先找侧滑，再看有没有车轮更早抱死或空转 */
export function axleMargin(tyres: (m: Moment) => Tyres, m: Moment, now: Tyres, a: Axle): AxleMargin {
  const at = (k: number) => tyres({ ...m, v2: m.v2 * k, ax: m.ax * k });
  const slide = (k: number) => at(k).slide(a) - FULL, wheel = (k: number) => { const t = at(k); return (t.most.wheel[a] < FULL ? 0 : t.wheel(a)) - FULL; };
  let lo = 0, fLo = -1, hi = 1, fHi = now.slide(a) - FULL;
  // 用量大致和倍数成正比，由此猜下一个倍数，直到超过极限
  while (fHi <= 0 && hi < FACTOR_MAX) {
    lo = hi; fLo = fHi;
    hi = Math.min(FACTOR_MAX, Math.max(hi * 1.02, (hi / Math.max(fHi + 1, 1e-6)) * 1.02));
    fHi = slide(hi);
  }
  let factor = fHi <= 0 ? FACTOR_MAX : lastBelow(slide, lo, hi, fLo, fHi), reason: LimitReason = "slide";
  const sooner = a === "f" && fHi > 0 ? earlier(slide, factor) : undefined;
  if (sooner) factor = lastBelow(slide, sooner.lo, sooner.hi, sooner.fLo, sooner.fHi);
  const over = wheel(factor), first = earlier(wheel, factor) ?? (over > 0 ? { lo: 0, hi: factor, fLo: -1, fHi: over } : undefined);
  if (first) { factor = lastBelow(wheel, first.lo, first.hi, first.fLo, first.fHi); }
  const end = at(factor), { fx } = end.now, i = a === "f" ? 0 : 2, use = (j: number) => ratio(fx[j], end.gripX[j]);
  if (first) reason = fx[i] + fx[i + 1] < 0 ? "lock" : "spin";
  // 侧滑时两个轮子同时用满，指出出力更多的外侧轮；抱死或空转指出那一个轮子
  const inner = reason !== "slide" && use(i) >= use(i + 1);
  return { factor, reason, wheel: (inner ? i : i + 1) as AxleMargin["wheel"] };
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
