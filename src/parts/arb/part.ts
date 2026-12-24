import type { Axle } from "../../engine/index.ts";
import type { Part } from "../types.ts";
import { arbRate, arbState, bladeAngle, type ArbSpec } from "./law.ts";

const nmm = (k: number) => (k / 1000).toFixed(0);

export function antiRollBar(spec: Record<Axle, ArbSpec>): Part {
  return {
    law(axle, step) {
      const k = arbRate(spec[axle], step);
      return (x) => k * x;
    },
    bench: {
      channel: "bar",
      load: { label: "两端反向位移", unit: "mm", min: -15, max: 15, step: 0.5, start: 10 },
      manual: (_axle, _step, mm) => mm / 1000,
      chart: {
        title: "线越陡，零件越硬", caption: "杆端位移（mm），纵轴为杆端受力（kN）",
        x: { max: 20, tick: 5, unit: "mm", scale: 1e3 }, y: { max: 5, tick: 1, unit: "kN", scale: 1e-3 },
      },
      tag: (axle, step) => ({ title: `D${step}　${nmm(arbRate(spec[axle], step))} N/mm` }),
      facts(axle, step) {
        const s = spec[axle], tube = arbState(s, step, 0.01).tubeShare;
        return [
          { name: "刀片角度", value: `${((bladeAngle(s, step) * 180) / Math.PI).toFixed(0)}°` },
          { name: "杆端刚度", value: `${nmm(arbRate(s, step))} N/mm` },
          { name: "变形来自扭力管", value: `${(tube * 100).toFixed(0)}%` },
          { name: "变形来自刀片", value: `${((1 - tube) * 100).toFixed(0)}%` },
        ];
      },
      steps: {
        title: "每一档的刚度（N/mm）",
        list: (axle) => Array.from({ length: spec[axle].steps }, (_, i) =>
          ({ setting: i + 1, name: `D${i + 1}`, value: arbRate(spec[axle], i + 1) / 1000 })),
      },
    },
  };
}
