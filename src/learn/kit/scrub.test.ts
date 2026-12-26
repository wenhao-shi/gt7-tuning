import { expect, test } from "bun:test";
import { during, hold, makeScrub, path, progress, since, until } from "./scrub.ts";

test("读到第几段：每一段的中线到了，就正好是那一段；第一段之前是 -1，最后一段之后不再变", () => {
  const mids = [500, 1500, 2700];
  expect([0, 1, 2].map((i) => progress(mids, mids[i]!, 800))).toEqual([0, 1, 2]);
  expect(progress(mids, 1000, 800)).toBeCloseTo(0.5, 9); expect(progress(mids, -5000, 800)).toBe(-1); expect(progress(mids, 100, 800)).toBeCloseTo(-0.5, 9); expect(progress(mids, 9999, 800)).toBe(2); expect(progress([500], 900, 800)).toBe(0);
});
test("读的时候图停着，走到两段中间才变，来回一样，从不倒退", () => {
  expect([0, 0.2, 0.8, 1, 1.25].map(hold)).toEqual([0, 0, 1, 1, 1]); expect(hold(0.5)).toBeCloseTo(0.5, 9); expect(hold(-0.9)).toBe(-1);
  let last = -1; for (let t = -1; t <= 3; t += 0.01) { const x = hold(t); expect(x).toBeGreaterThanOrEqual(last - 1e-9); last = x; }
});
test("path 在每一段是写好的值，during 只在那几段看得见", () => {
  expect([-1, -0.5, 0, 1, 1.5, 5].map((t) => path(t, [10, 20, 40], 0))).toEqual([0, 5, 10, 20, 30, 40]);
  expect([0, 1, 2, 3].map((t) => during(t, 1, 2))).toEqual([0, 1, 1, 0]);
});
test("换段的时候，旧的先没有，新的才出来", () => { for (let t = 0; t <= 1; t += 0.01) expect(until(t, 0) * since(t, 1)).toBe(0); expect([since(1, 1), until(0, 0), since(0, 1), until(1, 0)]).toEqual([1, 1, 0, 0]); });
test("有了新的数才通知，退订以后不再通知", () => { const s = makeScrub(), got: number[] = [], off = s.on((t) => got.push(t)); s.set(1); s.set(1); s.set(0); off(); s.set(2); expect(got).toEqual([1, 0]); expect(s.t).toBe(2); });
