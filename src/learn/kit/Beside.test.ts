import { expect, test } from "bun:test";
import { reached, reading } from "./Beside.tsx";

/* 读到第几屏：页脚的计数、J 和 K，和图用同一条线 */
test("正在读的那一带：宽屏是整个屏幕的正中；窄屏是图下面那一截的正中；图滚走了就又是正中", () => {
  expect(reading(1000)).toBe(500); expect(reading(844, 420)).toBe(632); expect(reading(844, -300)).toBe(422); expect(reading(844, 2000)).toBe(844);
});
test("窄屏上点链接停下来，这一屏的标题在图下面，过了屏幕正中：算的就是这一屏，不是前一屏", () => {
  // 390 × 844，图占到 400，一屏的顶边停在图下面 110：比屏幕正中低，比读的那条线高
  const tops = [-2000, -700, 510, 1700], pin = 400, H = 844;
  expect(reached(tops.map((top) => ({ top, line: reading(H, pin) })))).toBe(2); expect(reached(tops.map((top) => ({ top, line: reading(H) })))).toBe(1);
  expect(reached([{ top: 900, line: 500 }])).toBe(-1);
});
