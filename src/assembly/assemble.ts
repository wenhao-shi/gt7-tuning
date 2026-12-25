import { stanceOf, type Axle, type AxleModel, type CarModel, type Law } from "../engine/index.ts";
import { GT3, type Setup } from "../library/index.ts";
import { antiRollBar, ballast, brake, coilSpring, damper, differential, engine, gearbox, tyre, wing, type Bench, type Load, type Part, type PartId, type PartTypes, type Setting } from "../parts/index.ts";
import { loaded } from "./ballast.ts";
import { cgRise, geometryOf } from "./geometry.ts";
import { MOTION_RATIO } from "./linkage.ts";

/** 按参考车尺寸做出的零件 */
export const PARTS: { [K in PartId]: Part<K> } = {
  arb: antiRollBar({ f: GT3.arb.f.value, r: GT3.arb.r.value }), spring: coilSpring(GT3.spring.value), damper: damper(GT3.damper.value),
  tyre: tyre(GT3.tyre.value), diff: differential(GT3.diff.value), wing: wing(GT3.wing.value), brake: brake(),
  gearbox: gearbox(GT3.gearbox.value), engine: engine(GT3.engine.value), ballast: ballast(GT3.ballast.value),
};

/** 试验台上压着配重的车：参考车，用的就是装车时的 loaded */
const CARRIER = { mass: GT3.body.value.mass, wheelbase: GT3.body.value.wheelbase, frontShare: (l: Load) => loaded(GT3.body.value, l).frontWeight };

/** 从一整套调校里取出每个零件的设定。唯一知道哪个滑块属于哪个零件的地方 */
const PICK: { [K in PartId]: (s: Setup, a: Axle) => Setting<K> } = {
  arb: (s, a) => s[`arb.${a}`], spring: (s, a) => s[`spring.${a}`],
  damper: (s, a) => ({ bump: s[`bump.${a}`], rebound: s[`rebound.${a}`], critical: critical(s, a) }),
  tyre: (s, a) => ({ camber: s[`camber.${a}`], toe: s[`toe.${a}`] }),
  diff: (s) => ({ initial: s["diff.initial"], accel: s["diff.accel"], brake: s["diff.brake"] }),
  wing: (s) => ({ front: s["aero.f"], rear: s["aero.r"], settled: settledRide(s) }), brake: (s) => s["brake.front"],
  gearbox: (s) => ({ top: s["gear.top"], ratios: ([1, 2, 3, 4, 5, 6] as const).map((n) => s[`gear.${n}`]), engine: model("engine", s) }),
  engine: (s) => ({ output: s["power.output"], restrictor: s["power.restrictor"] }),
  ballast: (s) => ({ mass: s["ballast.mass"], position: s["ballast.position"], car: CARRIER }),
};
/** 直线匀速开到 v m/s 时底板离地多高。装车时也会取空力的设定，所以车等到真要用时才造 */
function settledRide(s: Setup): (v: number) => Record<Axle, number> {
  let car: CarModel | undefined;
  return (v) => {
    car ??= buildCar(s);
    const { zf, zr } = stanceOf(car)(v * v, 0, 0);
    return { f: Math.max(car.axle.f.rideHeight + zf, 0), r: Math.max(car.axle.r.rideHeight + zr, 0) };
  };
}
export const settingOf = <K extends PartId>(id: K, s: Setup, axle: Axle): Setting<K> => PICK[id](s, axle);
/** 这套设定下，某个零件放上试验台是什么样 */
export const benchOf = <K extends PartId>(id: K, s: Setup, axle: Axle): Bench => PARTS[id].bench(axle, settingOf(id, s, axle));
/** 不分前后的零件，axle 随便给一个 */
const model = <K extends PartId>(id: K, s: Setup, axle: Axle = "f"): PartTypes[K]["model"] => PARTS[id].model(axle, settingOf(id, s, axle));

const bodyOf = (s: Setup) => {
  const body = loaded(GT3.body.value, model("ballast", s));
  return { ...body, cgHeight: body.cgHeight + cgRise(s, body.frontWeight), brakeFront: model("brake", s) };
};
/** 减振器处的临界阻尼 N·s/m：车身压一下，刚好不来回晃。GT7 把它当作 100% */
function critical(s: Setup, a: Axle): number {
  const { mass, frontWeight, unsprung } = bodyOf(s), own = (mass * (a === "f" ? frontWeight : 1 - frontWeight)) / 2 - unsprung;
  return 2 * MOTION_RATIO[a] * Math.sqrt((model("spring", s, a) as Law)(1) * own);
}

/** 装车：调校数值 → 零件受力规律 + 悬挂几何 → 引擎能算的车。唯一知道哪个零件接在哪里的地方 */
export function buildCar(s: Setup): CarModel {
  const axle = (a: Axle): AxleModel => ({ ...geometryOf(s, a), spring: model("spring", s, a), bar: model("arb", s, a), damper: model("damper", s, a) });
  return {
    body: bodyOf(s), aero: model("wing", s), tyre: model("tyre", s),
    drive: { ...model("gearbox", s), wheelRadius: GT3.gearbox.value.wheelRadius, engineBrake: GT3.engineBrake.value.torque, diff: model("diff", s) },
    axle: { f: axle("f"), r: axle("r") },
  };
}
