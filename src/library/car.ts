import type { Axle, Body } from "../engine/index.ts";
import type { ArbSpec, BallastSpec, DamperSpec, DiffSpec, EngineSpec, GearboxSpec, SpringSpec, StopSpec, TyreSpec, WingSpec } from "../parts/index.ts";
import { sourced, type Sourced } from "./source.ts";

/** 一辆参考车的全部数据。换车就是换一份这样的表 */
export interface CarSheet {
  name: string;
  /** 显示在界面底部的说明 */
  note: string;
  /** 制动分配由调校决定，不在这里 */
  body: Sourced<Omit<Body, "brakeFront">>;
  /** 默认车高时的侧倾中心高 m */
  rollCenter: Sourced<Record<Axle, number>>;
  /** 松油门时发动机最多把两个后轮往回拖多少 N·m（合计，在车轮处） */
  engineBrake: Sourced<{ torque: number }>;
  /** 方向盘转角 ÷ 前轮转角。只用来显示方向盘 */
  steering: Sourced<{ ratio: number }>;
  arb: Record<Axle, Sourced<ArbSpec>>;
  spring: Sourced<SpringSpec>;
  damper: Sourced<DamperSpec>;
  bumpStop: Record<Axle, Sourced<StopSpec>>;
  tyre: Sourced<TyreSpec>;
  diff: Sourced<DiffSpec>;
  wing: Sourced<WingSpec>;
  engine: Sourced<EngineSpec>;
  gearbox: Sourced<GearboxSpec>;
  ballast: Sourced<BallastSpec>;
}

const arbOrigin = {
  od: "assumed", wall: "assumed", length: "assumed", mount: "assumed",
  arm: "assumed", width: "assumed", thick: "assumed", steps: "iracing-amg-gt3",
} as const;

