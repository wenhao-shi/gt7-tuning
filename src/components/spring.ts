/*
 * 螺旋弹簧：k = G·d⁴ / (8·D³·n)。
 * 内径固定（要套在减振器上），更硬的弹簧靠更粗的钢丝。
 */
const G_STEEL = 79.3e9;
export const SPRING = {
  /** 内径 m、有效圈数、总圈数（两端各并紧一圈） */
  id: 0.06, active: 8, turns: 10,
  /** 可选范围 N/mm，取自 iRacing 福特 GT GT3 手册，取整 */
  min: { f: 160, r: 160 }, max: { f: 380, r: 280 }, step: 10,
} as const;

/** 达到刚度 k（N/m）所需的钢丝直径 m */
export function wireOf(k: number): number {
  let d = 0.015;
  for (let i = 0; i < 30; i++) d = ((8 * (SPRING.id + d) ** 3 * SPRING.active * k) / G_STEEL) ** 0.25;
  return d;
}
export const springRate = (d: number) => (G_STEEL * d ** 4) / (8 * (SPRING.id + d) ** 3 * SPRING.active);

export interface SpringState { force: number; compression: number; solid: number; shear: number }
/** 压缩 x 米时的力和剪应力；solid 是压并时的长度 */
export function springState(k: number, x: number): SpringState {
  const d = wireOf(k), D = SPRING.id + d, c = D / d;
  const wahl = (4 * c - 1) / (4 * c - 4) + 0.615 / c;
  const force = k * x;
  return { force, compression: x, solid: SPRING.turns * d, shear: (wahl * 8 * force * D) / (Math.PI * d ** 3) };
}
