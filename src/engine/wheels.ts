import { AIR_DENSITY, type Axle, type CarModel, type Four } from "./model.ts";
import { lockedShift } from "./diff.ts";
import { stanceOf, type Stance } from "./stance.ts";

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

/** 纵向力占用之后，一个车轮还能出多少侧向力。x、y 是摩擦椭圆的两个半轴 */
export const left = (x: number, y: number, fx: number) => (x > 0 ? (y / x) * Math.sqrt(Math.max(x * x - fx * fx, 0)) : 0);
const ratio = (need: number, have: number) => (need === 0 ? 0 : Math.abs(need) / Math.max(have, 1e-9));
/**
 * 侧偏拖拽算到多准 N，求极限时粗一些。快抱死时，拖拽差一点，剩下的侧向能力就差很多：
 * 原来求极限只算到 0.5 N，前弹簧 310、后弹簧 170 时，慢弯入弯的极限因此高估了千分之一
 */
const DRAG_EPS = 0.01, DRAG_EPS_NOW = 1e-4;

/**
 * 问前轴还剩多少时，后轴的侧偏角最多算到完全滑动时的几成（这时后轴用掉 97%）。
 * 后轴用掉最后这 3% 时，侧偏角猛增，拖拽也猛增：刹车时替前轮刹掉一部分，加油时让差速器更用力地推着车头转弯，前轮反而松一口气。
 * 照实算，前轴的用量就会先冒个尖、再落下去；尖顶刚好碰到 1 的那一格滑块，平衡会突然跳两三个百分点。
 * 前轴能不能撑住，不该指望后轴快滑走，所以不算这一份。前后几乎同时用满时，极限因此保守一点（车速平方最多差千分之几）
 */
const CALM = 0.7;

/**
 * 束角带来的几个数。没有侧偏角的假想轮胎（causes 用它关掉拖拽）不谈束角。
 *
 * 内束 δ 时，外侧轮多斜 δ，内侧轮少斜 δ。车轮出的力垂直于车轮自己，车轮斜了 δ，力就跟着斜 δ：
 * 外侧轮的力往后歪、内侧轮的往前歪，两边都在阻止车头往里转。合起来等于这根轴离重心远了（后轴）或近了（前轴）半个轮距 × sin δ
 */
function toes({ axle, body, tyre }: CarModel) {
  const slipPeak = tyre.slip(1), toe = slipPeak > 0 ? { f: axle.f.toe, r: axle.r.toe } : { f: 0, r: 0 }, shift = (a: Axle) => (body.track / 2) * Math.sin(toe[a]);
  /** 整根轴斜到完全滑动时，两个车轮各用掉几成：出力多的一侧、另一侧。有束角时总有一个还差一点点，束角 0.5° 时差万分之二 */
  const both = (a: Axle) => ({ more: toe[a] < 0 ? tyre.grab(slipPeak + toe[a]) : 1, less: toe[a] > 0 ? tyre.grab(slipPeak - toe[a]) : 1 });
  const armF = body.wheelbase * (1 - body.frontWeight) - shift("f"), armR = body.wheelbase * body.frontWeight + shift("r");
  const sin = { f: Math.sin(toe.f), r: Math.sin(toe.r) }, cos = { f: Math.cos(toe.f), r: Math.cos(toe.r) };
  return { slipPeak, toe, sin, cos, end: { f: both("f"), r: both("r") }, sinFull: { f: Math.sin(slipPeak + Math.abs(toe.f)), r: Math.sin(slipPeak + Math.abs(toe.r)) }, armF, armR, arms: armF + armR };
}

/** extra 一次挪了超过这么多 N，才马上再算一遍差速器。挪得比这少，差速器最多差 3 N，载荷差 0.05 N，而且后面每试一次就再小几百倍 */
const EXTRA_EPS = 50;
/** 还不知道前轮斜多少时，先当它的拖拽是完全滑动时的这么多。猜得准不准只影响快慢 */
const FRONT_GUESS = 0.7;
/** 求斜率时至少隔开多少 N */
const STEP = 50;
/** 直线算的载荷最多差多少 N，离解好的两处多远 N 以内才算数。这样椭圆最多差 0.04 N 和 0.004 N。求极限时粗一些，此刻的力要准 */
const ROUGH = { load: 0.05, far: 500 }, FINE = { load: 1e-3, far: 150 };

