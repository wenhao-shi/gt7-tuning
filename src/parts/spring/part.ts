import type { Part } from "../types.ts";
import { springState, wireOf, type SpringSpec } from "./law.ts";

/** setting 为弹簧刚度 N/mm，前后轴用同一种弹簧 */
export const coilSpring = (spec: SpringSpec): Part<"spring"> => ({
  model: (_axle, setting) => (x) => setting * 1000 * x,
  bench(_axle, setting) {
    const wire = `${(wireOf(spec, setting * 1000) * 1000).toFixed(1)} mm`;
    return {
      tag: { title: `${setting} N/mm`, detail: `钢丝 ${wire}` },
      load: { label: "压下去的力", unit: "kN", min: 0, max: 16, step: 0.5, start: 8 },
      manual: (kN) => kN / setting,
      hint: { manual: "两根弹簧压同样的力，看谁缩得多。", follow: "右侧车轮的弹簧，过弯时是外侧，压路肩时是被压的一侧。各按自己那辆车的压缩量受力，和回放同步。" },
      curves: [{ law: (x) => setting * 1000 * x }],
      chart: {
        title: "线越陡，零件越硬", caption: "压缩量（mm），纵轴为载荷（kN）",
        x: { max: 100, tick: 20, unit: "mm", scale: 1e3 }, y: { name: "弹簧的力", max: 16, tick: 4, unit: "kN", scale: 1e-3 },
      },
      facts: [
        { name: "钢丝直径", value: wire },
        { name: "弹簧刚度", value: `${setting} N/mm` },
        { name: "压 8 kN 缩短", value: `${(8000 / setting).toFixed(0)} mm` },
        { name: "此时剪应力", value: `${(springState(spec, setting * 1000, 8 / setting).shear / 1e6).toFixed(0)} MPa` },
      ],
    };
  },
});
