import type { Part } from "../types.ts";
import { diffModel, type DiffSpec } from "./law.ts";

/** 两个后轮转得不一样快时，离合片把扭矩从快的一侧搬到慢的一侧，最多搬到两边相差 hold */
export const split = (input: number, hold: number) => ({ slow: (input + hold) / 2, fast: (input - hold) / 2 });
const nm = (n: number) => `${Math.round(n)} N·m`;

export const differential = (spec: DiffSpec): Part<"diff"> => ({
  model: (_axle, setting) => diffModel(spec, setting),
  bench(_axle, setting) {
    const { preload, power, coast } = diffModel(spec, setting);
    /** 离合片最多能扛住多大的左右扭矩差，和引擎用的是同一个式子 */
    const law = (input: number) => preload + (input > 0 ? power : -coast) * input;
    return {
      tag: { title: `${setting.initial} / ${setting.accel} / ${setting.brake} 级`, detail: "初始 / 加速 / 减速" },
      load: { label: "送进差速器的扭矩", unit: "N·m", min: -2000, max: 4000, step: 100, start: 2000 },
      manual: (x) => x,
      hint: {
        manual: "两个后轮转得不一样快，离合片把扭矩从快的一侧搬到慢的一侧。拖到负数是松油门，拖到 0 只剩预紧。",
        follow: "按回放里此刻传到后轴的扭矩，看离合片这时最多能让左右差多少。",
      },
      note(x) { const { slow, fast } = split(x, law(x)); return `慢轮 ${Math.round(slow)}，快轮 ${Math.round(fast)} N·m`; },
      curves: [{ law }],
      chart: {
        title: "线越高，左右后轮最多差得越多", caption: "输入扭矩（百 N·m），纵轴为左右扭矩差（百 N·m）", sides: ["松油门", "给油"],
        x: { min: -20, max: 40, tick: 10, unit: "百 N·m", scale: 1e-2 }, y: { max: 40, tick: 10, unit: "百 N·m", scale: 1e-2 },
      },
      facts: [
        { name: "不给油也不减速", value: nm(law(0)) },
        { name: "给油 2000 N·m 时最多差", value: nm(law(2000)) },
        { name: "松油门 −1000 N·m 时最多差", value: nm(law(-1000)) },
        { name: "给油时每 100 N·m 多扛", value: nm(power * 100) },
        { name: "松油门时每 100 N·m 多扛", value: nm(coast * 100) },
      ],
    };
  },
});
