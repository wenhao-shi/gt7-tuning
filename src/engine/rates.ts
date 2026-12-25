import { G, type Axle, type CarModel, type Law } from "./model.ts";

/*
 * 把零件的受力规律换算成车轮和整车的刚度。
 * 目前的求解器是线性的：只取受力规律在原点附近的斜率。
 */
const slope = (law: Law) => law(1e-3) / 1e-3;

function build(car: CarModel) {
  const { body, axle } = car;
  const per = <T,>(f: (a: Axle) => T) => ({ f: f("f"), r: f("r") });
  const mass = { f: body.mass * body.frontWeight, r: body.mass * (1 - body.frontWeight) };
  const corner = per((a) => mass[a] / 2 - body.unsprung);
  const spring = per((a) => slope(axle[a].spring));
  /** 车轮处的弹簧刚度 N/m = 弹簧刚度 / 运动比² */
  const wheel = per((a) => spring[a] / axle[a].motionRatio ** 2);
  /** 两个杆端各储存 ½kx²，x 与侧倾角成正比 */
  const bar = per((a) => 2 * slope(axle[a].bar) * axle[a].barTravel ** 2);
  const roll = per((a) => 0.5 * wheel[a] * body.track ** 2 + bar[a]);
  /** 重心到侧倾轴的力臂 */
  const arm = body.cgHeight - (axle.f.rollCenter * body.frontWeight + axle.r.rollCenter * (1 - body.frontWeight));
  return {
    mass, wheel, roll, arm,
    /** 重心到前、后轴的距离 */
    cgTo: { f: body.wheelbase * (1 - body.frontWeight), r: body.wheelbase * body.frontWeight },
    frontRollShare: roll.f / (roll.f + roll.r),
    /** 自然频率 Hz */
    rideFrequency: per((a) => Math.sqrt(wheel[a] / corner[a]) / (2 * Math.PI)),
    /** 静止时弹簧被压缩多少 m */
    staticCompression: per((a) => (corner[a] * G * axle[a].motionRatio) / spring[a]),
  };
}

const cache = new WeakMap<CarModel, ReturnType<typeof build>>();
/** 同一辆车只换算一次，因此 CarModel 建好后不可再改 */
export function rates(car: CarModel) {
  let r = cache.get(car);
  if (!r) cache.set(car, (r = build(car)));
  return r;
}
