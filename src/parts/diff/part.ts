import type { Part } from "../types.ts";
import { diffModel, type DiffSpec } from "./law.ts";

/** 两个后轮转得不一样快时，离合片把扭矩从快的一侧搬到慢的一侧，最多搬到两边相差 hold */
export const split = (input: number, hold: number) => ({ slow: (input + hold) / 2, fast: (input - hold) / 2 });
/** 左右的扭矩差到了离合片能扛住的上限，离合片就在打滑，两个后轮转得不一样快 */
export const atLimit = (force: number, hold: number) => Math.abs(force) >= hold * (1 - 1e-6);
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
        manual: "两个后轮转得不一样快时，离合片把扭矩从快的一侧搬到慢的一侧，这里画的是最多能搬多少。拖到负数是松油门，拖到 0 只剩预紧。",
        follow: "箭头是回放里此刻差速器真正分给两个后轮的扭矩。图上的线是上限；点在线下面，就是离合片还没打滑，两个后轮锁在一起转。",
      },
      note(x) { const { slow, fast } = split(x, law(x)); return `慢轮 ${Math.round(slow)}　快轮 ${Math.round(fast)}`; },
      actual: {
        name: "左右实际差",
        note(x, force) {
          const { slow: inner, fast: outer } = split(x, force);
          return `内侧轮 ${Math.round(inner)}　外侧轮 ${Math.round(outer)}${atLimit(force, law(x)) ? "，到上限了" : ""}`;
        },
      },
      curves: [{ law }],
      chart: {
        title: "线越高，左右后轮最多差得越多", caption: "输入扭矩（N·m），纵轴为左右扭矩差（N·m）", sides: ["松油门", "给油"],
        x: { min: -2000, max: 4000, tick: 1000, unit: "N·m", scale: 1 }, y: { name: "左右最多差", max: 4000, tick: 1000, unit: "N·m", scale: 1 },
      },
      facts: [
        { name: "不给油也不减速", value: nm(law(0)) },
        { name: "给油 2000 时最多差", value: nm(law(2000)) },
        { name: "松油门 1000 时最多差", value: nm(law(-1000)) },
        { name: "每多给油 100 多差", value: nm(power * 100) },
      ],
    };
  },
});
