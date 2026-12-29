import { describe, expect, test } from "bun:test";
import { buildPath, drive, tyresOf } from "../../../engine/index.ts";
import { CORNERS } from "../../../library/index.ts";
import { COUPE as AGAIN } from "../again/model.ts";
import { BEST, even, follow, known, pieces, tip, TRACKS } from "./advice.ts";
import { AWAY, cornerOf, TRACK } from "./lap.ts";
import { carOf, cellsOf, change, corner as only, FAST_IN, FAST_MID, GOOD, LIGHT, lost, RECIPE, saved, SLOW_IN, worth, type Set } from "./model.ts";
import { start, type Hands, type Place } from "./start.ts";
import { looser, quick, SAY, trials } from "./trials.ts";

/** 正文说的 0.15 秒 */
const ENOUGH = 150;
const ref = carOf(), light = carOf({}, "light");
describe("先动哪一个：没见过的车", () => {
  const by = (set: Set, foot: "share" | "limit" = "share") => lost(set, "light", AWAY, foot), cells = (set: Set = {}) => cellsOf(carOf(set, "light"));
  test("和前一页的轿跑不是同一辆", () => { for (const k of ["mass", "frontWeight", "cgHeight", "track"] as const) expect(LIGHT[k]).not.toBe(AGAIN[k]); expect(LIGHT.frontWeight).toBeLessThan(0.5); expect(AGAIN.frontWeight).toBeGreaterThan(0.5); });
  test("车手的话就是九格：入弯都推，越快越推，弯中也都推；中低速弯出弯甩。高速弯弯中和参考车同一头，推得重得多", () => {
    const b = cells(); for (const i of [0, 3, 6, 1, 4, 7]) expect(b[i]!).toBeGreaterThan(10); expect(b[0]!).toBeLessThan(b[3]!); expect(b[3]!).toBeLessThan(b[6]!); expect(b[FAST_MID]!).toBeGreaterThan(cellsOf(ref)[FAST_MID]! + 10); for (const i of [2, 5]) expect(b[i]!).toBeLessThan(-4);
  });
  test("照搬参考车的配方：出弯照方向给油的车手，两辆车、两条赛道都快；尽力给油的车手，小跑车反而慢。自己找的一套，两种车手都快，每次都比照搬快", () => {
    for (const track of [TRACK, AWAY]) {
      for (const foot of ["share", "limit"] as const) { expect(lost(RECIPE, "ref", track, foot)).toBeLessThan(-30); expect(lost(GOOD, "light", track, foot)).toBeLessThan(-ENOUGH); expect(lost(GOOD, "light", track, foot)).toBeLessThan(lost(RECIPE, "light", track, foot) - 80); }
      expect(lost(RECIPE, "light", track)).toBeLessThan(-50); expect(lost(RECIPE, "light", track, "limit")).toBeGreaterThan(10);
    }
  });
  test("照搬没有治到要紧的地方：松开差速器只在低速弯省；高速弯弯中几乎没动。自己找的大半省在高速弯和中速弯", () => {
    const row = (c: number[], i: number) => c.slice(i, i + 3).reduce((a, b) => a + b, 0), loose = saved(light, carOf({ "diff.accel": 5 }, "light"), AWAY); expect(loose.all).toBeGreaterThan(20); expect(row(loose.cells, 0)).toBeGreaterThan(0.95 * loose.all);
    expect(Math.abs(cells(RECIPE)[FAST_MID]! - cells()[FAST_MID]!)).toBeLessThan(0.5); expect(Math.abs(cells(GOOD)[FAST_MID]! - cells()[FAST_MID]!)).toBeLessThan(0.5);
    const good = saved(light, carOf(GOOD, "light"), AWAY); expect((row(good.cells, 3) + row(good.cells, 6)) / good.all).toBeGreaterThan(0.75); expect(row(good.cells, 6)).toBeGreaterThan(3 * row(saved(light, carOf(RECIPE, "light"), AWAY).cells, 6));
  });
  const range = (a: number, b: number, step = 1) => Array.from({ length: (b - a) / step + 1 }, (_, i) => a + i * step);
  test.each([["brake.front", range(60, 70)], ["brake.front", range(71, 80)], ["arb.f", range(1, 6)], ["arb.r", range(1, 7)], ["diff.accel", range(5, 60, 5)]] as const)("只动一个滑块，从头到尾哪一档都过不了：%s", (key, all) => { expect(Math.min(...all.map((v) => by({ [key]: v })))).toBeGreaterThan(-ENOUGH + 15); });
  test("两三个往对的方向动就过", () => { for (const set of [GOOD, { "brake.front": 66, "arb.r": 7 }, { "arb.f": 1, "arb.r": 7 }] as Set[]) expect(by(set)).toBeLessThan(-ENOUGH); expect(by(GOOD, "limit")).toBeLessThan(by({ "arb.r": 7 }, "limit") - 20); });
  test("内侧前轮在弯中离地或者快要离地，所以后杆硬两档主要推入弯，低速弯的弯中和出弯几乎不动", () => {
    for (const { id } of CORNERS) { const { wheels } = drive(light, cornerOf(id), 1).find("s", buildPath(cornerOf(id)).read.mid); expect(wheels[0]!.load).toBeLessThan(0.05 * wheels[1]!.load); }
    const c = change("arb.r", 2, "light"); for (const i of [0, 3, 6]) expect(c[i]!).toBeLessThan(-2); for (const i of [1, 2, 5, 7, 8]) expect(Math.abs(c[i]!)).toBeLessThan(0.5); expect(Math.abs(c[4]!)).toBeLessThan(0.35 * -c[3]!);
  });
  test("制动太靠后：入弯的平衡好看得多，每个弯都快，可是直着刹车时后轴先用满，低速弯前面的直道上几乎全还了回去", () => {
    const back = tyresOf(carOf({ "brake.front": 60 }, "light"))({ curvature: 0, curvatureRate: 0, v2: 40 ** 2, ax: -15 }); expect(back.use("r")).toBeGreaterThan(back.use("f"));
    const parts = saved(light, carOf({ "brake.front": 60 }, "light"), AWAY).parts, slow = AWAY.map((_, i) => cornerOf(AWAY[(i + 1) % AWAY.length]!.corner).id === CORNERS[0]!.id);
    parts.forEach((p, i) => { expect(p.corner).toBeGreaterThan(10); if (slow[i]) expect(p.straight).toBeLessThan(-40); else expect(Math.abs(p.straight)).toBeLessThan(5); }); // 慢在低速弯前面那条直道，不在弯里
    const c = saved(light, carOf({ "brake.front": 60 }, "light"), AWAY).cells; expect(c[SLOW_IN]!).toBeLessThan(-20); for (const i of [SLOW_IN, 3, FAST_IN]) expect(cells({ "brake.front": 60 })[i]!).toBeLessThan(cells()[i]! - 5); expect(by({ "brake.front": 60 })).toBeLessThan(0); expect(by({ "brake.front": 60 })).toBeGreaterThan(-30);
  });
  test("照列加高速弯入弯：变了将近十点，和完整计算只差一点左右", () => {
    const now = (set: Set) => cells(set)[FAST_IN]!, by = (id: "brake.front" | "arb.f" | "arb.r", n: number) => change(id, n, "light")[FAST_IN]!;
    for (const [b, f, r] of [[66, 2, 6], [66, 2, 5], [68, 2, 6], [67, 3, 6], [66, 3, 7]] as const) expect(Math.abs(now({}) + (by("brake.front", 3) * (b - 70)) / 3 + by("arb.f", 1) * (f - 3) + by("arb.r", 1) * (r - 4) - now({ "brake.front": b, "arb.f": f, "arb.r": r }))).toBeLessThan(1.3);
  });
});

