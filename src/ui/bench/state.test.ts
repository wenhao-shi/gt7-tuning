import { afterAll, beforeAll, expect, test } from "bun:test";
import { sampleAt, type Phase } from "../../engine/index.ts";
import { GT3 } from "../../library/index.ts";
import { useLab } from "../lab.ts";
import { seek, shown } from "../playback.ts";
import { benchFor, readNow, useBench } from "./state.ts";

// 别的测试改过滑块，先全部恢复。matchMedia 只有浏览器才有
const media = globalThis.matchMedia;
beforeAll(() => { useLab.getState().reset(); globalThis.matchMedia = (() => ({ matches: true })) as unknown as typeof matchMedia; });
afterAll(() => { globalThis.matchMedia = media; useBench.setState({ following: false }); });
const lab = () => useLab.getState(), radius = GT3.gearbox.value.wheelRadius;
const stopAt = (corner: number, phase: Phase) => { lab().open("diff"); lab().show(corner, phase); seek(sampleAt(lab().now.run(corner), lab().now.table[corner].cells[phase].at).t); };
const torques = () => { const { wheels } = shown().b as { wheels: { fx: number }[] }; return [wheels[2].fx * radius, wheels[3].fx * radius]; };

test("差速器跟随回放：左右各多少，就是回放里两个后轮真正受到的扭矩", () => {
  useBench.setState({ following: true });
  stopAt(2, "mid");
  const [inner, outer] = torques(), now = readNow("b", "diff", "r"), bench = benchFor("b", "diff", "r"), most = bench.curves[0].law(now.x);
  expect(inner).toBeCloseTo(461.6, 0); expect(outer).toBeCloseTo(376.8, 0);
  expect(now.force).toBeCloseTo(inner - outer, 6); expect((now.x + now.force) / 2).toBeCloseTo(inner, 6); expect((now.x - now.force) / 2).toBeCloseTo(outer, 6);
  // 离合片能扛住的多得多，那只是上限
  expect(most).toBeCloseTo(577.3, 0); expect(now.force).toBeLessThan(most / 5);
  expect(bench.actual!.name).toBe("左右实际差"); expect(bench.actual!.note(now.x, now.force)).toBe("内侧轮 462　外侧轮 377");
});
test("每个弯的每一刻，左右差都不超过离合片的上限；外侧轮分得多时照实写", () => {
  useBench.setState({ following: true }); lab().open("diff");
  let outerMore = 0, slipping = 0;
  for (const corner of [0, 1, 2]) {
    lab().show(corner, "mid");
    for (const { t } of lab().now.run(corner).frames) {
      seek(t);
      const [inner, outer] = torques(), { x, force } = readNow("b", "diff", "r"), bench = benchFor("b", "diff", "r"), most = bench.curves[0].law(x), said = bench.actual!.note(x, force);
      expect(Math.abs(force)).toBeLessThanOrEqual(most * (1 + 1e-6)); expect(force).toBeCloseTo(inner - outer, 6);
      expect(said.includes("到上限了")).toBe(Math.abs(force) >= most * (1 - 1e-6));
      const [a, b] = said.match(/-?\d+/g)!.map(Number);
      if (force < -1) { outerMore++; expect(b).toBeGreaterThanOrEqual(a); }
      if (said.includes("到上限了")) slipping++;
    }
  }
  expect(outerMore).toBeGreaterThan(0); expect(slipping).toBeGreaterThan(0);
});
test("手动加载还是演示上限，并且说明是上限", () => {
  useBench.setState({ following: false }); lab().open("diff");
  const { x, force, actual } = readNow("b", "diff", "r"), bench = benchFor("b", "diff", "r");
  expect(actual).toBeFalsy(); expect(force).toBeCloseTo(bench.curves[0].law(x), 9);
  expect(bench.hint!.manual).toContain("最多"); expect(bench.chart.y.name).toBe("左右最多差");
});
