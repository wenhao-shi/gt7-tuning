import { GT3 } from "../../../library/index.ts";
import { wireOf } from "../../../parts/index.ts";
import type { P3, View } from "../../three/camera.ts";
import type { Stroke } from "../../three/strokes.ts";
import { FORCE } from "./coil.ts";
import { hertzOf, STOCK } from "./model.ts";

/** 试验台的画面：压缩量画大几倍；放慢几倍，一段放几秒；晃多大（占原始弹簧静止压缩量的几成，两根一样大） */
export const TIMES = 3, SLOW = 4, LAST = 1, SWING = 0.45;
export const BENCH_VIEW: View = { from: [0.3, 0.35, 1.45], at: [0, 0.215, 0], half: [0.38, 0.295] };
/** 弹簧 N/mm 停在哪：压缩了多少 m */
export const rest = (rate: number) => FORCE / (rate * 1000);
/** 从压下去的地方放开，t 秒时压缩了多少 m。没有减振器 */
export const press = (rate: number, t: number) => rest(rate) + SWING * rest(STOCK.f) * Math.cos(2 * Math.PI * hertzOf("f", { "spring.f": rate }) * t);

const FREE = 0.34, SEAT = 0.032;
/** 停着时弹簧上端在画面里多高 m */
export const plate = (rate: number) => SEAT + FREE - rest(rate) * TIMES;
/** 试验台的线条版：左边原始的弹簧，右边现在的 */
export function benchStrokes(rate: number): Stroke[] {
  return [STOCK.f, rate].flatMap((k, side): Stroke[] => {
    const s = GT3.spring.value, d = wireOf(s, k * 1000), R = (s.id + d) / 2, x0 = side ? 0.2 : -0.2, tall = FREE - rest(k) * TIMES, N = s.turns * 16;
    const flat = (y: number): P3[] => [[x0 - 0.05, y, 0], [x0 + 0.05, y, 0]];
    return [{ at: flat(SEAT) }, { at: flat(SEAT + tall + 0.01), size: 0.02 }, { at: Array.from({ length: N + 1 }, (_, i): P3 => { const a = (i / 16) * 2 * Math.PI; return [x0 + R * Math.cos(a), SEAT + (tall * i) / N, R * Math.sin(a)]; }), as: side ? "part" : "was", size: d * 0.7 }];
  });
}
