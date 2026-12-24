/**
 * 参考车：一辆虚构的前置后驱 GT3。
 * 标“手册”的来自 iRacing 的 Mercedes-AMG GT3 2020 手册，其余是量级合理的假设。
 * 出处见 docs/reference-car.md。
 */
export const G = 9.81;
export const DEG = Math.PI / 180;

export const CAR = {
  /** 手册：含燃油和车手 */
  mass: 1440,
  /** 手册 */
  wheelbase: 2.63,
  /** 由手册车宽 2.04 m 减去轮胎宽度估算 */
  track: 1.7,
  frontWeight: 0.48,
  cgHeight: 0.43,
  /** 每个车轮的簧下质量 */
  unsprung: 45,
  rollCenter: { f: 0.05, r: 0.08 },
  /** 绕侧倾轴的转动惯量 */
  rollInertia: 480,
  yawInertia: 2000,
  /** 减振器提供的侧倾阻尼 N·m·s/rad，前后各半 */
  rollDamping: 19000,
  /** 制动力前轴占比 */
  brakeFront: 0.7,
} as const;

/** 光头胎，假设值 */
export const TIRE = {
  /** 参考载荷下的峰值摩擦系数 */
  mu0: 1.5,
  /** 参考载荷 N */
  fz0: (CAR.mass * G) / 4,
  /** 负荷敏感度：载荷每增加一个参考载荷，摩擦系数下降的比例 */
  sensitivity: 0.14,
  /** 完全滑动时的侧偏角 rad（刷子模型） */
  slipPeak: 8 * DEG,
} as const;

export type Axle = "f" | "r";
/** 防倾杆为刀片档位（D1 起），弹簧单位 N/mm */
export interface Setup {
  arbF: number;
  arbR: number;
  springF: number;
  springR: number;
}
export const DEFAULT_SETUP: Setup = { arbF: 3, arbR: 4, springF: 210, springR: 190 };
export const sameSetup = (a: Setup, b: Setup) =>
  (Object.keys(a) as (keyof Setup)[]).every((k) => a[k] === b[k]);

export const axleMass = {
  f: CAR.mass * CAR.frontWeight,
  r: CAR.mass * (1 - CAR.frontWeight),
};
/** 重心到前、后轴的距离 */
export const cgTo = {
  f: CAR.wheelbase * (1 - CAR.frontWeight),
  r: CAR.wheelbase * CAR.frontWeight,
};

/** 重心到侧倾轴的力臂 */
export const rollArm =
  CAR.cgHeight -
  (CAR.rollCenter.f * CAR.frontWeight + CAR.rollCenter.r * (1 - CAR.frontWeight));
