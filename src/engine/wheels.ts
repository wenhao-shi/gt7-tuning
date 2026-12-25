import { AIR_DENSITY, G, type Axle, type CarModel } from "./model.ts";
import { splitDrive } from "./diff.ts";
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
export function downforce({ aero }: CarModel, speed: number): Record<Axle, number> {
  const total = 0.5 * AIR_DENSITY * aero.downforceArea * speed ** 2;
  return { f: total * aero.frontShare, r: total * (1 - aero.frontShare) };
}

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

/** 四个车轮的顺序：左前、右前、左后、右后。路线都是左弯，左边是内侧 */
export type Four = [number, number, number, number];
/** 纵向力占用之后，一个车轮还能出多少侧向力 */
const left = (grip: number, fx: number) => Math.sqrt(Math.max(grip * grip - fx * fx, 0));
const ratio = (need: number, have: number) => (need === 0 ? 0 : Math.abs(need) / Math.max(have, 1e-9));
/** 侧偏拖拽算到多准 N。各轮真正出的力要算得更准：快抱死时，拖拽差一点，剩下的侧向能力就差很多 */
const DRAG_EPS = 0.01, DRAG_EPS_NOW = 1e-4;

/** 一辆车里不随时刻变化的量，先算好 */
function constants(car: CarModel) {
  const { body, aero, axle, tyre } = car, { roll: k, mass, arm, cgTo } = rates(car);
  const rollPer = (body.mass * arm) / (k.f + k.r - body.mass * G * arm);
  /** 每 1 m/s² 横向加速度，一根轴从内侧转移到外侧多少 N */
  const moved = (a: Axle) => (k[a] * rollPer + mass[a] * axle[a].rollCenter) / body.track;
  return {
    body, tyre, mass, cgTo, rollPer, moved: { f: moved("f"), r: moved("r") }, frontShare: aero.frontShare,
    lift: 0.5 * AIR_DENSITY * aero.downforceArea, air: 0.5 * AIR_DENSITY * aero.dragArea,
    pitch: (body.mass * body.cgHeight) / body.wheelbase, sinPeak: Math.sin(tyre.slip(1)),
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
 * 2. 载荷 = 车重 + 下压力 + 纵向转移 + 横向转移
 * 3. 纵向：刹车左右相同、前后按制动比例；驱动只在后轮，左右由差速器决定。合力还要抵消空气阻力和侧偏拖拽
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
  /** 摩擦圆半径 N */
  readonly grip: Four;
  readonly ay: number;
  readonly yawAccel: number;
  readonly roll: number;
  /** 侧偏拖拽之外，要推着车走的力 N，刹车为负 */
  private readonly need: number;
  private readonly air: number;
  private readonly speed: number;
  private readonly yawRate: number;
  // 试算时的中间量。用普通数字而不用数组：求极限时这一段要跑上万次
  private front = 0; private rl = 0; private rr = 0;
  private fyF = 0; private fyR = 0; private roomF = 0; private roomR = 0;
  private slideF = -1; private slideR = -1; private settled?: Forces; private bounds?: Tyres["most"];

  constructor(private readonly c: ReturnType<typeof constants>, { curvature, curvatureRate, v2, ax }: Moment) {
    const { body, mass, tyre } = c;
    this.speed = Math.sqrt(v2); this.yawRate = this.speed * curvature;
    this.ay = v2 * curvature; this.roll = c.rollPer * this.ay;
    // 转动快慢 = 车速 × 曲率，对时间求导
    this.yawAccel = ax * curvature + v2 * curvatureRate;
    this.air = c.air * v2; this.need = body.mass * ax + this.air;
    const w0 = mass.f * G + c.lift * v2 * c.frontShare, w1 = mass.r * G + c.lift * v2 * (1 - c.frontShare);
    // 前轮或后轮全部离地后，不会再转移更多
    const shift = Math.min(Math.max(c.pitch * ax, -w1), w0);
    const { f, r } = distributeTransfer(w0 - shift, w1 + shift, c.moved.f * this.ay, c.moved.r * this.ay);
    this.load = [f.inner, f.outer, r.inner, r.outer];
    this.grip = [tyre.capacity(f.inner), tyre.capacity(f.outer), tyre.capacity(r.inner), tyre.capacity(r.outer)];
  }

  /** 侧偏拖拽是 d 时，各轮要出的力 */
  private at(d: number) {
    const { body, cgTo } = this.c, { grip, load } = this, push = this.need + d;
    if (push > 0) {
      this.front = 0;
      [this.rl, this.rr] = splitDrive({
        force: push, load: [load[2], load[3]], grip: [grip[2], grip[3]], speed: this.speed, yawRate: this.yawRate, track: body.track,
      });
    } else {
      this.front = (push * body.brakeFront) / 2; this.rl = this.rr = (push * (1 - body.brakeFront)) / 2;
    }
    // 让车头向弯内转，还需要轮胎的侧向力出多少力矩：左右驱动力不等已经出了一部分
    const turn = body.yawInertia * this.yawAccel - ((this.rr - this.rl) * body.track) / 2, side = body.mass * this.ay;
    this.fyF = (cgTo.r * side + turn) / body.wheelbase; this.fyR = (cgTo.f * side - turn) / body.wheelbase;
    this.roomF = left(grip[0], this.front) + left(grip[1], this.front); this.roomR = left(grip[2], this.rl) + left(grip[3], this.rr);
  }
  /** 一根轴的侧偏拖拽。peak：当它已经完全滑动 */
  private pull(a: Axle, peak: boolean): number {
    const { tyre, sinPeak } = this.c, fy = a === "f" ? this.fyF : this.fyR, use = ratio(fy, a === "f" ? this.roomF : this.roomR);
    return Math.abs(fy) * (peak || use >= 1 ? sinPeak : Math.sin(tyre.slip(use)));
  }
  /** 反复代入，直到假设的拖拽和算出来的一致。f、r 说哪根轴当作已经完全滑动 */
  private solve(f: boolean, r: boolean, eps = DRAG_EPS): number {
    if (this.c.sinPeak === 0) { this.at(0); return 0; }
    const more = (d: number) => { this.at(d); return this.pull("f", f) + this.pull("r", r) - d; };
    // 割线法。接近极限时曲线几乎竖直，割线会走得很慢，所以每三步对半分一次
    let x0 = 0, y0 = more(0), lo = 0, hi = Infinity, x1 = y0, y1 = more(x1);
    for (let i = 0; i < 80 && Math.abs(y1) > eps && hi - lo > 1e-8; i++) {
      if (y1 > 0) lo = x1; else hi = x1;
      let x = x1 - (y1 * (x1 - x0)) / (y1 - y0);
      if (!(x > lo && x < hi) || (i % 3 === 2 && hi < Infinity)) x = hi < Infinity ? (lo + hi) / 2 : x1 + y1;
      x0 = x1; y0 = y1; x1 = x; y1 = more(x);
    }
    return x1;
  }
  /**
   * 有油门时后轴会越滑越费力：滑动加大拖拽，拖拽要更多油门，油门又占用抓地。
   * 所以先当后轴已经完全滑动，看它撑不撑得住；撑得住，才去找没有滑动的那个解
   */
  private balance(f: boolean, eps = DRAG_EPS): number {
    // 不可能有油门，或者后轴不可能用满，就不用先试
    if (this.most.push > 0 && this.most.slide.r >= 1) {
      const d = this.solve(f, true, eps);
      if (this.need + d > 0 && ratio(this.fyR, this.roomR) >= 1) return d;
    }
    return this.solve(f, false, eps);
  }

  /**
   * 一根轴侧滑用掉了多少，1 就是用满。侧滑看整根轴：两个车轮侧偏角相同，按各自剩下的能力出侧向力，所以同时用满。
   * 量的时候当这根轴已经完全滑动，拖拽取最大：正好在极限处等于 1，之前随车速平稳上升。
   * 不这样量，接近极限时拖拽猛增，用量几乎停在 1 附近不动，极限就找不准
   */
  slide(a: Axle): number {
    if (a === "f") { if (this.slideF < 0) { this.balance(true); this.slideF = ratio(this.fyF, this.roomF); } return this.slideF; }
    if (this.slideR < 0) { this.solve(false, true); this.slideR = ratio(this.fyR, this.roomR); }
    return this.slideR;
  }
  /** 两个车轮里纵向力更接近圈边的那个，用掉了多少。1 就是抱死或空转 */
  wheel(a: Axle): number {
    const { fx } = this.now, { grip } = this, i = a === "f" ? 0 : 2;
    return Math.max(ratio(fx[i], grip[i]), ratio(fx[i + 1], grip[i + 1]));
  }
  /**
   * 不用反复代入就能得到的上限。拖拽在 0 和“两根轴都完全滑动”之间：刹车时拖拽越小刹得越重，给油时拖拽越大推得越重。
   * 上限都没到圈边，就不必再细算
   */
  get most(): { slide: Record<Axle, number>; wheel: Record<Axle, number>; push: number } {
    if (this.bounds) return this.bounds;
    const { body, cgTo, sinPeak } = this.c, { grip: [a, b, c, d] } = this;
    const side = body.mass * this.ay, turn = body.yawInertia * this.yawAccel;
    const fyF = Math.abs(cgTo.r * side + turn) / body.wheelbase, fyR = Math.abs(cgTo.f * side - turn) / body.wheelbase;
    const brake = Math.max(-this.need, 0), push = Math.max(this.need + (fyF + fyR) * sinPeak, 0);
    const front = (brake * body.brakeFront) / 2, rear = Math.max(brake * (1 - body.brakeFront), push) / 2;
    return (this.bounds = {
      slide: { f: ratio(fyF, left(a, front) + left(b, front)), r: ratio(fyR, left(c, rear) + left(d, rear)) },
      wheel: { f: ratio(front, Math.min(a, b)), r: ratio(rear, Math.min(c, d)) }, push,
    });
  }
  /** 此刻各轮真正出的力 */
  get now(): Forces {
    if (this.settled) return this.settled;
    const { tyre } = this.c, d = this.balance(false, DRAG_EPS_NOW);
    const slip = (fy: number, room: number) => tyre.slip(fy < 0 ? -ratio(fy, room) : ratio(fy, room));
    return (this.settled = {
      fx: [this.front, this.front, this.rl, this.rr], fy: { f: this.fyF, r: this.fyR }, room: { f: this.roomF, r: this.roomR },
      slip: { f: slip(this.fyF, this.roomF), r: slip(this.fyR, this.roomR) }, drag: this.air + d,
    });
  }
}

/** 给一辆车，返回“某一刻四个轮胎的状态” */
export function tyresOf(car: CarModel): (m: Moment) => Tyres {
  const c = constants(car);
  return (m) => new Tyres(c, m);
}

/** 一根轴用掉了多少，1 就是用满：侧滑，或者有一个车轮抱死、空转 */
export function axleUse(t: Tyres, a: Axle): number {
  const slide = t.slide(a);
  return t.most.wheel[a] > slide ? Math.max(slide, t.wheel(a)) : slide;
}

/** 极限车速的平方算到多准（相对值） */
const TOLERANCE = 1e-7;
/**
 * f 在 lo 处不大于 0、在 hi 处大于 0 时，找它变号的位置，返回仍不大于 0 的那一侧（所以绝不会越过极限）。
 * 割线法加区间保护（Illinois）
 */
export function lastBelow(f: (x: number) => number, lo: number, hi: number, fLo: number, fHi: number): number {
  let side = 0;
  for (let i = 0; i < 60 && hi - lo > TOLERANCE * Math.abs(hi); i++) {
    let x = Number.isFinite(fHi) ? lo + ((hi - lo) * fLo) / (fLo - fHi) : (lo + hi) / 2;
    // 离两端太近就挪开一点，保证区间两头都在收缩
    const gap = 0.4 * TOLERANCE * Math.abs(hi);
    x = Math.min(Math.max(x, lo + gap), hi - gap);
    const y = f(x);
    if (y <= 0) { lo = x; fLo = y; if (side === -1) fHi /= 2; side = -1; }
    else { hi = x; fHi = y; if (side === 1) fLo /= 2; side = 1; }
  }
  return lo;
}

export type LimitReason = "slide" | "lock" | "spin";
/** 沿同一条路线、同样的刹车和油门节奏，车速平方再乘多少，这根轴用满；以及先顶到圈边的是哪个轮子、因为什么 */
export interface AxleMargin { factor: number; reason: LimitReason; wheel: 0 | 1 | 2 | 3 }
/** 直道上几乎不用的轴，怎么加快都用不满。超过这个倍数就不再往上算 */
export const FACTOR_MAX = 100;

/** 纵向力离圈边不到 0.1% 就算抱死或空转。抬起的内侧前轮会在一大段车速里几乎刚好抱死，不留这点余量，结论会随计算误差来回变 */
const WHEEL_FULL = 0.999;
/** 刹车时从侧滑的极限往下，在这些地方看有没有车轮先抱死 */
const LOCK_AT = [0, 0.002, 0.005, 0.01, 0.02, 0.035, 0.06, 0.1, 0.15, 0.25, 0.4];

/**
 * 从静止开始往上加，这根轴第一次用满的地方。
 *
 * 先找侧滑的极限：用量随倍数一直上升，只有一个答案。再看有没有车轮更早抱死或空转。
 * 抱死要多看几处：接近侧滑极限时侧偏拖拽猛增，替刹车出了一部分力，所以内侧前轮可能先抱死，到了极限反而又松开
 */
export function axleMargin(tyres: (m: Moment) => Tyres, m: Moment, now: Tyres, a: Axle): AxleMargin {
  const at = (k: number) => tyres({ ...m, v2: m.v2 * k, ax: m.ax * k });
  const slide = (k: number) => at(k).slide(a) - 1, spin = (k: number) => at(k).wheel(a) - WHEEL_FULL;
  let lo = 0, fLo = -1, hi = 1, fHi = now.slide(a) - 1;
  // 用量大致和倍数成正比，由此猜下一个倍数，直到超过极限
  while (fHi <= 0 && hi < FACTOR_MAX) {
    lo = hi; fLo = fHi;
    hi = Math.min(FACTOR_MAX, Math.max(hi * 1.02, (hi / Math.max(fHi + 1, 1e-6)) * 1.02));
    fHi = slide(hi);
  }
  let factor = fHi <= 0 ? FACTOR_MAX : lastBelow(slide, lo, hi, fLo, fHi), end = at(factor), reason: LimitReason = "slide";
  if (end.most.wheel[a] >= WHEEL_FULL) {
    let over = -1, under = 0, fOver = 0, fUnder = -WHEEL_FULL;
    for (const down of LOCK_AT) {
      const k = factor * (1 - down), y = spin(k);
      if (y > 0) { over = k; fOver = y; under = 0; fUnder = -WHEEL_FULL; } else if (over > 0 && under === 0) { under = k; fUnder = y; }
      // 给油时没有这种来回，看极限处就够
      if (m.ax >= 0 || at(k).most.wheel[a] < WHEEL_FULL) break;
    }
    if (over > 0) { factor = lastBelow(spin, under, over, fUnder, fOver); end = at(factor); reason = end.now.fx[a === "f" ? 0 : 2] < 0 ? "lock" : "spin"; }
  }
  const { fx } = end.now, i = a === "f" ? 0 : 2, use = (j: number) => ratio(fx[j], end.grip[j]);
  // 侧滑时两个轮子同时用满，指出出力更多的外侧轮；抱死或空转指出那一个轮子
  const inner = reason !== "slide" && use(i) >= use(i + 1);
  return { factor, reason, wheel: (inner ? i : i + 1) as AxleMargin["wheel"] };
}

export type Verdict = "understeer" | "neutral" | "oversteer";
/** 前后轴的倍数相差 2% 以内算中性。2% 是假设值 */
export const NEUTRAL = 0.02;
export const verdictOf = (balance: number): Verdict =>
  balance > NEUTRAL ? "understeer" : balance < -NEUTRAL ? "oversteer" : "neutral";
/** 唯一的平衡定义。正：前轴先用满，推头；负：后轴先用满，甩尾 */
export const balanceOf = (m: Record<Axle, AxleMargin>) => m.r.factor / m.f.factor - 1;