/** 一辆车里不随时刻变化的量，先算好 */
function constants(car: CarModel) {
  const { body, axle, tyre, drive: { wheelRadius, engineBrake, diff } } = car, toe = toes(car);
  return {
    body, tyre, stance: stanceOf(car), air: 0.5 * AIR_DENSITY * areasOf(car).drag,
    camber: { f: axle.f.camber, r: axle.r.camber }, gain: { f: axle.f.camberGain, r: axle.r.camberGain },
    ...toe, perShift: body.track / 2 / toe.arms,
    preload: diff.preload / wheelRadius, power: diff.power, coast: diff.coast, engineBrake: engineBrake / wheelRadius,
  };
}

/** 前轴的侧向力比按重量分的多 extra 牛时，车身停在哪、车轮怎么倒、椭圆多大 */
interface Body extends Ellipses { extra: number; stance: Stance; lean: Four; /** 往弯外推时的侧向半轴，用到才算 */ out?: Four }
/**
 * 四个椭圆的纵向半轴 x、往弯内推时的侧向半轴 y N。
 * 车轮朝它推的那一边倒，抓地才变大，所以往弯外推的车轮要把倾斜反过来，侧向半轴另算（outward）
 */
interface Ellipses { x0: number; x1: number; x2: number; x3: number; y0: number; y1: number; y2: number; y3: number }

/** 用量的上限，和两个前轮里最小的纵向半轴 */
interface Bounds { slide: Record<Axle, number>; wheel: Record<Axle, number>; push: number; front: number }
/** 四个轮胎此刻出的力 */
export interface Forces {
  /** 纵向力 N，驱动为正 */
  fx: Four;
  /** 每个车轮、每根轴要出的侧向力 N，指向弯内为正 */
  side: Four;
  fy: Record<Axle, number>;
  /** 纵向力占用之后，每根轴还能出多少侧向力 N */
  room: Record<Axle, number>;
  /** 每根轴的侧偏角 rad，和侧向力同号。有束角时，两个车轮在它上下各差一个束角 */
  slip: Record<Axle, number>;
  /** 空气阻力加侧偏拖拽 N */
  drag: number;
}

/**
 * 某一刻四个轮胎的状态。
 *
 * 1. 由路线和车速得到横向加速度、车身转动的加减速
 * 2. 车身停在哪、四个车轮各压多重（stance.ts）；载荷和车轮的倾斜决定摩擦椭圆多大
 * 3. 纵向：刹车左右相同、前后按制动比例；发动机只作用在后轮，左右由差速器决定。合力还要抵消空气阻力和侧偏拖拽
 * 4. 侧向：两根轴的合力让车拐弯，力矩差让车头转起来或停下来（左右驱动力不等也会产生力矩）
 *
 * 第 4 步又回到第 2 步：摆臂直接传走多少载荷，看每根轴真正的侧向力。前轴比按重量分的多出多少 N 叫 extra，
 * 它和载荷、椭圆、差速器要一起对上。问侧滑、问抱死、问此刻的力，差速器分得不一样，所以各自对上各自的。
 * 每试一次都重新解车身太慢。侧向力搬走几百 N，载荷只动十几 N，几乎是直线，所以在两处解好车身，中间按直线算（expand）；
 * 算完再和真正的车身核对，对不上就以新的地方为中心重来（close）
 *
 * 侧偏拖拽：轮胎斜着滚，侧向力就有一部分朝后，大小 = 侧向力 × 侧偏角的正弦。参考车弯中接近极限时约 2000 N，和 195 km/h 时的空气阻力一样大。
 * 它取决于侧偏角曲线，而完全滑动时的侧偏角（8°）是假设值。
 * 拖拽改变油门和刹车，油门和刹车占用抓地，又改变侧偏角，所以两者要反复代入。平衡表只问用了多少，不问别的，因此读到哪一项才算哪一项。
 *
 * 束角：两个车轮斜得不一样，所以先后滑动、互相较劲；它的力臂见 toes。整根轴斜到轮胎完全滑动的角度就算用满，那时斜得少的车轮还差一点点
 *
 * 简化：车身始终沿着路线，不计滚动阻力，侧偏角余弦的影响（最多 1%）也不计
 */
