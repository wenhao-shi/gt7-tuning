/*
 * 一套调校。键是“调校项.位置”，值用滑块的单位，换算在装车时做。
 * 只有数字，所以能写进网址，也能传给 Web Worker。默认值就是“原始”，对比永远和它比。
 */
export const DEFAULT_SETUP = {
  /** 静止时底板离地 mm。资料里下压力最大时的行驶车高约前 37、后 68（docs/tyre-aero-damper.md），再加上高速时被压下去的量。假设 */
  "ride.f": 60, "ride.r": 90,
  /** 刀片档位，D1 起 */
  "arb.f": 3, "arb.r": 4,
  /** 低速压缩、回弹，占临界阻尼的 % */
  "bump.f": 45, "bump.r": 45, "rebound.f": 90, "rebound.r": 90,
  /** N/mm */
  "spring.f": 310, "spring.r": 170,
  /** 度。camber 是 GT7 的“负外倾角”，toe 内束为正。假设 */
  "camber.f": 3, "camber.r": 2.5, "toe.f": 0, "toe.r": 0.2,
  /** 级 */
  "diff.initial": 20, "diff.accel": 36, "diff.brake": 52,
  /** 占参考车下压力的 % */
  "aero.f": 100, "aero.r": 100,
  /** 前轴占制动力的 % */
  "brake.front": 70,
  /**
   * 原装 6 挡转到最高转速时的车速 km/h（假设），和六个挡的齿比。
   * 齿比是保时捷 911 GT3 R（991）的 FIA 认证值 3.154、2.294、1.850、1.526、1.292、1.097，取整到 0.01
   */
  "gear.top": 290, "gear.1": 3.15, "gear.2": 2.29, "gear.3": 1.85, "gear.4": 1.53, "gear.5": 1.29, "gear.6": 1.1,
  /** % */
  "power.output": 100, "power.restrictor": 100,
  /** kg；−50 最前，50 最后 */
  "ballast.mass": 0, "ballast.position": 0,
};
export type SetupKey = keyof typeof DEFAULT_SETUP;
export type Setup = Readonly<Record<SetupKey, number>>;
export const SETUP_KEYS = Object.keys(DEFAULT_SETUP) as SetupKey[];
export const sameSetup = (a: Setup, b: Setup) => SETUP_KEYS.every((k) => a[k] === b[k]);
