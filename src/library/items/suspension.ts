import { pendingText, type TuningItem } from "./types.ts";

const axles = { f: "前", r: "后" } as const;
const fr = <T,>(make: (a: "f" | "r", name: string) => T) => [make("f", axles.f), make("r", axles.r)];
const fixed = (n: number) => (v: number) => v.toFixed(n);

export const ride: TuningItem = {
  id: "ride", name: "车身高度", gt7: "车身高度 Body Height Adjustment", group: "main", glow: ["floor"],
  // 范围是假设：默认值上下各约 20–30 mm
  controls: [
    { key: "ride.f", name: "前车高", axle: "f", min: 40, max: 90, step: 1, unit: "mm", format: String },
    { key: "ride.r", name: "后车高", axle: "r", min: 60, max: 120, step: 1, unit: "mm", format: String },
  ],
  presets: [], start: { corner: "fast", phase: "mid" }, measures: ["cg", "down.f", "down.r"], text: { ...pendingText, bench: undefined },
};
export const damping: TuningItem = {
  id: "damping", name: "阻尼比", gt7: "阻尼比（压缩、回弹）Damping Ratio", group: "main", part: "damper", glow: ["damper"],
  controls: (["bump", "rebound"] as const).flatMap((k) => fr((a, n) =>
    ({ key: `${k}.${a}` as const, name: `${n}${k === "bump" ? "压缩" : "回弹"}`, axle: a, min: 10, max: 150, step: 5, unit: "%", format: String, real: `${k}.${a}` as const }))),
  presets: [], start: { bump: "kerb" }, measures: ["variation", "airborne", "settle", "jolt"], text: pendingText,
};
export const camber: TuningItem = {
  id: "camber", name: "外倾角", gt7: "负外倾角 Negative Camber Angle", group: "main", part: "tyre", glow: ["tyre", "upperArm"],
  controls: fr((a, n) => ({ key: `camber.${a}` as const, name: `${n}外倾`, axle: a, min: 0, max: 6, step: 0.1, unit: "°", format: fixed(1) })),
  presets: [], start: { corner: "medium", phase: "mid" }, measures: ["limit.slow", "limit.medium", "limit.fast"], text: pendingText,
};
export const toe: TuningItem = {
  id: "toe", name: "束角", gt7: "束角 Toe Angle", group: "main", part: "tyre", glow: ["tyre", "tieRod"],
  controls: fr((a, n) => ({ key: `toe.${a}` as const, name: `${n}束角`, axle: a, min: -0.5, max: 0.5, step: 0.01, unit: "°", format: fixed(2) })),
  presets: [], start: { corner: "slow", phase: "entry" }, measures: ["topSpeed", "limit.slow"], text: pendingText,
};
