/*
 * 引擎的输入：一辆装好的车。
 * 引擎不知道零件叫什么、调校项有几个，只认识这里的数值和受力规律。
 * 单位一律 SI：m、kg、s、N、rad。
 */
export const G = 9.81;
export const DEG = Math.PI / 180;
/** 空气密度 kg/m³：国际标准大气，海平面、15 °C */
export const AIR_DENSITY = 1.225;
export type Axle = "f" | "r";

/** 受力规律：变形 m → 力 N。必须过原点、单调不减、没有副作用 */
export type Law = (x: number) => number;

export interface Body {
  /** 含燃油和车手 kg */
  mass: number;
  wheelbase: number;
  track: number;
  /** 前轴重量占比 0–1 */
  frontWeight: number;
  cgHeight: number;
  /** 每个车轮的簧下质量 kg */
  unsprung: number;
  /** 绕侧倾轴的转动惯量 kg·m² */
  rollInertia: number;
  yawInertia: number;
  /** 整车侧倾阻尼 N·m·s/rad，前后各半。减振器成为独立零件后由它取代 */
  rollDamping: number;
  /** 制动力前轴占比 0–1 */
  brakeFront: number;
}

export interface AxleModel {
  /** 侧倾中心高 m */
  rollCenter: number;
  /** 车轮行程 / 弹簧行程 */
  motionRatio: number;
  /** 车身每侧倾 1 rad，防倾杆每端移动多少 m */
  barTravel: number;
  /** 一个车轮的弹簧 */
  spring: Law;
  /** 防倾杆的一端，两端反向移动 */
  bar: Law;
}

export interface TyreModel {
  /** 单胎最大侧向力：垂直载荷 N → N */
  capacity: Law;
  /** 侧偏角 rad → 已用抓地比例 −1..1 */
  usage: (slip: number) => number;
}

/**
 * 空气动力。系数是固定的：模型里还没有车高，所以车身下沉、点头不会改变下压力。
 * 面积乘系数的单位是 m²，力 = 0.5 × 空气密度 × 面积乘系数 × 车速²
 */
export interface AeroModel {
  /** 下压力系数 × 迎风面积 Cl·A，正数表示往下压，不可为负 */
  downforceArea: number;
  /** 阻力系数 × 迎风面积 Cd·A。目前只存着，算纵向受力时才用 */
  dragArea: number;
  /** 下压力压在前轴上的比例 0–1 */
  frontShare: number;
}

export interface CarModel {
  body: Body;
  aero: AeroModel;
  axle: Record<Axle, AxleModel>;
  tyre: TyreModel;
}
