import type { Part, Setting } from "../types.ts";
import { finalDrive, gearing, type GearboxSpec } from "./law.ts";

const KMH = 3.6;
/** 挂在某一挡，车速 m/s → 推力 N。转速超过上限后没有数 */
const inGear = (spec: GearboxSpec, setting: Setting<"gearbox">, ratio: number) => {
  const { engine } = setting, total = ratio * finalDrive(spec, setting);
  return (speed: number) => {
    const rpm = ((speed / spec.wheelRadius) * total * 30) / Math.PI;
    return rpm > engine.redline * (1 + 1e-9) || speed <= 0 ? NaN : (engine.power(rpm) * spec.efficiency) / speed;
  };
};

export const gearbox = (spec: GearboxSpec): Part<"gearbox"> => ({
  model: (_axle, setting) => gearing(spec, setting),
  bench(_axle, setting) {
    const { push, gearAt } = gearing(spec, setting), final = finalDrive(spec, setting), { ratios, engine } = setting;
    /** 每一挡转到最高转速时的车速 km/h */
    const tops = ratios.map((r) => (((engine.redline * Math.PI) / 30) * spec.wheelRadius * KMH) / (r * final));
    return {
      tag: { title: `最高挡到顶 ${tops.at(-1)!.toFixed(0)} km/h`, detail: `终传比 ${final.toFixed(2)}` },
      load: { label: "车速", unit: "km/h", min: 50, max: 340, step: 5, start: 150 },
      manual: (kmh) => kmh / KMH,
      hint: { manual: "两辆车开到同样的车速，看各用几挡、发动机转多快、后轮推多大的力。", follow: "按回放里此刻的车速选挡，和回放同步。" },
      note(x) { const { gear, rpm } = gearAt(x); return `${gear} 挡　${(Math.round(rpm / 50) * 50).toFixed(0)} 转/分`; },
      curves: [{ law: push }, ...ratios.map((r, i) => ({ name: `${i + 1}`, law: inGear(spec, setting, r) }))],
      chart: {
        title: "线越高推得越狠，每一挡的线断在转速上限", caption: "车速（km/h），纵轴为后轮推力（kN）",
        x: { max: 350, tick: 50, unit: "km/h", scale: KMH }, y: { name: "后轮推力", max: 25, tick: 5, unit: "kN", scale: 1e-3 },
      },
      facts: tops.map((v, i) => ({ name: `${i + 1} 挡到顶`, value: `${v.toFixed(0)} km/h` })),
    };
  },
});