/** 虚构的前置后驱 GT3，前后双叉臂。说明见 docs/reference-car.md */
export const GT3: CarSheet = {
  name: "前置后驱 GT3",
  note: "参考车是一辆虚构的前置后驱 GT3，含车手和燃油 1440 kg。防倾杆档位、弹簧范围来自 iRacing 的 GT3 手册，"
    + "杆件尺寸、重心、制动分配、轮胎和差速器预紧是假设值，差速器的锁止比例取自发动机在后面的保时捷 GT3 R。下压力和阻力的大小由另一辆车的仿真推断，可信度低；它随车高怎么变，主要来自模拟器手册，只有方向和量级可信。没有查到 GT3 轮胎在不同外倾角下的抓地，最合适的角度是假设值。",
  body: sourced<CarSheet["body"]["value"]>({
    mass: 1440, wheelbase: 2.63,
    // 由手册车宽 2.04 m 减去轮胎宽度估算
    track: 1.7,
    frontWeight: 0.48, cgHeight: 0.43, unsprung: 45,
    // 按实测的后驱双门车换算：惯量 ÷（质量 × 重心到前轴 × 重心到后轴）是 0.94–1.24。GT3 拆了内饰、发动机靠后，取 0.97。
    // 原来的 2000 只有 0.80，比量过的每一辆都低。改大让出弯更偏甩尾，不是为了表好看
    yawInertia: 2400,
    // 点头惯量按 0.85 × 横摆惯量估。侧倾惯量见 docs/tyre-aero-damper.md 的“代码里的假设值”
    pitchInertia: 2000, rollInertia: 480,
  }, {
    mass: "iracing-amg-gt3", wheelbase: "iracing-amg-gt3", track: "assumed",
    frontWeight: "assumed", cgHeight: "assumed", unsprung: "assumed",
    yawInertia: "inferred:nhtsa-1999", pitchInertia: "assumed", rollInertia: "assumed",
  }),
  // 每个数的来历和合理范围见 docs/tyre-aero-damper.md 的“随车高和前后倾角的变化”
  wing: sourced<WingSpec>({
    // 论文是中置的 296 GT3，只算了半辆车，没写清结果是半辆还是整辆。用最高车速反推应当乘以 2，得 3.1–3.2 和 1.14–1.20
    downforceArea: 3.2, dragArea: 1.15, measuredAt: { f: 0.065, r: 0.065 },
    // 四辆前置 GT3 的手册给出的最佳行驶车高，取平均
    best: { f: 0.037, r: 0.068 },
    // 前面：论文里前车高从 85 降到 45 mm，下压力多 17%。后面没有能用的数，假设偏开同样的比例，损失也同样多。范围 0–60
    fade: { f: 76, r: 22.5 },
    // 模拟器数据。另外三辆前置 GT3 的 iRacing 手册是 43.5%–44.7%，截图里的行驶车高平均是 46 / 67 mm
    frontShare: 0.44, shareAt: { f: 0.046, r: 0.067 },
    // 前面每降 1 mm、后面每升 1 mm，前轴占比各多 0.4、0.13 个百分点。把论文和模拟器手册拼起来推算的，只有量级可信
    shareRate: { f: -4, r: 1.3 },
    // 后面：一辆思域 TCR 的仿真，尾翼从 0° 加到 9°，后轴多 351 N，阻力多 118 N。前面没有数据，前唇贴着地，阻力应当比尾翼小，假设 0.1，范围 0–0.34
    dragCost: { f: 0.1, r: 0.336 },
  }, {
    downforceArea: "inferred:polimi-296-gt3", dragArea: "inferred:polimi-296-gt3", measuredAt: "polimi-296-gt3",
    best: "inferred:iracing-amg-gt3", fade: "inferred:polimi-296-gt3", frontShare: "iracing-mustang-gt3", shareAt: "inferred:iracing-amg-gt3",
    shareRate: "inferred:polimi-296-gt3", dragCost: "inferred:polito-civic-tcr",
  }),
  // 6.2 升发动机收油后每转的阻力约 120 N·m（没有出处），乘以一二挡的总速比（约 10 和 7.5）。
  // 真车挡位越低、转速越高拖得越重。没找到能用的实测，所以这里当作不变
  engineBrake: sourced({ torque: 1000 }, { torque: "assumed" }),
  // 手册第 4 页：500 bhp（373 kW）、625 N·m、最高 7800 转。最大扭矩在 4800 转，取自一支车队公布的同款真车。
  // 曲线的形状由这几个数推出来，见 parts/engine/law.ts 和 docs/reference-car.md
  engine: sourced<EngineSpec>({ power: 373e3, torque: 625, torqueRpm: 4800, redline: 7800 },
    { power: "iracing-amg-gt3", torque: "iracing-amg-gt3", torqueRpm: "hrt-amg-gt3", redline: "iracing-amg-gt3" }),
  gearbox: sourced<GearboxSpec>({
    // 常见的估计
    efficiency: 0.9,
    // 后胎 325/705-18，外径 705 mm，受载后略小
    wheelRadius: 0.35,
    // 和 setup.ts 里 6 挡的默认值相同
    topRatio: 1.1,
    // 只在约 27 km/h 以下有用，三个弯和直道加速都用不到
    launch: 2000,
  }, { efficiency: "assumed", wheelRadius: "inferred:pirelli-igtc-2018", topRatio: "porsche-gt3r-991", launch: "assumed" }),
  // 默认 20、36、52 级，合 200 N·m、0.45、0.65。
  // 锁止比例取自保时捷 911 GT3 R 手册的 45% / 65%：真的 GT3，但发动机在后面，手册也没写比例怎么定义，这里当作左右扭矩差 ÷ 输入扭矩。
  // 预紧是假设：保时捷 Cup 赛车新件约 100 N·m，通常的量法只量到左右扭矩差的一半，所以乘以 2。见 docs/reference-car.md
  diff: sourced<DiffSpec>({ preload: 10, lock: 0.0125 }, { preload: "assumed", lock: "inferred:porsche-gt3r-2012" }),
  ballast: sourced<BallastSpec>({ reach: 1.2 }, { reach: "assumed" }),
  steering: sourced({ ratio: 13 }, { ratio: "assumed" }),
  rollCenter: sourced({ f: 0.05, r: 0.08 }, { f: "assumed", r: "assumed" }),
  // 尺寸是为了落在合理侧倾刚度范围而假设的。两轴的 length、mount、arm 须相同，悬挂硬点按同一组尺寸布置
  arb: {
    f: sourced<ArbSpec>({ od: 0.035, wall: 0.0035, length: 1.19, mount: 0.35, arm: 0.21, width: 0.032, thick: 0.0095, steps: 6 }, arbOrigin),
    r: sourced<ArbSpec>({ od: 0.03, wall: 0.003, length: 1.19, mount: 0.35, arm: 0.21, width: 0.03, thick: 0.009, steps: 7 }, arbOrigin),
  },
  spring: sourced<SpringSpec>({ id: 0.06, active: 8, turns: 10 }, { id: "assumed", active: "assumed", turns: "assumed" }),
  // 分界速度和高低速之比见 docs/tyre-aero-damper.md 的“减振器”：40 mm/s（各资料 25–90），过了分界，斜率约为之前的一半。没有 GT3 的实测曲线
  damper: sourced<DamperSpec>({ knee: 0.04, fast: 0.5 }, { knee: "assumed", fast: "assumed" }),
  // 间隙和刚度都在减振器处量，没有查到 GT3 的数字。这样取的效果：默认设定过弯碰不到，压上 50 mm 路肩时前轮轻轻碰一下（约 450 N）；
  // 碰到以后比只有弹簧时硬一倍多。真的缓冲块越压越硬，这里当作直线
  bumpStop: { f: sourced<StopSpec>({ gap: 0.025, rate: 400e3 }, { gap: "assumed", rate: "assumed" }), r: sourced<StopSpec>({ gap: 0.035, rate: 400e3 }, { gap: "assumed", rate: "assumed" }) },
  tyre: sourced<TyreSpec>(
    { mu0: 1.5, fz0: (1440 * 9.81) / 4, sensitivity: 0.14, slipPeak: (8 * Math.PI) / 180, slipRatio: 0.1,
      // 没有 GT3 轮胎的数据。实测的三种赛用小轮胎互相矛盾：倒 4° 时一种过弯抓地多 10%，另两种不变或变差。
      // 3° 参考倍耐力允许的最大静态外倾（前 3.5°、后 3.0°）和论文“赛车轮胎的峰值在 5° 以内”，范围 1.5–5；3% 取在几种轮胎中间，范围 0–10%
      camberBest: (3 * Math.PI) / 180, camberGain: 0.03,
      // 倍耐力 GT3 轮胎 2.0 bar 时 315–360 N/mm，见 docs/tyre-aero-damper.md。阻尼没有 GT3 的数据，而且车速越高越小，先不计。
      // 按 IndyCar 论文的 2000 N·s/m 算，压路肩和粗糙路面的结果变化不超过一成半，锯齿路肩的离地时间会多一半
      verticalRate: 340e3, verticalDamping: 0 },
    { mu0: "assumed", fz0: "assumed", sensitivity: "assumed", slipPeak: "assumed", slipRatio: "assumed", camberBest: "assumed", camberGain: "assumed", verticalRate: "inferred:pirelli-igtc-2018", verticalDamping: "assumed" },
  ),
};
