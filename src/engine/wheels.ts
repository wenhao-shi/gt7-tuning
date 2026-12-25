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
export interface Tyres {
  load: Four;
  /** 摩擦圆半径 N */
  grip: Four;
  /** 纵向力 N，驱动为正 */
  fx: Four;
  /** 每根轴要出的侧向力 N，指向弯内为正 */
  fy: Record<Axle, number>;
  /** 纵向力占用之后，每根轴还能出多少侧向力 N */
  room: Record<Axle, number>;
  ay: number;
  yawAccel: number;
  roll: number;
}

/**
 * 给一辆车，返回“某一刻四个轮胎的状态”。
 *
 * 1. 由路线和车速得到横向加速度、车身转动的加减速
 * 2. 载荷 = 车重 + 下压力 + 纵向转移 + 横向转移
 * 3. 纵向：刹车左右相同、前后按制动比例；驱动只在后轮，左右由差速器决定。合力还要抵消空气阻力
 * 4. 侧向：两根轴的合力让车拐弯，力矩差让车头转起来或停下来（左右驱动力不等也会产生力矩）
 *
 * 简化：车身始终沿着路线，不计滚动阻力，也不计轮胎侧偏造成的拖拽（侧向力 × 侧偏角的正弦）。
 * 后一项在接近极限时不小：真车弯中需要更多油门来维持车速，会让后轮比这里算的更紧张
 */
export function tyresOf(car: CarModel): (m: Moment) => Tyres {
  const { body, aero, axle, tyre } = car, { roll: k, mass, arm, cgTo } = rates(car);
  const lift = 0.5 * AIR_DENSITY * aero.downforceArea, drag = 0.5 * AIR_DENSITY * aero.dragArea;
  const rollPer = (body.mass * arm) / (k.f + k.r - body.mass * G * arm);
  /** 每 1 m/s² 横向加速度，每根轴从内侧转移到外侧多少 N */
  const moved = (a: Axle) => (k[a] * rollPer + mass[a] * axle[a].rollCenter) / body.track;
  const movedF = moved("f"), movedR = moved("r");
  const pitch = (body.mass * body.cgHeight) / body.wheelbase;

  return ({ curvature, curvatureRate, v2, ax }) => {
    const ay = v2 * curvature;
    // 转动快慢 = 车速 × 曲率，对时间求导
    const yawAccel = ax * curvature + v2 * curvatureRate;

    const w0 = mass.f * G + lift * v2 * aero.frontShare, w1 = mass.r * G + lift * v2 * (1 - aero.frontShare);
    // 前轮或后轮全部离地后，不会再转移更多
    const shift = Math.min(Math.max(pitch * ax, -w1), w0);
    const { f, r } = distributeTransfer(w0 - shift, w1 + shift, movedF * ay, movedR * ay);
    const load: Four = [f.inner, f.outer, r.inner, r.outer];
    const grip: Four = [tyre.capacity(load[0]), tyre.capacity(load[1]), tyre.capacity(load[2]), tyre.capacity(load[3])];

    const push = body.mass * ax + drag * v2;
    let fx: Four;
    if (push > 0) {
      const speed = Math.sqrt(v2);
      const [left, right] = splitDrive({
        force: push, load: [load[2], load[3]], grip: [grip[2], grip[3]], speed, yawRate: speed * curvature, track: body.track,
      });
      fx = [0, 0, left, right];
    } else {
      const front = (push * body.brakeFront) / 2, rear = (push * (1 - body.brakeFront)) / 2;
      fx = [front, front, rear, rear];
    }

    const side = body.mass * ay;
    // 让车头向弯内转，还需要轮胎的侧向力出多少力矩：左右纵向力不等已经出了一部分
    const turn = body.yawInertia * yawAccel - ((fx[1] - fx[0] + fx[3] - fx[2]) * body.track) / 2;
    const left = (i: number) => Math.sqrt(Math.max(grip[i] ** 2 - fx[i] ** 2, 0));
    return {
      load, grip, fx, ay, yawAccel, roll: rollPer * ay,
      fy: { f: (cgTo.r * side + turn) / body.wheelbase, r: (cgTo.f * side - turn) / body.wheelbase },
      room: { f: left(0) + left(1), r: left(2) + left(3) },
    };
  };
}

/**
 * 一根轴用掉了多少，1 就是用满。侧滑看整根轴：两个车轮侧偏角相同，按各自剩下的能力出侧向力，所以同时用满。
 * 抱死或空转看单个车轮：它的纵向力自己就顶到圈边
 */
const ratio = (need: number, have: number) => (need === 0 ? 0 : need / Math.max(have, 1e-9));
export const slideUse = (t: Tyres, a: Axle) => ratio(Math.abs(t.fy[a]), t.room[a]);
export function wheelspin(t: Tyres, a: Axle) {
  const i = a === "f" ? 0 : 2;
  return Math.max(ratio(Math.abs(t.fx[i]), t.grip[i]), ratio(Math.abs(t.fx[i + 1]), t.grip[i + 1]));
}
export const axleUse = (t: Tyres, a: Axle) => Math.max(slideUse(t, a), wheelspin(t, a));

/**
 * f 在 lo 处不大于 0、在 hi 处大于 0 时，找它变号的位置，返回仍不大于 0 的那一侧（所以绝不会越过极限）。
 * 割线法加区间保护（Illinois）
 */
export function lastBelow(f: (x: number) => number, lo: number, hi: number, fLo: number, fHi: number): number {
  let side = 0;
  for (let i = 0; i < 60 && hi - lo > 1e-9 * Math.abs(hi); i++) {
    let x = Number.isFinite(fHi) ? lo + ((hi - lo) * fLo) / (fLo - fHi) : (lo + hi) / 2;
    // 离两端太近就挪开一点，保证区间两头都在收缩
    const gap = 0.4e-9 * Math.abs(hi);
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

export function axleMargin(tyres: (m: Moment) => Tyres, m: Moment, now: Tyres, a: Axle): AxleMargin {
  const at = (k: number) => tyres({ ...m, v2: m.v2 * k, ax: m.ax * k });
  const over = (k: number) => axleUse(at(k), a) - 1;
  let lo = 0, fLo = -1, hi = 1, fHi = axleUse(now, a) - 1;
  // 用量大致和倍数成正比，由此猜下一个倍数，直到超过极限
  while (fHi <= 0 && hi < FACTOR_MAX) {
    lo = hi; fLo = fHi;
    hi = Math.min(FACTOR_MAX, Math.max(hi * 1.02, (hi / Math.max(fHi + 1, 1e-6)) * 1.02));
    fHi = over(hi);
  }
  const factor = fHi <= 0 ? FACTOR_MAX : lastBelow(over, lo, hi, fLo, fHi);
  const end = at(factor), i = a === "f" ? 0 : 2, use = (j: number) => Math.abs(end.fx[j]) / Math.max(end.grip[j], 1e-9);
  const reason: LimitReason = wheelspin(end, a) <= slideUse(end, a) ? "slide" : end.fx[i] < 0 ? "lock" : "spin";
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