export class Tyres {
  readonly ay: number;
  readonly yawAccel: number;
  /** 侧偏拖拽之外，要推着车走的力 N，刹车为负 */
  private readonly need: number;
  private readonly air: number;
  /** 两个后轮走过的路差多少（占车走过的路的比例） */
  private readonly spread: number;
  /** 左右后轮推得一样时的 extra N：只有车头转动的加减速和束角 */
  private readonly turning: number;
  /** 左右后轮推得一样、两根轴都完全滑动时，各拖住多少 N。只用来猜拖拽从多大试起 */
  private readonly scrubF: number; private readonly scrubR: number;
  /** 正在试的 extra */
  private extra = 0;
  /** 直线的中心，和线上的另一处。两处之间、附近的载荷和椭圆都按直线算 */
  private from!: Body; private to!: Body;
  /** extra 每多 1 N，椭圆各变多少 */
  private by!: Ellipses;
  // 试算时的中间量。用普通数字而不用数组：求极限时这一段要跑上万次
  private front = 0; private rl = 0; private rr = 0;
  private fyF = 0; private fyR = 0; private roomF = 0; private roomR = 0;
  // 纵向力占用之后，四个车轮朝整根轴出力的方向，各还能出多少侧向力
  private l0 = 0; private l1 = 0; private l2 = 0; private l3 = 0;
  private slideF = -1; private slideR = -1;
  /** 上一次试算里，前轴因为束角多斜了多少 rad */
  private biasF = 0;
  /** 离合片扛不住、正在打滑（开放式差速器总是这样） */
  private slipping = true;
  /** 后轴当作完全滑动时的侧偏拖拽，不小于真正的拖拽 */
  private dragR = 0;
  /** 刹车时，不大于真正的侧偏拖拽 */
  private dragF = 0;
  /** 后轴侧偏角是完全滑动时的几倍 0–1 */
  private u = 0;
  /** 假设的拖拽每多 1 N，算出来的减去假设的变多少。大约是 −1，记下上次的，下次少试一次 */
  private slope = -1;
  private tried?: { extra: number; stance: Stance };
  private settled?: Forces; private body?: Body; private bounds?: Bounds;
  private wheels?: Record<Axle, number> & { push: number };

  constructor(private readonly c: ReturnType<typeof constants>, private readonly m: Moment) {
    const { body, armR, arms, perShift, sinFull } = c, { curvature, curvatureRate, v2, ax } = m;
    this.spread = body.track * curvature;
    this.ay = v2 * curvature;
    // 转动快慢 = 车速 × 曲率，对时间求导
    this.yawAccel = ax * curvature + v2 * curvatureRate;
    this.air = c.air * v2; this.need = body.mass * ax + this.air;
    const side = body.mass * this.ay, front = (armR * side + body.yawInertia * this.yawAccel) / arms;
    this.turning = front - body.frontWeight * side;
    // 先当左右后轮推得一样，由此估一估差速器会把 extra 带到哪里，直线就经过这两处
    const even = this.see(this.turning);
    this.scrubF = Math.abs(front) * sinFull.f; this.scrubR = Math.abs(side - front) * sinFull.r;
    const guess = this.turning + this.shift(this.need + this.scrubF + this.scrubR, 1, even.x2, even.x3) * perShift;
    this.expand(even, guess); this.extra = guess;
  }

