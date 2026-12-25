import type { Part, Setting } from "../types.ts";
import { powerCurve, type EngineSpec } from "./law.ts";

/** 低于这个转速不看：发动机已经带不动 */
const IDLE = 1000;
/** 从多少转起，限制器让功率比不装它时低。一直不碍事就没有 */
function chokedFrom(spec: EngineSpec, setting: Setting<"engine">): number | undefined {
  const now = powerCurve(spec, setting), free = powerCurve(spec, { ...setting, restrictor: 100 });
  for (let n = IDLE; n <= spec.redline; n += 50) if (now.power(n) < free.power(n) * 0.999) return n;
}
export const engine = (spec: EngineSpec): Part<"engine"> => ({
  model: (_axle, setting) => powerCurve(spec, setting),
  bench(_axle, setting) {
    const { power, redline } = powerCurve(spec, setting), kw = (rpm: number) => `${(power(rpm) / 1000).toFixed(0)} kW`;
    let peak = IDLE;
    for (let n = IDLE; n <= redline; n += 50) if (power(n) > power(peak) + 1e-6) peak = n;
    const full = power(peak), choked = chokedFrom(spec, setting), free = powerCurve(spec, { ...setting, restrictor: 100 });
    return {
      tag: { title: `最大 ${(full / 1000).toFixed(0)} kW`, detail: `输出 ${setting.output}%　限制器 ${setting.restrictor}%` },
      load: { label: "转速", unit: "转/分", min: IDLE, max: redline, step: 100, start: 6000 },
      manual: (rpm) => rpm,
      hint: { manual: "立着的圆板是放大的限制器，孔越小进的空气越少。箭头是扭矩，扭矩乘转速就是功率。", follow: "转速取自回放里的此刻。功率和扭矩是这个转速下油门踩到底能有的，不是车手此刻用掉的。" },
      // 转速很高时，发动机自己的功率已经往下掉，掉到限制器的上限以下，限制器就又不碍事了
      note: (rpm) => (power(rpm) < free.power(rpm) * 0.999 ? "空气过不来，功率被限住" : "空气够用"),
      curves: [{ law: power }],
      chart: {
        title: "每个转速下，油门踩到底有多少功率", caption: "转速（转/分），纵轴为功率（kW）",
        x: { max: redline, tick: 1500, unit: "转/分", scale: 1 }, y: { name: "功率", max: 400, tick: 100, unit: "kW", scale: 1e-3 },
      },
      // 低、高转速分开列：输出调整每个转速都减，限制器只减高转速
      facts: [
        { name: "最大功率", value: `${kw(peak)}（${(full / 735.5).toFixed(0)} 马力）` },
        ...[3000, 5000, 7000].map((n) => ({ name: `${n} 转时`, value: kw(n) })),
        { name: "限制器从多少转起碍事", value: choked ? `${choked} 转` : "不碍事" },
      ],
    };
  },
});
