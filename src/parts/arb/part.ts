import type { Axle } from "../../engine/index.ts";
import type { Part } from "../types.ts";
import { arbRate, arbState, bladeAngle, type ArbSpec } from "./law.ts";

const nmm = (k: number) => (k / 1000).toFixed(0);

/** setting 为刀片档位 */
export const antiRollBar = (spec: Record<Axle, ArbSpec>): Part<"arb"> => ({
  model(axle, step) {
    const k = arbRate(spec[axle], step);
    return (x) => k * x;
  },
  bench(axle, step) {
    const s = spec[axle], k = arbRate(s, step), tube = arbState(s, step, 0.01).tubeShare;
    return {
      tag: { title: `D${step}　${nmm(k)} N/mm` },
      load: { label: "两端反向位移", unit: "mm", min: -15, max: 15, step: 0.5, start: 10 },
      manual: (mm) => mm / 1000,
      hint: { manual: "两根杆的两端移动同样的距离，看谁更费力。", follow: "两根杆各按自己那辆车的左右车轮高低差受力，和回放同步。" },
      curves: [{ law: (x) => k * x }],
      chart: {
        title: "线越陡，零件越硬", caption: "杆端位移（mm），纵轴为杆端受力（kN）",
        x: { max: 20, tick: 5, unit: "mm", scale: 1e3 }, y: { name: "杆端受力", max: 5, tick: 1, unit: "kN", scale: 1e-3 },
      },
      facts: [
        { name: "刀片角度", value: `${((bladeAngle(s, step) * 180) / Math.PI).toFixed(0)}°` },
        { name: "杆端刚度", value: `${nmm(k)} N/mm` },
        { name: "变形来自扭力管", value: `${(tube * 100).toFixed(0)}%` },
        { name: "变形来自刀片", value: `${((1 - tube) * 100).toFixed(0)}%` },
      ],
      steps: {
        title: "每一档的刚度（N/mm）", at: step - 1,
        list: Array.from({ length: s.steps }, (_, i) => ({ name: `D${i + 1}`, value: arbRate(s, i + 1) / 1000 })),
      },
    };
  },
});
