/** 由一整套设定算出来的单个数字：叫什么、单位、写几位小数。怎么算在 assembly/measure.ts */
export interface MeasureInfo { name: string; unit: string; digits: number }
const info = (name: string, unit: string, digits: number): MeasureInfo => ({ name, unit, digits });
export const MEASURES = {
  "hz.f": info("前自然频率", "Hz", 2), "hz.r": info("后自然频率", "Hz", 2),
  "bar.f": info("前防倾杆刚度", "N/mm", 0), "bar.r": info("后防倾杆刚度", "N/mm", 0),
  "bump.f": info("前压缩阻尼", "N·s/mm", 1), "bump.r": info("后压缩阻尼", "N·s/mm", 1),
  "rebound.f": info("前回弹阻尼", "N·s/mm", 1), "rebound.r": info("后回弹阻尼", "N·s/mm", 1),
  "roll": info("每 1 g 侧倾", "°", 2), "rollShare": info("前轴分担的侧倾", "%", 0),
  "cg": info("重心高", "mm", 0), "mass": info("车重", "kg", 0), "frontWeight": info("前轴重量占比", "%", 1),
  "down.f": info("前轴下压力（200 km/h）", "kg", 0), "down.r": info("后轴下压力（200 km/h）", "kg", 0), "drag": info("空气阻力（200 km/h）", "kg", 0),
  "diff.initial": info("预紧", "N·m", 0), "diff.accel": info("加油锁止", "%", 0), "diff.brake": info("松油门锁止", "%", 0),
  "power": info("最大功率", "kW", 0), "topSpeed": info("最高车速", "km/h", 0), "accel": info("100–200 km/h", "s", 2),
  // 一个挡只管一小段车速，放在 100–200 里就看不清了：1 挡看第一段，2、3 挡看第二段，4、5 挡看第三段
  "accel.50": info("50–100 km/h", "s", 2), "accel.100": info("100–150 km/h", "s", 2), "accel.150": info("150–200 km/h", "s", 2),
  "limit.slow": info("低速弯极限", "g", 2), "limit.medium": info("中速弯极限", "g", 2), "limit.fast": info("高速弯极限", "g", 2),
  "variation": info("接地力波动", "%", 0), "airborne": info("离地", "ms", 0), "settle": info("晃完", "s", 2), "jolt": info("车身冲击", "g", 2),
} satisfies Record<string, MeasureInfo>;
export type MeasureId = keyof typeof MEASURES;

/** 随回放变化的量，画成曲线。怎么读在 assembly/measure.ts */
export const CHANNELS = {
  steer: info("方向盘", "°", 0), speed: info("车速", "km/h", 0), roll: info("侧倾", "°", 2),
  gripF: info("前轮抓地", "%", 0), gripR: info("后轮抓地", "%", 0), loadOuter: info("外侧前轮载荷", "kg", 0),
  downforce: info("下压力", "kg", 0), rpm: info("发动机转速", "rpm", 0), gear: info("挡位", "", 0),
  // 压到颠簸的那一侧（右侧）
  contactF: info("前轮接地力", "kg", 0), contactR: info("后轮接地力", "kg", 0), road: info("前轮下的路面", "mm", 0),
  bodyF: info("前车高", "mm", 0), bodyR: info("后车高", "mm", 0), pistonF: info("前减振器速度", "mm/s", 0), stopF: info("前缓冲块", "kN", 1),
} satisfies Record<string, MeasureInfo>;
export type ChannelId = keyof typeof CHANNELS;
/** 两种回放默认画哪几条 */
export const CHARTS: Record<"corner" | "bump", ChannelId[]> = {
  corner: ["steer", "speed", "gripF", "gripR", "loadOuter"],
  bump: ["contactF", "contactR", "bodyF", "pistonF"],
};
