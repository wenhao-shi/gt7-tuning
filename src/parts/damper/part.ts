import type { Part } from "../types.ts";
import { damperLaw, type DamperSpec } from "./law.ts";

/** 台架一个行程（压到底或拉到头）在画面上走多久 s，以及放慢几倍。行程时间不变，所以速度越快，来回越大 */
const STROKE = 1.2;
export const SLOW = 5;
/** 走到第几个行程，以及这一程走了几成 */
const at = (t: number) => { const n = Math.floor(t / STROKE); return { down: n % 2 === 0, share: t / STROKE - n }; };
const kN = (n: number) => `${(Math.abs(n) / 1000).toFixed(2)} kN`, rate = (c: number) => `${(c / 1000).toFixed(1)} N·s/mm`;

export const damper = (spec: DamperSpec): Part<"damper"> => ({
  model: (_axle, setting) => damperLaw(spec, setting),
  bench(_axle, setting) {
    const law = damperLaw(spec, setting), slow = 0.01;
    return {
      tag: { title: `压缩 ${setting.bump}%　回弹 ${setting.rebound}%` },
      load: { label: "活塞速度", unit: "mm/s", min: 0, max: 300, step: 10, start: 150 },
      manual: (speed, t = 0) => (at(t).down ? speed : -speed) / 1000,
      place(speed, t) {
        const { down, share } = at(t), half = ((speed / 1000) * STROKE) / SLOW / 2;
        return (down ? 2 * share - 1 : 1 - 2 * share) * half;
      },
      hint: {
        manual: "机器用同样的速度把两支减振器压下去、再拉上来。一个行程里位置一直在变，力却不变；换一个速度，力才变。",
        follow: "右侧车轮的减振器，过弯时是外侧，压路肩时是被压的一侧。各按自己那辆车的活塞速度受力，和回放同步。",
      },
      curves: [{ law }],
      chart: {
        title: "动得越快，力越大", caption: "活塞速度（mm/s），纵轴为力（kN）", sides: ["回弹", "压缩"],
        x: { min: -300, max: 300, tick: 100, unit: "mm/s", scale: 1e3 }, y: { name: "阻尼力", min: -8, max: 8, tick: 4, unit: "kN", scale: 1e-3 },
      },
      wide: { x: { min: -1200, max: 1200, tick: 400, unit: "mm/s", scale: 1e3 }, y: { min: -30, max: 30, tick: 10, unit: "kN", scale: 1e-3 } },
      facts: [
        { name: "慢速压缩", value: rate(law(slow) / slow) },
        { name: "慢速回弹", value: rate(-law(-slow) / slow) },
        { name: "150 mm/s 压缩", value: kN(law(0.15)) },
        { name: "150 mm/s 回弹", value: kN(law(-0.15)) },
        { name: "多快时阀门打开", value: `${(spec.knee * 1000).toFixed(0)} mm/s` },
      ],
    };
  },
});
