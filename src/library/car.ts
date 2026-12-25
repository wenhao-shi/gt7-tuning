import type { AeroModel, Axle, Body, DiffModel, DriveModel } from "../engine/index.ts";
import type { ArbSpec, SpringSpec, TyreSpec } from "../parts/index.ts";
import { sourced, type Sourced } from "./source.ts";

/** 一辆参考车的全部数据。换车就是换一份这样的表 */
export interface CarSheet {
  name: string;
  /** 显示在界面底部的说明 */
  note: string;
  body: Sourced<Body>;
  aero: Sourced<AeroModel>;
  rollCenter: Sourced<Record<Axle, number>>;
  arb: Record<Axle, Sourced<ArbSpec>>;
  spring: Sourced<SpringSpec>;
  drive: Sourced<Omit<DriveModel, "diff">>;
  diff: Sourced<DiffModel>;
  tyre: Sourced<TyreSpec>;
}

const arbOrigin = {
  od: "assumed", wall: "assumed", length: "assumed", mount: "assumed",
  arm: "assumed", width: "assumed", thick: "assumed", steps: "iracing-amg-gt3",
} as const;

/** 虚构的前置后驱 GT3，前后双叉臂。说明见 docs/reference-car.md */
export const GT3: CarSheet = {
  name: "前置后驱 GT3",
  note: "参考车是一辆虚构的前置后驱 GT3，含车手和燃油 1440 kg。防倾杆档位、弹簧范围来自 iRacing 的 GT3 手册，"
    + "杆件尺寸、重心、制动分配、轮胎和差速器是假设值，差速器取自一个不是 GT3 的算例。下压力和阻力的大小由另一辆车的仿真推断，可信度低，也不随车高变化。目前没有计入车身俯仰和轮胎压缩。",
  body: sourced<Body>({
    mass: 1440, wheelbase: 2.63,
    // 由手册车宽 2.04 m 减去轮胎宽度估算
    track: 1.7,
    frontWeight: 0.48, cgHeight: 0.43, unsprung: 45,
    yawInertia: 2000, brakeFront: 0.7,
  }, {
    mass: "iracing-amg-gt3", wheelbase: "iracing-amg-gt3", track: "assumed",
    frontWeight: "assumed", cgHeight: "assumed", unsprung: "assumed",
    yawInertia: "assumed", brakeFront: "assumed",
  }),
  aero: sourced<AeroModel>({
    // 论文是中置的 296 GT3，只算了半辆车，没写清结果是半辆还是整辆。用最高车速反推应当乘以 2，得 3.1–3.2 和 1.14–1.20
    downforceArea: 3.2, dragArea: 1.15,
    // 模拟器数据。另外三辆前置 GT3 的 iRacing 手册是 43.5%–44.7%
    frontShare: 0.44,
  }, {
    downforceArea: "inferred:polimi-296-gt3", dragArea: "inferred:polimi-296-gt3", frontShare: "iracing-mustang-gt3",
  }),
  drive: sourced<CarSheet["drive"]["value"]>({
    // 手册：500 bhp、373 kW。传动效率是常见的估计
    power: 373e3, efficiency: 0.9,
    // 后胎 325/705-18，外径 705 mm，受载后略小
    wheelRadius: 0.35,
    // 6.2 升发动机收油后每转的阻力约 120 N·m，乘以二三挡的总速比约 8.5。真车随挡位和转速变，这里当作不变
    engineBrake: 1000,
  }, { power: "iracing-amg-gt3", efficiency: "assumed", wheelRadius: "inferred:pirelli-igtc-2018", engineBrake: "assumed" }),
  // 没有找到 GT3 的数值。整套取自论文里的一个赛车差速器算例（坡道 45°/30°，6 个摩擦面，预紧 300 N·m），不是 GT3，见 docs/reference-car.md
  diff: sourced<DiffModel>({ preload: 300, power: 0.42, coast: 0.73 }, { preload: "assumed", power: "assumed", coast: "assumed" }),
  rollCenter: sourced({ f: 0.05, r: 0.08 }, { f: "assumed", r: "assumed" }),
  // 尺寸是为了落在合理侧倾刚度范围而假设的。两轴的 length、mount、arm 须相同，悬挂硬点按同一组尺寸布置
  arb: {
    f: sourced<ArbSpec>({ od: 0.035, wall: 0.0035, length: 1.19, mount: 0.35, arm: 0.21, width: 0.032, thick: 0.0095, steps: 6 }, arbOrigin),
    r: sourced<ArbSpec>({ od: 0.03, wall: 0.003, length: 1.19, mount: 0.35, arm: 0.21, width: 0.03, thick: 0.009, steps: 7 }, arbOrigin),
  },
  spring: sourced<SpringSpec>({ id: 0.06, active: 8, turns: 10 }, { id: "assumed", active: "assumed", turns: "assumed" }),
  tyre: sourced<TyreSpec>(
    { mu0: 1.5, fz0: (1440 * 9.81) / 4, sensitivity: 0.14, slipPeak: (8 * Math.PI) / 180, slipRatio: 0.1 },
    { mu0: "assumed", fz0: "assumed", sensitivity: "assumed", slipPeak: "assumed", slipRatio: "assumed" },
  ),
};
