import { pendingText, type Control, type TuningItem } from "./types.ts";

const level = { min: 5, max: 60, step: 1, unit: "级", format: String };
export const diff: TuningItem = {
  id: "diff", name: "差速器", gt7: "限滑差速器：初始扭矩、加速灵敏度、减速灵敏度", group: "main", part: "diff", glow: ["diff"],
  controls: [
    { ...level, key: "diff.initial", name: "初始扭矩", real: "diff.initial" },
    { ...level, key: "diff.accel", name: "加速灵敏度", real: "diff.accel" },
    { ...level, key: "diff.brake", name: "减速灵敏度", real: "diff.brake" },
  ],
  presets: [], start: { corner: "slow", phase: "exit" }, measures: [], text: pendingText,
};
const percent = { min: 60, max: 140, step: 5, unit: "%", format: String };
export const aero: TuningItem = {
  id: "aero", name: "空力", gt7: "下压力 Downforce", group: "main", part: "wing", glow: ["wing"],
  controls: [
    { ...percent, key: "aero.f", name: "前下压力", axle: "f", lead: "down.f" },
    { ...percent, key: "aero.r", name: "后下压力", axle: "r", lead: "down.r" },
  ],
  presets: [], start: { corner: "fast", phase: "mid" }, measures: ["limit.slow", "limit.fast", "drag", "topSpeed"], chart: "downforce", text: pendingText,
};
export const brake: TuningItem = {
  id: "brake", name: "制动平衡", gt7: "前后制动平衡 Front/Rear Balance", group: "more", part: "brake", glow: ["brake"],
  controls: [{ key: "brake.front", name: "前轴制动力", min: 50, max: 85, step: 1, unit: "%", format: String }],
  presets: [], start: { corner: "medium", phase: "entry" }, measures: [], text: pendingText,
};
const ratio = (n: 1 | 2 | 3 | 4 | 5 | 6, min: number, max: number): Control =>
  ({ key: `gear.${n}`, name: `${n} 挡`, min, max, step: 0.01, unit: "", format: (v) => v.toFixed(2) });
export const gears: TuningItem = {
  id: "gears", name: "变速箱", gt7: "最高速度（自动设定）、手动齿比", group: "more", part: "gearbox", glow: ["gearbox"],
  controls: [
    { key: "gear.top", name: "最高速度", min: 220, max: 340, step: 5, unit: "km/h", format: String },
    // 相邻两挡的范围不重叠，所以怎么拖都不会高挡反而比低挡短
    ratio(1, 2.6, 3.7), ratio(2, 2.05, 2.55), ratio(3, 1.7, 2.02), ratio(4, 1.42, 1.67), ratio(5, 1.2, 1.39), ratio(6, 0.95, 1.18),
  ],
  presets: [], start: { corner: "medium", phase: "exit" }, measures: ["topSpeed", "accel"], chart: "rpm", text: pendingText,
};
const share = { min: 70, max: 100, step: 1, unit: "%", format: String };
export const power: TuningItem = {
  id: "power", name: "动力", gt7: "输出调整 Output Adjustment、动力限制器 Power Restrictor", group: "more", part: "engine", glow: ["engine"],
  controls: [{ ...share, key: "power.output", name: "输出调整" }, { ...share, key: "power.restrictor", name: "动力限制器" }],
  presets: [], start: { corner: "slow", phase: "exit" }, measures: ["power", "topSpeed", "accel"], text: pendingText,
};
export const ballast: TuningItem = {
  id: "ballast", name: "配重", gt7: "配重 Ballast、配重位置 Ballast Positioning", group: "more", part: "ballast", glow: ["ballast"],
  controls: [
    { key: "ballast.mass", name: "配重", min: 0, max: 200, step: 5, unit: "kg", format: String },
    { key: "ballast.position", name: "位置", min: -50, max: 50, step: 5, unit: "", format: (v) => (v ? `${v < 0 ? "前" : "后"} ${Math.abs(v)}` : "正中") },
  ],
  presets: [], start: { corner: "medium", phase: "mid" }, measures: ["mass", "frontWeight"], text: pendingText,
};
