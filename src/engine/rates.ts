import { G, type Axle, type CarModel, type Law } from "./model.ts";

/*
 * 把零件的受力规律换算成车轮和整车的刚度，都是停着不动时的数，不含轮胎。
 * 过弯和过颠簸用整条受力曲线（stance.ts、bump.ts），这里只用来报数字、找静止位置。
 */
/** 簧下部分（车轮、轮毂、刹车）的重心离地多高 m。假设：比车轮半径 0.35 m 不会差多少，没有查到 GT3 的数 */
export const UNSPRUNG_HEIGHT = 0.35;
/** 受力规律在 x 处的斜率 */
const slope = (law: Law, x = 0) => (law(x + 1e-3) - law(x)) / 1e-3;
/** 压到多少 m，力正好是 force */
function squeeze(law: Law, force: number): number {
  const x = force / slope(law);
  // 直线的弹簧一步就对
  if (Math.abs(law(x) - force) < 1e-9 * force) return x;
  let lo = 0, hi = x;
  while (law(hi) < force && hi < 1) { lo = hi; hi *= 2; }
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (law(m) < force) lo = m; else hi = m; }
  return hi;
}

function build(car: CarModel) {
  const { body, axle } = car;
  const per = <T,>(f: (a: Axle) => T) => ({ f: f("f"), r: f("r") });
  const mass = { f: body.mass * body.frontWeight, r: body.mass * (1 - body.frontWeight) };
  const corner = per((a) => mass[a] / 2 - body.unsprung);
  /** 静止时弹簧被压缩多少 m */
  const staticCompression = per((a) => squeeze(axle[a].spring, corner[a] * G * axle[a].motionRatio));
  const spring = per((a) => slope(axle[a].spring, staticCompression[a]));
  /** 车轮处的弹簧刚度 N/m = 弹簧刚度 / 运动比² */
  const wheel = per((a) => spring[a] / axle[a].motionRatio ** 2);
  /** 两个杆端各储存 ½kx²，x 与侧倾角成正比 */
  const bar = per((a) => 2 * slope(axle[a].bar) * axle[a].barTravel ** 2);
  const roll = per((a) => 0.5 * wheel[a] * body.track ** 2 + bar[a]);
  /** 重心到侧倾轴的力臂 */
  const arm = body.cgHeight - (axle.f.rollCenter * body.frontWeight + axle.r.rollCenter * (1 - body.frontWeight));
  return {
    mass, wheel,
    /** 悬挂的侧倾刚度 N·m/rad：弹簧加防倾杆 */
    roll,
    arm,
    /** 重心到前、后轴的距离 */
    cgTo: { f: body.wheelbase * (1 - body.frontWeight), r: body.wheelbase * body.frontWeight },
    frontRollShare: roll.f / (roll.f + roll.r),
    /** 自然频率 Hz */
    rideFrequency: per((a) => Math.sqrt(wheel[a] / corner[a]) / (2 * Math.PI)),
    staticCompression,
  };
}

const cache = new WeakMap<CarModel, ReturnType<typeof build>>();
/** 同一辆车只换算一次，因此 CarModel 建好后不可再改 */
export function rates(car: CarModel) {
  let r = cache.get(car);
  if (!r) cache.set(car, (r = build(car)));
  return r;
}
