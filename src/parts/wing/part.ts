import type { AeroModel } from "../../engine/index.ts";
import type { Part } from "../types.ts";
import { wingModel, type WingSpec } from "./law.ts";

/** 动压系数 0.5 × 空气密度，和引擎里的相同；assembly/rigs.test.ts 核对 */
const HALF_RHO = 0.5 * 1.225, KMH = 3.6, G = 9.81;
/** 不知道装在哪辆车上时用的离地高度 m：默认车高 */
const RIDE = { f: 0.06, r: 0.09 };

/** 车速 v（m/s）时整车的阻力 N。阻力不随车身高度变 */
export const dragAt = (aero: AeroModel, v: number) => HALF_RHO * aero.areas(RIDE.f, RIDE.r).drag * v * v;

/** 前轴是前唇，后轴是尾翼 */
export const wing = (spec: WingSpec): Part<"wing"> => ({
  model: (_axle, setting) => wingModel(spec, setting),
  bench(axle, setting) {
    const aero = wingModel(spec, setting), percent = axle === "f" ? setting.front : setting.rear, ride = setting.settled ?? (() => RIDE);
    // 车越快，车身被压得越低，下压力又跟着高度变，所以每个车速都用那时的高度
    const down = (v: number) => { const h = ride(v); return HALF_RHO * aero.areas(h.f, h.r)[axle] * v * v; }, drag = (v: number) => dragAt(aero, v);
    const mm = (v: number) => (ride(v)[axle] * 1000).toFixed(0);
    const kg = (n: number) => `${(n / G).toFixed(0)} kg`, end = axle === "f" ? "前" : "后";
    return {
      tag: { title: `${end}下压力 ${percent}%` },
      load: { label: "车速", unit: "km/h", min: 50, max: 300, step: 5, start: 200 },
      manual: (kmh) => kmh / KMH,
      hint: { manual: "箭头越长力越大。往下是把车压住的力，往后是拖慢车的力，两种箭头用同一把尺子。这里按直线匀速算，车身已经被压低。", follow: "和回放同步。刹车时车头压低，前面吸得更紧、后面变松，所以圆点会离开线。过颠簸时只跟车速。" },
      curves: [{ name: `${end}轴下压力`, law: down }, { name: "整车阻力", law: drag }],
      chart: {
        title: "车速翻倍，下压力变成大约四倍", caption: "车速（km/h），纵轴为力（kg）",
        x: { max: 300, tick: 100, unit: "km/h", scale: KMH }, y: { name: `${end}轴下压力`, max: 1200, tick: 300, unit: "kg", scale: 1 / G },
      },
      facts: [
        { name: `100 km/h ${end}下压力`, value: kg(down(100 / KMH)) },
        { name: `200 km/h ${end}下压力`, value: kg(down(200 / KMH)) },
        { name: "200 km/h 整车阻力", value: kg(drag(200 / KMH)) },
        { name: `200 km/h ${end}底板离地`, value: `${mm(200 / KMH)} mm（停着 ${mm(0)}）` },
      ],
    };
  },
});
