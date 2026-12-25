import type { Part } from "../types.ts";
import { finalDrive, gearing, gearThrust, rpmPerSpeed, type GearboxSpec } from "./law.ts";

const KMH = 3.6;
export const gearbox = (spec: GearboxSpec): Part<"gearbox"> => ({
  model: (_axle, setting) => gearing(spec, setting),
  bench(_axle, setting) {
    const { push, gearAt } = gearing(spec, setting), final = finalDrive(spec, setting), thrust = gearThrust(spec, setting);
    /** 每一挡转到最高转速时的车速 km/h */
    const tops = setting.ratios.map((_, k) => (setting.engine.redline / rpmPerSpeed(spec, setting, k)) * KMH);
    return {
      tag: { title: `最高挡到顶 ${tops.at(-1)!.toFixed(0)} km/h`, detail: `终传比 ${final.toFixed(2)}` },
      load: { label: "车速", unit: "km/h", min: 20, max: 340, step: 5, start: 150 },
      manual: (kmh) => kmh / KMH,
      hint: { manual: "两辆车开到同样的车速，看各用几挡、发动机转多快、后轮推多大的力。", follow: "按回放里此刻的车速选挡，和回放同步。" },
      note(x) { const { gear, rpm } = gearAt(x); if (!push(x)) return "转速到顶，再快就推不动了"; return `${gear} 挡　${(Math.round(rpm / 50) * 50).toFixed(0)} 转/分`; },
      curves: [{ law: push }, ...thrust.map((push, k) => ({ name: `${k + 1}`, /* 过了转速上限就断油，线到那里为止 */ law: (v: number) => push(v) || NaN }))],
      chart: {
        title: "线越高推得越狠，断开处是转速上限", caption: "车速（km/h），纵轴为后轮推力（kN）",
        x: { max: 350, tick: 50, unit: "km/h", scale: KMH }, y: { name: "后轮推力", max: 27, tick: 5, unit: "kN", scale: 1e-3 },
      },
      facts: tops.map((v, i) => ({ name: `${i + 1} 挡到顶`, value: `${v.toFixed(0)} km/h` })),
    };
  },
});