  /** 前轴多出 extra 牛时真正的车身。核对时刚解过的那一次，接着就要用，所以记住 */
  private solid(extra: number): Stance {
    if (this.tried?.extra !== extra) this.tried = { extra, stance: this.c.stance(this.m.v2, this.m.ax, this.ay, extra) };
    return this.tried.stance;
  }
  /** 前轴多出 extra 牛时的车身和四个椭圆 */
  private see(extra: number): Body {
    const { tyre, camber, gain } = this.c, stance = this.solid(extra), { roll, load: n, travel: t } = stance;
    // 车身往外倾，车轮跟着往外倒；车轮收进去，外倾角变大：外侧轮因此扳回来一些，刹车和高速时整根轴都多倒一点
    const l: Four = [-camber.f - gain.f * t[0] - roll, camber.f + gain.f * t[1] - roll, -camber.r - gain.r * t[2] - roll, camber.r + gain.r * t[3] - roll];
    return {
      extra, stance, lean: l,
      x0: tyre.gripX(n[0], l[0]), x1: tyre.gripX(n[1], l[1]), x2: tyre.gripX(n[2], l[2]), x3: tyre.gripX(n[3], l[3]),
      y0: tyre.gripY(n[0], l[0]), y1: tyre.gripY(n[1], l[1]), y2: tyre.gripY(n[2], l[2]), y3: tyre.gripY(n[3], l[3]),
    };
  }
  /** 从解好的一处 a 出发，把载荷和椭圆写成直线。to 是直线要经过的另一处，离得太近就换远一点，免得斜率不准 */
  private expand(a: Body, to = a.extra) {
    const b = this.see(Math.abs(to - a.extra) < STEP ? a.extra + STEP : to), k = 1 / (b.extra - a.extra);
    this.from = a; this.to = b; this.extra = a.extra;
    this.by = {
      x0: (b.x0 - a.x0) * k, x1: (b.x1 - a.x1) * k, x2: (b.x2 - a.x2) * k, x3: (b.x3 - a.x3) * k,
      y0: (b.y0 - a.y0) * k, y1: (b.y1 - a.y1) * k, y2: (b.y2 - a.y2) * k, y3: (b.y3 - a.y3) * k,
    };
  }
  /** 四个车轮往弯外推时的侧向半轴 */
  private outer(b: Body): Four { const { load: n } = b.stance, l = b.lean, { tyre } = this.c; return (b.out ??= [tyre.gripY(n[0], -l[0]), tyre.gripY(n[1], -l[1]), tyre.gripY(n[2], -l[2]), tyre.gripY(n[3], -l[3])]); }
  /** 第 i 个车轮往弯外推时的侧向半轴，在现在的 extra 处 */
  private outward(i: number): number {
    const { from: a, to: b } = this, y = this.outer(a)[i];
    return Math.max(y + ((this.extra - a.extra) / (b.extra - a.extra)) * (this.outer(b)[i] - y), 0);
  }
  /** 椭圆的一个半轴，在现在的 extra 处 */
  private axis(i: keyof Ellipses) { return Math.max(this.from[i] + (this.extra - this.from.extra) * this.by[i], 0); }
  /** 直线算的载荷和真正的车身对不对得上 */
  private fits({ load, far }: typeof ROUGH): boolean {
    const { extra, from: a, to: b } = this, off = extra - a.extra, k = off / (b.extra - a.extra);
    // 椭圆不是真的直线，差多少和离两处的距离之积成正比
    if (Math.abs(off * (extra - b.extra)) >= far ** 2) return false;
    const real = this.solid(extra).load, [n, to] = [a.stance.load, b.stance.load];
    for (let i = 0; i < 4; i++) if (Math.abs(n[i] + k * (to[i] - n[i]) - real[i]) >= load) return false;
    return true;
  }
  /** 反复解，直到对得上 */
  private close(solve: (last?: number) => number, fine = false): number {
    let answer: number | undefined;
    for (let i = 0; ; i++) {
      answer = solve(answer);
      if (i === 8 || this.fits(fine ? FINE : ROUGH)) return answer;
      this.expand(this.see(this.extra));
    }
  }

