import type { Part } from "../types.ts";
import { powerCurve, type EngineSpec } from "./law.ts";

/** 低于这个转速不看：发动机已经带不动 */
const IDLE = 1000;
export const engine = (spec: EngineSpec): Part<"engine"> => ({
  model: (_axle, setting) => powerCurve(spec, setting),
  bench(_axle, setting) {
    const { power, redline } = powerCurve(spec, setting), kw = (rpm: number) => `${(power(rpm) / 1000).toFixed(0)} kW`;
    let peak = IDLE;
    for (let n = IDLE; n <= redline; n += 50) if (power(n) > power(peak) + 1e-6) peak = n;
    const full = power(peak);
    return {
      tag: { title: `最大 ${(full / 1000).toFixed(0)} kW`, detail: `输出 ${setting.output}%　限制器 ${setting.restrictor}%` },
      load: { label: "转速", unit: "转/分", min: IDLE, max: redline, step: 100, start: 6000 },
      manual: (rpm) => rpm,
      curves: [{ law: power }],
      chart: {
        title: "每个转速下，油门踩到底有多少功率", caption: "转速（转/分），纵轴为功率（kW）",
        x: { max: 8000, tick: 2000, unit: "转/分", scale: 1 }, y: { max: 400, tick: 100, unit: "kW", scale: 1e-3 },
      },
      // 低、高转速分开列：两项设定如果作用不同，差别就在这里
      facts: [
        { name: "最大功率", value: `${kw(peak)}（${(full / 735.5).toFixed(0)} 马力）` },
        ...[3000, 5000, 7000].map((n) => ({ name: `${n} 转时`, value: kw(n) })),
      ],
    };
  },
});
