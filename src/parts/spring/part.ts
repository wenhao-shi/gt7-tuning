import type { Part } from "../types.ts";
import { springState, wireOf, type SpringSpec } from "./law.ts";

/** setting 为弹簧刚度 N/mm，前后轴用同一种弹簧 */
export function coilSpring(spec: SpringSpec): Part {
  const wire = (setting: number) => `${(wireOf(spec, setting * 1000) * 1000).toFixed(1)} mm`;
  return {
    law(_axle, setting) {
      const k = setting * 1000;
      return (x) => k * x;
    },
    bench: {
      channel: "spring",
      load: { label: "压下去的力", unit: "kN", min: 0, max: 16, step: 0.5, start: 8 },
      manual: (_axle, setting, kN) => kN / setting,
      chart: {
        title: "线越陡，零件越硬", caption: "压缩量（mm），纵轴为载荷（kN）",
        x: { max: 100, tick: 20, unit: "mm", scale: 1e3 }, y: { max: 16, tick: 4, unit: "kN", scale: 1e-3 },
      },
      tag: (_axle, setting) => ({ title: `${setting} N/mm`, detail: `钢丝 ${wire(setting)}` }),
      facts: (_axle, setting) => [
        { name: "钢丝直径", value: wire(setting) },
        { name: "弹簧刚度", value: `${setting} N/mm` },
        { name: "压 8 kN 缩短", value: `${(8000 / setting).toFixed(0)} mm` },
        { name: "此时剪应力", value: `${(springState(spec, setting * 1000, 8 / setting).shear / 1e6).toFixed(0)} MPa` },
      ],
    },
  };
}
