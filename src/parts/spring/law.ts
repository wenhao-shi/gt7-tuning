/*
 * 螺旋弹簧：k = G·d⁴ / (8·D³·n)。
 * 内径固定（要套在减振器上），更硬的弹簧靠更粗的钢丝。
 */
/** 钢的剪切模量 Pa。assumed：工程上常用的数，没有单独的出处 */
const G_STEEL = 79.3e9;
export interface SpringSpec {
  /** 内径 m、有效圈数、总圈数（两端各并紧一圈） */
  id: number; active: number; turns: number;
}

/** 达到刚度 k（N/m）所需的钢丝直径 m */
export function wireOf(s: SpringSpec, k: number): number {
  let d = 0.015;
  for (let i = 0; i < 30; i++) d = ((8 * (s.id + d) ** 3 * s.active * k) / G_STEEL) ** 0.25;
  return d;
}
export const springRate = (s: SpringSpec, d: number) => (G_STEEL * d ** 4) / (8 * (s.id + d) ** 3 * s.active);

interface SpringState { force: number; compression: number; solid: number; shear: number }
/** 压缩 x 米时的力和剪应力；solid 是压并时的长度 */
export function springState(s: SpringSpec, k: number, x: number): SpringState {
  const d = wireOf(s, k), D = s.id + d, c = D / d;
  const wahl = (4 * c - 1) / (4 * c - 4) + 0.615 / c;
  const force = k * x;
  return { force, compression: x, solid: s.turns * d, shear: (wahl * 8 * force * D) / (Math.PI * d ** 3) };
}
