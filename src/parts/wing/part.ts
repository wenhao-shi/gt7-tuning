import type { AeroModel } from "../../engine/index.ts";
import type { Part } from "../types.ts";
import { wingModel, type WingSpec } from "./law.ts";

/** 动压系数 0.5 × 空气密度，和引擎里的相同；assembly/rigs.test.ts 核对 */
const HALF_RHO = 0.5 * 1.225, KMH = 3.6, G = 9.81;
/** 试验台上的离地高度 m：默认车高，固定不变 */
const RIDE = { f: 0.06, r: 0.09 };

const force = (area: number) => (v: number) => HALF_RHO * area * v * v;
/** 车速 v（m/s）时整车的阻力 N */
export const dragAt = (aero: AeroModel, v: number) => force(aero.areas(RIDE.f, RIDE.r).drag)(v);

/** 前轴是前唇，后轴是尾翼 */
export const wing = (spec: WingSpec): Part<"wing"> => ({
  model: (_axle, setting) => wingModel(spec, setting),
  bench(axle, setting) {
    const areas = wingModel(spec, setting).areas(RIDE.f, RIDE.r), percent = axle === "f" ? setting.front : setting.rear;
    const down = force(areas[axle]), drag = force(areas.drag);
    const kg = (n: number) => `${(n / G).toFixed(0)} kg`, end = axle === "f" ? "前" : "后";
    return {
      tag: { title: `${end}下压力 ${percent}%` },
      load: { label: "车速", unit: "km/h", min: 50, max: 300, step: 5, start: 200 },
      manual: (kmh) => kmh / KMH,
      hint: { manual: "箭头越长力越大。往下是把车压住的力，往后是拖慢车的力，两种箭头用同一把尺子。", follow: "车速取自回放里的此刻，和回放同步。" },
      curves: [{ name: `${end}轴下压力`, law: down }, { name: "整车阻力", law: drag }],
      chart: {
        title: "车速翻倍，下压力变成四倍", caption: "车速（km/h），纵轴为力（kg）",
        x: { max: 300, tick: 100, unit: "km/h", scale: KMH }, y: { name: `${end}轴下压力`, max: 1200, tick: 300, unit: "kg", scale: 1 / G },
      },
      facts: [
        { name: `100 km/h 时${end}轴下压力`, value: kg(down(100 / KMH)) },
        { name: `200 km/h 时${end}轴下压力`, value: kg(down(200 / KMH)) },
        { name: "200 km/h 时整车阻力", value: kg(drag(200 / KMH)) },
        { name: axle === "f" ? "前唇伸出多少" : "翼片翘起多少", value: "画面为示意" },
      ],
    };
  },
});
