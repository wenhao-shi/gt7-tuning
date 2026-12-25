import type { BumpCase } from "../engine/index.ts";

export type BumpId = "kerb" | "teeth" | "hump" | "rough";
export interface Bump extends BumpCase { id: BumpId; name: string }

const at = (kmh: number) => kmh / 3.6;
/**
 * 过颠簸的几种情形，第一种是打开时的默认。尺寸的依据和待查的数据见 docs/grip-and-bumps.md 的“路面输入”，车速是假设。
 * 只压一侧时都压右边：零件跟随回放时读的就是右侧车轮。
 * 默认用“压上去、停在上面”：单个短颠簸上阻尼越大越不离地，玩家会学反。锯齿路肩每秒敲 35 下，阻尼怎么调，接地力波动都差不多
 */
export const BUMPS: Bump[] = [
  { id: "kerb", name: "压上路肩", road: { kind: "kerb", side: "right", start: 8, height: 0.05, ramp: 0.8 }, speed: at(100), length: 65 },
  { id: "teeth", name: "锯齿路肩", road: { kind: "teeth", side: "right", start: 8, height: 0.025, pitch: 0.8, count: 12 }, speed: at(100), length: 65 },
  { id: "hump", name: "单个颠簸", road: { kind: "hump", side: "both", start: 8, height: 0.025, length: 0.8 }, speed: at(100), length: 65 },
  { id: "rough", name: "粗糙路面", road: { kind: "rough", side: "both", start: 8, roughness: 16e-6 }, speed: at(180), length: 150 },
];
