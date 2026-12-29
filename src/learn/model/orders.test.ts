import { describe, expect, test } from "bun:test";
import { BOOK } from "../book.ts";
import { balance, limits } from "./car.ts";
import { at, carOf, CAUSES, engine, ladder, type CauseId } from "./gap.ts";
import { grow, partly } from "./grow.ts";
import { REF } from "./reference.ts";

/*
 * 小模型和完整计算，每一步都对一遍，平衡和极限都看。
 * 一步动多少，只看前面打开了哪几件，不看它们自己的先后，所以查完所有的组合，就查完了读者能排出的所有次序。
 */
const sets = Array.from({ length: 1 << CAUSES.length }, (_, i) => CAUSES.filter((_, k) => (i >> k) & 1)), LOADS: CauseId[] = ["links", "squash", "lean", "camber"];
/** 差得比说好的多的组合：平衡差几个百分点，极限差几个 g */
function far(radius: number, on: readonly CauseId[][], most: { balance: number; limit: number }): string[] {
  const where = at({}, REF, radius), out: string[] = [];
  for (const s of on) {
    const ends = limits(partly(BOOK.terms, where, s)), real = engine(where, s), by = balance(ends) - real.balance, n = Math.min(ends.f, ends.r) - real.limit;
    if (!(Math.abs(by) <= most.balance && Math.abs(n) <= most.limit)) out.push(`${s.join(" ")}：平衡差 ${(by * 100).toFixed(2)}，极限差 ${n.toFixed(4)}`);
  }
  return out;
}

describe("九件事随便开哪几件，小模型都和完整计算对得上", () => {
  test("一共九件，512 种组合", () => { expect(CAUSES).toHaveLength(9); expect(new Set(sets.map(String)).size).toBe(512); });
  // 实际最多差 0.12 个点、0.0004 g
  test.each([0, 1, 2, 3, 4, 5, 6, 7])("55 米的弯，全部组合，八份里的第 %d 份", (part) => expect(far(55, sets.filter((_, i) => i % 8 === part), { balance: 0.002, limit: 0.001 })).toEqual([]));
  // 别的弯：分载荷的四件一起开、一起关，另外五件随便
  const some = sets.filter((s) => new Set(LOADS.map((c) => s.includes(c))).size === 1), stuck = (s: readonly CauseId[]) => s.includes("diff") && s.includes("push") && !s.includes("slant");
  test.each([20, 130])("%d 米的弯", (radius) => { expect(some).toHaveLength(64); expect(far(radius, some.filter((s) => radius > 20 || !stuck(s)), { balance: 0.002, limit: 0.001 })).toEqual([]); });
  // 急弯里差速器锁着，后轮推着车，车头却不斜（真车没有这种情况）：后轴有两个差不多好的侧偏角，两边各挑了一个；内侧后轮也正好快空转，小模型不管空转
  test("20 米的弯，差速器锁着、车头却不斜：差得最多，也不到半个点", () => expect(far(20, some.filter(stuck), { balance: 0.005, limit: 0.0025 })).toEqual([]));
  test("按原来的次序走九步：一件一件挑出来的，和一章一章换进来的是同一个小模型", () => {
    for (const radius of [20, 55, 130]) {
      const where = at({}, REF, radius), { steps } = ladder(where);
      expect(steps.map((s) => s.id)).toEqual(["links", "squash", "lean", "camber", "push", "slant", "diff", "air", "toe"]);
      if (radius !== 55) expect(far(radius, steps.map((_, i) => CAUSES.slice(0, i + 1)), { balance: 0.002, limit: 0.001 })).toEqual([]);
      const whole = limits(grow(BOOK.terms, where)), picked = limits(partly(BOOK.terms, where, CAUSES)); expect(picked.f).toBeCloseTo(whole.f, 9); expect(picked.r).toBeCloseTo(whole.r, 9);
    }
  });
});

test("只开一半的两种情况：平衡、极限、载荷都有数；全开和全关，还是原来的整车", () => {
  const where = at();
  for (const on of [["push"], ["slant"], ["push", "diff"], ["slant", "diff", "toe"]] as CauseId[][]) for (const x of Object.values(engine(where, on))) expect(Number.isFinite(x)).toBe(true);
  // 先后不同，走到的地方一样；推车往转向过度，斜着往转向不足
  const b = (...on: CauseId[]) => engine(where, on).balance;
  expect(b("push")).toBeLessThan(b() - 0.03); expect(b("slant")).toBeGreaterThan(b() + 0.03); expect(b("push", "slant")).toBeGreaterThan(b("push")); expect(b("push", "slant")).toBeLessThan(b("slant"));
  expect(carOf(where).tyre.slip(1)).toBeGreaterThan(0);
});