describe("先动哪一个：换车换赛道的那句话", () => {
  const some = (n: number, seed: number) => { let x = seed; const pick = (a: number, b: number) => { x = (x * 16807) % 2147483647; return a + Math.floor((x / 2147483647) * (b - a + 1)); }; return Array.from({ length: n }, (): Set => ({ "brake.front": pick(60, 80), "arb.f": pick(1, 6), "arb.r": pick(1, 7), "diff.accel": pick(5, 60) })); };
  const cases = (["light", "ref"] as const).flatMap((who) => (["home", "away"] as const).map((place) => [who, place] as const));
  const say = (who: Hands["who"], place: Place, set: Set) => trials.stranger.tell({ ...start, who, place, set });
  const edge: Set[] = [start.set, { ...start.set, ...RECIPE }, GOOD, { ...start.set, "brake.front": 60 }, { "brake.front": 73, "arb.f": 6, "arb.r": 4, "diff.accel": 14 }];
  test.each(cases.flatMap(([who, place]) => [...edge, ...some(12, who.length * 7 + place.length)].map((set) => [who, place, JSON.stringify(set), set] as const)))("照那句话动一步，一圈不会变慢；说先用满的轴和九格一致；说出弯更甩就真的更甩：%s，%s，%s", (who, place, _, set) => {
    const stock = cellsOf(carOf({}, who));
    const c = cellsOf(carOf(set, who)), t = tip(who, set), text = say(who, place, set), at = [JSON.stringify(set), t], [entry, mid] = [FAST_IN, FAST_MID].map((i) => (c[i]! > 0 ? "前轴" : "后轴"));
    expect(text).toContain("高速 2 最值钱"); expect(text).toContain(entry === mid ? `那里${mid}先用满` : `入弯${entry}先用满，弯中${mid}先用满`); expect(text).toContain(SAY[t]);
    expect([...at, text.includes("车尾更容易甩")]).toEqual([...at, [2, 5, 8].some((i) => c[i]! < -0.5 && c[i]! < stock[i]! - 1)]); expect(looser({ who, set })).toBe(text.includes("车尾更容易甩"));
    if (t !== "none") { expect([...at, JSON.stringify(follow(set, t)) !== JSON.stringify(set)]).toEqual([...at, true]); expect([...at, lost(follow(set, t), who, TRACKS[place]) - lost(set, who, TRACKS[place]) <= 0.5]).toEqual([...at, true]); }
    expect([...at, text.includes("头一步快慢差不多")]).toEqual([...at, even(who, set)]);
  });
  const took = (who: Hands["who"], place: Place, b: number, d: number) => { const set: Set = { "brake.front": b, "arb.f": 1, "arb.r": 7, "diff.accel": d }; expect(tip(who, set)).toBe("d-"); return { ms: lost(follow(set, "d-"), who, TRACKS[place]) - lost(set, who, TRACKS[place]), said: say(who, place, set).includes("头一步快慢差不多") }; };
  test.each((["home", "away"] as const).flatMap((place) => [65, 66, 68].flatMap((b) => [55, 56, 57, 58, 59, 60].map((d) => [place, b, d] as const))))("小跑车的差速器，55 以上减一步是平手，差不到 6 毫秒，也说成平手；再减一步就真的省：%s，制动 %i%，%i", (place, b, d) => {
    const one = took("light", place, b, d); expect([one.said, Math.abs(one.ms) < 6]).toEqual([true, true]); expect(took("light", place, b, d - 10).ms).toBeLessThan(-5);
  });
  test.each([["light", "home"], ["light", "away"], ["ref", "home"], ["ref", "away"]] as const)("差速器别的地方不是平手，减一步都省：%s，%s", (who, place) => {
    for (const d of who === "light" ? [54, 50, 40, 20, 6] : [60, 55, 40, 26]) { const one = took(who, place, 66, d); expect([d, one.said, one.ms < 0]).toEqual([d, false, true]); }
  });
  test("从原始设定一路照着动，走得完，而且比原来快得多", () => {
    for (const [who, place] of cases) { let set: Set = start.set, n = 0; for (let t = tip(who, set); t !== "none" && n < 40; t = tip(who, set), n++) set = follow(set, t); expect(n).toBeLessThan(40); expect(lost(set, who, TRACKS[place])).toBeLessThan(who === "light" ? lost(GOOD, who, TRACKS[place]) : -250); }
  });
  test("说把制动力往前挪，就说清为什么：直着刹车时，每一种车速都是后轴先用满", () => {
    for (const who of ["light", "ref"] as const) for (let b = 60; b <= 80; b++) {
      const set = { ...start.set, "brake.front": b }, text = say(who, "away", set), told = text.includes("直着刹车时"); expect([who, b, told]).toEqual([who, b, text.includes("往前挪")]); if (!told) continue;
      const tyres = tyresOf(carOf(set, who)); for (const v of [12, 25, 40, 55, 70]) { let lo = 3, hi = 40; for (let i = 0; i < 20; i++) { const d = (lo + hi) / 2, now = tyres({ curvature: 0, curvatureRate: 0, v2: v * v, ax: -d }); if (Math.max(now.use("f"), now.use("r")) < 1) lo = d; else hi = d; } const now = tyres({ curvature: 0, curvatureRate: 0, v2: v * v, ax: -lo }); expect([who, b, v, now.use("r") > now.use("f")]).toEqual([who, b, v, true]); }
    }
    expect(trials.stranger.tell({ ...start, ...trials.stranger.presets.find((p) => p.name === "制动太靠后")!.set })).toMatch(/前轴先用满；可是直着刹车时，后轴先用满，先把前轴制动力往前挪/);
  });
  test.each(cases)("高速 2 最值钱：%s，%s", (who, place) => { for (const set of [start.set, ...some(3, 11)]) { const car = carOf(set, who), sum = TRACKS[place].map((_, i) => only(i, car, TRACKS[place]).all); expect(sum.indexOf(Math.max(...sum))).toBe(BEST[place]); } });
  test("没有跑过就不写圈速；跑完写的就是这一套的，换一样东西就又没有了", () => {
    const h = { who: "light" as const, place: "away" as const, set: { "brake.front": 71, "arb.f": 2, "arb.r": 5, "diff.accel": 33 } as Set };
    expect(known(h)).toBeUndefined(); expect(say(h.who, h.place, h.set)).not.toContain("一圈比原来");
    let done = ""; for (const piece of pieces(h, (k) => { done = k; })) { expect(known(h)).toBeUndefined(); piece(); } expect(done).not.toBe("");
    expect(known(h)!).toBeCloseTo(lost(h.set, "light", AWAY), 6); expect(say(h.who, h.place, h.set)).toContain(quick(known(h)!));
    for (const other of [{ ...h, who: "ref" as const }, { ...h, place: "home" as const }, { ...h, set: { ...h.set, "arb.r": 6 } }]) { expect(known(other)).toBeUndefined(); expect(say(other.who, other.place, other.set)).not.toContain("一圈比原来"); }
    expect(known({ ...h, set: start.set })).toBe(0);
  });
  test("一圈快慢的说法", () => { expect(quick(-172)).toBe("一圈比原来快约 0.17 秒"); expect(quick(80)).toBe("一圈比原来慢约 0.08 秒"); expect(quick(3)).toBe("一圈和原来几乎一样快"); });
});