  /** 发动机和刹车一共推 push 牛时，后轴分到多少 */
  private rear(push: number) { return push > 0 ? push : push * (1 - this.c.body.brakeFront); }
  /** 差速器让内侧后轮比外侧多推多少 N。inner、outer 是两个后轮的纵向半轴 */
  private shift(push: number, u: number, inner: number, outer: number): number {
    const { tyre, slipPeak, preload, power, coast, engineBrake } = this.c, rear = this.rear(push);
    // 经过差速器的只有发动机的力：给油时是全部；减速时先用发动机制动，不够再用刹车。刹车直接作用在车轮上
    const hold = preload + (push > 0 ? power * push : coast * Math.min(-rear, engineBrake));
    this.slipping = true;
    if (!(hold > 0)) return 0;
    const v = Math.max(Math.abs(u), 1e-3), soft = v < 1 && slipPeak > 0 ? v / tyre.grab(v * slipPeak) : 1;
    const shift = lockedShift({ each: rear / 2, inner, outer, gap: this.spread / (tyre.slipRatio * soft), hold });
    this.slipping = Math.abs(shift) >= hold;
    return shift;
  }
  /**
   * 侧偏拖拽是 d、后轴侧偏角是完全滑动时的 u 倍，各轮要出的力。
   * 侧偏角影响差速器：轮胎已经侧偏得越多，同样的打滑差换来的纵向力差越小（见 diff.ts）
   */
  private at(d: number, u: number) {
    const { body, end, perShift } = this.c, push = this.need + d, rear = this.rear(push);
    this.front = push > 0 ? 0 : (push * body.brakeFront) / 2;
    // 差速器改变前后轴的侧向力，侧向力改变载荷，载荷又改变差速器。每代入一次误差缩小到百分之一以下
    const { from, by } = this;
    let shift = 0, off = this.extra - from.extra;
    for (let i = 0; i < 8; i++) {
      const was = off;
      shift = this.shift(push, u, from.x2 + off * by.x2, from.x3 + off * by.x3); off = this.turning + shift * perShift - from.extra;
      if (Math.abs(off - was) < EXTRA_EPS) break;
    }
    this.extra = from.extra + off;
    this.rl = (rear + shift) / 2; this.rr = (rear - shift) / 2;
    // 让车头向弯内转，左右驱动力不等已经出了一部分力矩，剩下的靠前后轴的侧向力
    const side = body.mass * this.ay;
    this.fyF = body.frontWeight * side + this.extra; this.fyR = side - this.fyF;
    const outF = this.fyF < 0, outR = this.fyR < 0;
    this.l0 = left(from.x0 + off * by.x0, outF ? this.outward(0) : from.y0 + off * by.y0, this.front); this.l1 = left(from.x1 + off * by.x1, outF ? this.outward(1) : from.y1 + off * by.y1, this.front);
    this.l2 = left(from.x2 + off * by.x2, outR ? this.outward(2) : from.y2 + off * by.y2, this.rl); this.l3 = left(from.x3 + off * by.x3, outR ? this.outward(3) : from.y3 + off * by.y3, this.rr);
    this.roomF = this.fyF < 0 ? this.l0 * end.f.more + this.l1 * end.f.less : this.l0 * end.f.less + this.l1 * end.f.more;
    this.roomR = this.fyR < 0 ? this.l2 * end.r.more + this.l3 * end.r.less : this.l2 * end.r.less + this.l3 * end.r.more;
  }
  /** 整根轴几乎不出力时，有束角的两个车轮互相较劲，其中一个往反方向推。这时第 i 个车轮最多能出多少 */
  private back(i: number): number {
    const x = this.axis(`x${i as 0 | 1 | 2 | 3}`), y = (i < 2 ? this.fyF : this.fyR) < 0 ? this.axis(`y${i as 0 | 1 | 2 | 3}`) : this.outward(i);
    return left(x, y, i < 2 ? this.front : i === 2 ? this.rl : this.rr);
  }
  /** 第 i 个车轮斜着滚 angle 时出多少侧向力。角度和力都朝整根轴出力的方向为正 */
  private bite(i: number, angle: number): number {
    const { tyre } = this.c;
    return angle < 0 ? -this.back(i) * tyre.grab(-angle) : (i < 2 ? (i ? this.l1 : this.l0) : i === 2 ? this.l2 : this.l3) * tyre.grab(angle);
  }
  /** 整根轴斜着滚 angle 时，内束让它多斜的那个车轮、少斜的那个车轮各出多少侧向力。外束时多和少反过来 */
  private more(a: Axle, angle: number) { return a === "f" ? this.bite(this.fyF < 0 ? 0 : 1, angle + this.c.toe.f) : this.bite(this.fyR < 0 ? 2 : 3, angle + this.c.toe.r); }
  private less(a: Axle, angle: number) { return a === "f" ? this.bite(this.fyF < 0 ? 1 : 0, angle - this.c.toe.f) : this.bite(this.fyR < 0 ? 3 : 2, angle - this.c.toe.r); }
  /** 整根轴斜着滚 angle（朝出力的方向为正）时，用掉侧向能力的多少。有束角时，两个车轮斜得不一样 */
  private grab(a: Axle, angle: number): number {
    const { toe, tyre } = this.c, room = a === "f" ? this.roomF : this.roomR;
    return toe[a] === 0 || !(room > 0) ? (angle < 0 ? -tyre.grab(-angle) : tyre.grab(angle)) : (this.more(a, angle) + this.less(a, angle)) / room;
  }
  /** grab 的反函数，只有前轴要用：用掉侧向能力的 use 成，整根轴要斜多少 */
  private angleF(use: number): number {
    const { tyre, toe: { f: toe }, slipPeak: full } = this.c, plain = tyre.slip(use);
    if (toe === 0) return plain;
    if (use >= 1) return full;
    // 出力多的车轮先斜过去了，整根轴就少斜一些。少斜多少变得很慢，所以从上一次的结果猜起，再用割线找；出了范围就对半
    const gap = (angle: number) => { const g = this.grab("f", angle); return (g < 0 ? -tyre.slip(-g) : tyre.slip(g)) - plain; };
    let lo = -Math.abs(toe), hi = full, x0 = Math.min(Math.max(plain + this.biasF, lo), hi), y0 = gap(x0), x = x0 - y0;
    for (let i = 0; i < 40 && Math.abs(y0) > 1e-8 && hi - lo > 1e-10; i++) {
      if (y0 > 0) hi = x0; else lo = x0;
      if (!(x >= lo && x <= hi)) x = (lo + hi) / 2;
      const y = gap(x), next = x - (y * (x - x0)) / (y - y0);
      x0 = x; y0 = y; x = next;
    }
    this.biasF = x0 - plain;
    return x0;
  }
  /** 整根轴斜着滚 angle 时的侧偏拖拽 N：每个车轮的侧向力 × 它自己侧偏角的正弦 */
  private scrub(a: Axle, angle: number, sin = Math.sin(angle)): number {
    const main = Math.abs(a === "f" ? this.fyF : this.fyR) * sin;
    return this.c.toe[a] === 0 ? main : main * this.c.cos[a] + this.c.sin[a] * Math.cos(angle) * (this.more(a, angle) - this.less(a, angle));
  }
  /**
   * 后轴侧偏角定为完全滑动时的 u 倍，反复代入，直到假设的拖拽和算出来的一致。返回拖拽 N。
   * f：前轴也当作已经完全滑动。from：从多大的拖拽猜起
   */
  private solve(f: boolean, u: number, eps: number, from = (f ? 1 : FRONT_GUESS) * this.scrubF + u * this.scrubR): number {
    const { slipPeak } = this.c;
    if (slipPeak === 0) { this.at(0, u); return 0; }
    const rear = Math.min(u, 1) * slipPeak, sinRear = Math.sin(rear);
    const more = (d: number) => {
      this.at(d, u);
      return this.scrub("f", f ? slipPeak : this.angleF(ratio(this.fyF, this.roomF))) + this.scrub("r", rear, sinRear) - d;
    };
    // 割线法。前轴接近极限时曲线几乎竖直，割线会走得很慢，所以每三步对半分一次
    let x0 = from, y0 = more(from);
    if (Math.abs(y0) <= eps) return from;
    let lo = y0 > 0 ? from : 0, hi = y0 > 0 ? Infinity : from, x1 = Math.max(from - y0 / this.slope, 0), y1 = more(x1);
    for (let i = 0; i < 80 && Math.abs(y1) > eps && hi - lo > 1e-8; i++) {
      if (y1 > 0) lo = x1; else hi = x1;
      let x = x1 - (y1 * (x1 - x0)) / (y1 - y0);
      if (!(x > lo && x < hi) || (i % 3 === 2 && hi < Infinity)) x = hi < Infinity ? (lo + hi) / 2 : x1 + y1;
      x0 = x1; y0 = y1; x1 = x; y1 = more(x);
    }
    const slope = (y1 - y0) / (x1 - x0);
    if (slope < -0.5 && slope > -2) this.slope = slope;
    return x1;
  }
  /**
   * 求后轴真正的侧偏角，返回拖拽。
   *
   * 侧偏角越大，后轴能出的侧向力越大，拖拽也越大；拖拽要靠油门抵消，油门又占用抓地。
   * 先看完全滑动时撑不撑得住：撑不住就是超出极限；撑得住，中间必有一个侧偏角正好够用。
   * 直接猜侧偏角而不猜用量：接近极限时，用量差一点，侧偏角就差很多，反过来则平缓。
   * last：刚解过一遍，只是车身挪了一点点，就从上次的侧偏角和拖拽接着找
   */
  private settle(f: boolean, eps: number, close: number, last?: number): number {
    const { tyre, slipPeak, toe } = this.c;
    const most = f && slipPeak > 0 ? CALM : 1;
    // 后轴完全滑动、前轴照实算的情形，slide("r") 已经算过
    const known = !f && this.slide("r") < 1;
    let d = known ? this.dragR : this.solve(f, most, eps), use = known ? this.slideR : ratio(this.fyR, this.roomR);
    if (slipPeak === 0) { this.u = 1; if (known) this.at(d, 1); return d; }
    let lo = -Math.abs(toe.r) / slipPeak, hi = most, x0 = most, y0 = (f ? this.grab("r", most * slipPeak) : 1) - use;
    // 斜到头还不够用：后轴撑不住（f 时是快要撑不住），就停在这个角度
    if (y0 <= 0) { this.u = most; return d; }
    // 有束角时，出力多的车轮先斜过去了，整根轴就少斜一些
    const { l2, l3 } = this, bias = toe.r === 0 || l2 + l3 === 0 ? 0 : (toe.r * (this.fyR < 0 ? l2 - l3 : l3 - l2)) / (l2 + l3);
    let x = Math.max(Math.min((tyre.slip(use) - bias) / slipPeak, hi), lo);
    if (last !== undefined) { x = Math.max(Math.min(this.u, hi), lo); d = last; }
    let was = Math.sin((last === undefined ? most : this.u) * slipPeak);
    for (let i = 0; i < 60; i++) {
      // 侧偏角变了，后轴的拖拽先按这个角度估一估，再从那里试起
      const sin = Math.sin(x * slipPeak); d = this.solve(f, x, eps, Math.max(d + Math.abs(this.fyR) * (sin - was), 0)); was = sin;
      use = ratio(this.fyR, this.roomR); this.u = x;
      const y = this.grab("r", x * slipPeak) - use;
      if (Math.abs(y) < close || hi - lo < 1e-9) break;
      if (y > 0) hi = x; else lo = x;
      // 第一步用抓地曲线自己的斜率：斜到头的那一点离得太远，割线不准
      let next = x - y / (i ? (y - y0) / (x - x0) : (this.grab("r", x * slipPeak) - this.grab("r", (x - 1e-4) * slipPeak)) / 1e-4);
      if (!(next > lo && next < hi)) next = (lo + hi) / 2;
      x0 = x; y0 = y; x = next;
    }
    return d;
  }

