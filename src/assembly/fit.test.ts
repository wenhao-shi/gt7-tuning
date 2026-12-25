import { describe, expect, test } from "bun:test";
import { assess, compare, cornerFit, trackFit, type CarModel, type Factor } from "../engine/index.ts";
import { DEFAULT_SETUP, ITEMS, TRACKS, type Corner, type Setup } from "../library/index.ts";
import { buildCar } from "./index.ts";

/*
 * 赛道结论的物理检查。用真实的参考车、预设和赛道，不用假车：
 * 结论错了会直接教错玩家，而假车测不出数量级的问题。
 */
const build = (b: Partial<Setup> = {}) => buildCar({ ...DEFAULT_SETUP, ...b });
const base = build();
const preset = (item: keyof typeof ITEMS, name: string) => ITEMS[item].presets.find((p) => p.name === name)!.b;
const ALL = Object.values(ITEMS).flatMap((i) => i.presets.map((p): [string, Partial<Setup>] => [`${i.name}${p.name}`, p.b]));
const FRONT: [string, Partial<Setup>] = ["只改前杆 D6", { "arb.f": 6 }];
const track = (id: string) => TRACKS.find((t) => t.id === id)!.corners;
const CORNERS = TRACKS.flatMap((t) => t.corners);

/** 和画面同一套数据：改后车重放原始车的操作，外侧车轮在哪里越过路肩外沿 */
function leaves(a: CarModel, b: CarModel, corner: Corner): "corner" | "after" | null {
  const { path, b: run } = compare(a, b, corner), edge = path.halfWidth + path.kerb - b.body.track / 2;
  const f = run.frames.find((f) => Math.abs(f.offset) > edge);
  return f ? (f.s <= path.marks.end ? "corner" : "after") : null;
}
/** 不看冲出路面的限制，只看五个分项的合计 */
const sum = (parts: Record<Factor, number>) => Object.values(parts).reduce((n, v) => n + v, 0);

test("两套设定相同，每个弯、每条赛道、每个分项都是 0", () => {
  for (const t of TRACKS) {
    const { delta, parts, corners } = trackFit(base, build(), t.corners);
    expect([delta, ...Object.values(parts)].every((v) => v === 0)).toBe(true);
    for (const c of corners) expect([c.delta, ...Object.values(c.parts)].every((v) => v === 0)).toBe(true);
  }
});

describe.each([["弹簧前硬后软", preset("spring", "前硬后软")], ["防倾杆前硬后软", preset("arb", "前硬后软")], FRONT] as [string, Partial<Setup>][])(
  "抓地下降又明显更推头：%s", (_, b) => {
    const car = build(b);
    test("前提成立", () => {
      const A = assess(base, 1.2, 0), B = assess(car, 1.2, 0);
      expect(B.limit).toBeLessThan(A.limit); expect(B.balance).toBeGreaterThan(A.balance + 0.02);
    });
    test.each(["suzuka", "nordschleife"])("在 %s 不更适合，不靠冲出路面的限制也成立", (id) => {
      const fit = trackFit(base, car, track(id));
      expect(fit.delta).toBeLessThan(0);
      expect(fit.corners.reduce((n, c) => n + sum(c.parts), 0)).toBeLessThan(0);
    });
  });

describe.each([["弹簧前软后硬", preset("spring", "前软后硬")], ["防倾杆前软后硬", preset("arb", "前软后硬")]] as [string, Partial<Setup>][])(
  "抓地下降又明显更容易甩尾：%s", (_, b) => {
    const car = build(b);
    test("所有赛道都不更适合", () => {
      for (const t of TRACKS) expect(trackFit(base, car, t.corners).delta).toBeLessThan(0);
    });
    test("高速弯比慢弯更吃亏", () => {
      const at = (radius: number) => cornerFit(base, car, { radius, angle: 90, bump: 0.1, flow: 0 }).delta;
      expect(at(130)).toBeLessThan(at(70)); expect(at(70)).toBeLessThan(at(25));
    });
  });

