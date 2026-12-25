/* 三维画面的取景。只有数，不引入 three：线条图用同一套算法，和三维画面对得上 */
export type P3 = [number, number, number];
/** 从 from 的方向看 at，远近刚好装下 half（半宽、半高） */
export interface View { from: P3; at: P3; half: [number, number] }
/** 镜头上下张开多少度 */
export const FOV = 26;
const TAN = Math.tan((FOV * Math.PI) / 360);
/** 离 at 多远，才能在宽高比是 aspect 的画面里装下 half */
export const distance = ([w, h]: View["half"], aspect: number) => Math.max(h / TAN, w / (TAN * aspect));

const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: P3): P3 => { const n = Math.hypot(...a); return [a[0] / n, a[1] / n, a[2] / n]; };
/** 三维的点落在画面的哪里：中心是 0，上下边是 ±1，左右边是 ±aspect */
export function project({ from, at, half }: View): (p: P3) => [number, number] {
  const back = unit(from), right = unit(cross([0, 1, 0], back)), up = cross(back, right), far = distance(half, half[0] / half[1]);
  return (p) => { const d: P3 = [p[0] - at[0], p[1] - at[1], p[2] - at[2]], depth = (far - dot(d, back)) * TAN; return [dot(d, right) / depth, dot(d, up) / depth]; };
}