  /**
   * 一根轴侧滑用掉了多少，1 就是用满。侧滑看整根轴：两个车轮侧偏角相同，按各自剩下的能力出侧向力，所以同时用满。
   * 量的时候当这根轴已经完全滑动，拖拽取最大：正好在极限处等于 1，之前随车速平稳上升。
   * 不这样量，接近极限时拖拽猛增，用量几乎停在 1 附近不动，极限就找不准
   */
  slide(a: Axle): number {
    if (a === "f") {
      if (this.slideF < 0) {
        this.close((last) => this.settle(true, DRAG_EPS, 1e-5, last));
        this.slideF = ratio(this.fyF, this.roomF);
        // 刹车时侧偏拖拽越大，刹得越轻，前轮侧偏角越小。所以把上面算出的用量换回拖拽，得到的比真正的略小
        this.dragF = this.scrub("f", this.angleF(this.slideF)) + this.scrub("r", this.u * this.c.slipPeak);
      }
      return this.slideF;
    }
    if (this.slideR < 0) { this.dragR = this.close((last) => this.solve(false, 1, DRAG_EPS, last)); this.slideR = ratio(this.fyR, this.roomR); }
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
      if (ratio((Math.min(this.need + this.dragF, 0) * this.c.body.brakeFront) / 2, this.bounds!.front) <= slide) return slide;
    } else {
      this.at(this.need + this.dragR > 0 ? this.dragR : 0, 1);
      most = Math.max(ratio(this.rl, this.axis("x2")), ratio(this.rr, this.axis("x3")));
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
      this.close((last) => this.settle(false, DRAG_EPS, 1e-5, last));
      const { front, rl, rr } = this;
      this.wheels = { f: ratio(front, Math.min(this.axis("x0"), this.axis("x1"))), r: Math.max(ratio(rl, this.axis("x2")), ratio(rr, this.axis("x3"))), push: 2 * front + rl + rr };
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
  get most(): Bounds {
    if (this.bounds) return this.bounds;
    const { body, armF, armR, arms, sin, sinFull, perShift, preload, power, coast, engineBrake } = this.c;
    const side = body.mass * this.ay, turn = body.yawInertia * this.yawAccel, brake = Math.max(-this.need, 0);
    const wantF = (armR * side + turn) / arms, wantR = (armF * side - turn) / arms;
    let fyF = Math.abs(wantF), fyR = Math.abs(wantR);
    // 束角让两个车轮互相较劲，不出侧向力时也有拖拽
    const { from: a, by } = this, hard = (i: 0 | 1 | 2 | 3) => Math.max(a[`y${i}`], this.outer(a)[i]);
    const fight = (sin.f ? 1.05 * Math.abs(sin.f) * (hard(0) + hard(1)) : 0) + (sin.r ? 1.05 * Math.abs(sin.r) * (hard(2) + hard(3)) : 0);
    // 差速器扛住的力差 hold 会让两根轴各多出 hold × 轮距 ÷ 2 ÷ 轴距 的侧向力，拖拽和油门也跟着变大
    const more = perShift * (sinFull.f + sinFull.r), open = this.need + fyF * sinFull.f + fyR * sinFull.r + fight;
    const hold = Math.max(preload + coast * Math.min(brake * (1 - body.brakeFront), engineBrake), (preload + power * open) / (1 - power * more));
    fyF += hold * perShift; fyR += hold * perShift;
    // extra 最多偏到哪里，椭圆就取那里面最小的
    const off = this.turning - a.extra, reach = hold * perShift, low = (axis: number, per: number) => Math.max(axis + off * per - reach * Math.abs(per), 0);
    const x0 = low(a.x0, by.x0), x1 = low(a.x1, by.x1), x2 = low(a.x2, by.x2), x3 = low(a.x3, by.x3);
    // 这根轴往哪边出力，侧向半轴就取哪边的；差速器一搬可能换边时，取小的
    const room = (i: 0 | 1 | 2 | 3, want: number) => {
      const y = low(a[`y${i}`], by[`y${i}`]); if (want > reach) return y;
      const out = this.outer(a)[i], z = low(out, (this.outer(this.to)[i] - out) / (this.to.extra - a.extra)); return want < -reach ? z : Math.min(y, z);
    };
    const push = Math.max(open + hold * more, 0);
    const front = (brake * body.brakeFront) / 2, rear = Math.max(brake * (1 - body.brakeFront), push) / 2, most = rear + hold / 2;
    return (this.bounds = {
      slide: { f: ratio(fyF, left(x0, room(0, wantF), front) + left(x1, room(1, wantF), front)), r: ratio(fyR, left(x2, room(2, wantR), most) + left(x3, room(3, wantR), most)) },
      wheel: { f: ratio(front, Math.min(x0, x1)), r: ratio(rear, Math.min(x2, x3)) }, push, front: Math.min(x0, x1),
    });
  }
  private get real(): Body { if (!this.body) void this.now; return this.body!; }
  get stance(): Stance { return this.real.stance; }
  get load(): Four { return this.real.stance.load; }
  get roll(): number { return this.real.stance.roll; }
  /** 车轮相对路面的倾斜 rad，顶部朝弯内倒为正 */
  get lean(): Four { return this.real.lean; }
  /** 摩擦椭圆的纵向、侧向半轴 N。侧向取这个车轮此刻真正在推的那一边 */
  get gripX(): Four { const { x0, x1, x2, x3 } = this.real; return [x0, x1, x2, x3]; }
  get gripY(): Four {
    const { side } = this.now, { y0, y1, y2, y3 } = this.real, out = this.outer(this.real), of = (i: number, y: number) => (side[i]! < 0 ? out[i]! : y);
    return [of(0, y0), of(1, y1), of(2, y2), of(3, y3)];
  }
  /** 此刻各轮真正出的力 */
  get now(): Forces {
    if (this.settled) return this.settled;
    const d = this.close((last) => this.settle(false, DRAG_EPS_NOW, 1e-7, last), true), { l0, l1, l2, l3, fyF, fyR, roomF, roomR } = this, { slipPeak } = this.c, F = this.angleF(ratio(fyF, roomF)), R = this.u * slipPeak;
    // 车轮各按自己的侧偏角出力；超出极限时，差的那些按剩下的能力分
    const share = (l: number, a: Axle, side: number) => {
      const fy = a === "f" ? fyF : fyR, room = a === "f" ? roomF : roomR, angle = a === "f" ? F : R, more = side > 0 === fy >= 0, end = this.c.end[a];
      return room > 0 ? (fy < 0 ? -1 : 1) * ((more ? this.more(a, angle) : this.less(a, angle)) + l * (more ? end.more : end.less) * (ratio(fy, room) - this.grab(a, angle))) : 0;
    };
    this.body = this.see(this.extra);
    return (this.settled = {
      fx: [this.front, this.front, this.rl, this.rr], fy: { f: fyF, r: fyR }, room: { f: roomF, r: roomR },
      side: [share(l0, "f", -1), share(l1, "f", 1), share(l2, "r", -1), share(l3, "r", 1)],
      slip: { f: fyF < 0 ? -F : F, r: fyR < 0 ? -R : R }, drag: this.air + d,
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