describe("加硬和路面", () => {
  const hard = [preset("arb", "都硬"), preset("spring", "都硬")].map(build);
  test("防倾杆都最硬，在颠簸的纽北不更适合", () => expect(trackFit(base, hard[0], track("nordschleife")).delta).toBeLessThan(0));
  test("路面越颠越吃亏", () => {
    for (const car of hard) for (const flow of [0, 1]) for (const radius of [25, 70, 130]) {
      const at = [0, 0.25, 0.5, 0.75, 1].map((bump) => cornerFit(base, car, { radius, angle: 60, bump, flow }).delta);
      for (let i = 1; i < at.length; i++) expect(at[i]).toBeLessThan(at[i - 1]);
    }
  });
  test("路面平整时，连续变向的弯比单独的弯更欢迎加硬；路面很颠时这点好处基本没了", () => {
    for (const car of hard) {
      const gain = (bump: number) => {
        const at = (flow: number) => cornerFit(base, car, { radius: 60, angle: 60, bump, flow }).delta;
        return at(1) - at(0);
      };
      expect(gain(0)).toBeGreaterThan(0); expect(gain(0.9)).toBeLessThan(gain(0) * 0.25);
    }
  });
});

describe("结论不和动态画面矛盾", () => {
  test.each([...ALL, FRONT])("%s：冲出路面的弯都不判更适合", (_, b) => {
    const car = build(b);
    for (const c of CORNERS) if (leaves(base, car, c)) expect([c.name, cornerFit(base, car, c).delta <= 0]).toEqual([c.name, true]);
  });

  /** 小范围扫描：防倾杆全部 42 种组合，加弹簧 5×4 种，再加几套两项都改的 */
  const SCAN: Partial<Setup>[] = [
    ...Array.from({ length: 42 }, (_, i) => ({ "arb.f": 1 + (i % 6), "arb.r": 1 + Math.floor(i / 6) })),
    ...[160, 210, 260, 320, 380].flatMap((f) => [160, 190, 230, 280].map((r) => ({ "spring.f": f, "spring.r": r }))),
    { "arb.f": 6, "arb.r": 7, "spring.f": 380, "spring.r": 280 }, { "arb.f": 1, "arb.r": 1, "spring.f": 160, "spring.r": 160 },
    { "arb.f": 6, "arb.r": 1, "spring.f": 160, "spring.r": 280 }, { "arb.f": 1, "arb.r": 7, "spring.f": 380, "spring.r": 160 },
  ];
  test("扫描：冲出路面不判更适合；对调后不会两边都更适合，都没冲出去时严格相反", () => {
    const bad: string[] = [];
    let off = 0, both = 0;
    for (const s of SCAN) {
      const car = build(s);
      for (const c of CORNERS) {
        const ab = cornerFit(base, car, c), ba = cornerFit(car, base, c), offB = leaves(base, car, c), offA = leaves(car, base, c);
        const at = `${JSON.stringify(s)} ${c.name} ${ab.delta} / ${ba.delta}`;
        if (offB) off++;
        if (offB && offA) both++;
        if (ab.runoff !== offB || ba.runoff !== offA) bad.push(`和画面不一致：${at}`);
        if ((offB && ab.delta > 0) || (offA && ba.delta > 0)) bad.push(`冲出却更适合：${at}`);
        if (ab.delta > 0 && ba.delta > 0) bad.push(`两边都更适合：${at}`);
        if (!offA && !offB && Math.abs(ab.delta + ba.delta) > 1e-9) bad.push(`不对称：${at}`);
      }
    }
    expect(bad).toEqual([]);
    // 扫描里两种情形都真的出现过，检查才有意义
    expect(off).toBeGreaterThan(100); expect(both).toBeGreaterThan(0);
  }, 60_000);
});
