import { describe, expect, test } from "bun:test";
import { assess, balanceTable, bump, stanceOf } from "../../../engine/index.ts";
import { solveCorner } from "../../../assembly/index.ts";
import { newFrames, solveFrames, springLength } from "../../../assembly/view.ts";
import { BUMPS, CORNERS as TRACK, DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { REF } from "../../model/reference.ts";
import { checkChapter, drawAt, mixed } from "../../testing.tsx";
import { project } from "../../three/camera.ts";
import { downAreas } from "../air/index.ts";
import { shareOf, splitOf } from "../links/index.ts";
import { hertzOf, RATIO } from "../spring/index.ts";
import { airless, AT, atLimit, BEST, better, BOTH, carAt, carried, change, CORNERS, dive, FAST, FOUND, full, gain, GOAL, handed, LOW, pressed, shareAtHeight, KEPT, lab, loss, moved, NOSE, parkFor, part, RANGE, rated, running, setupOf, shareMoved, SLOW, STEP, STOCK, TAIL, TIMES, tip, withRate, WITHIN, type Ride } from "./model.ts";
import { swap, WAYS } from "./swap.ts";
import { Arms, Low, Rake, Tip, Turn, Use, Weight } from "./figures.tsx";
import { faster, floorAt, HELD, LITTLE, NEAR, STILL, trials } from "./trials.ts";
import { ACTS, DROP, strokes, viewOf } from "./view3d.ts";

checkChapter("height", { said: {
    lowSlow: "+0.7%", lowMid: "+0.4%", lowFast: "−0.5%", i: "1.375", turn: "11 mm", hzF: "3.7 Hz", dh: "3.5%", xiF: "0.10", xiR: "0.06",
    gainF: "+0.6%", gainR: "+0.4%", massSlow: "+0.5%", massMid: "+0.5%", massFast: "+0.6%", hc: "20 mm", lam0: "0.558", lamBoth: "0.562", lamNose: "0.552",
    lamTail: "0.568", armsNose: "−0.5", armsTail: "+0.8", armsSlow: "−0.1%", armsMid: "+0.1%", armsFast: "+0.1%", softF: "4.5 mm", softR: "7.0 mm", rake0: "30 mm",
    rake100: "27 mm", rake200: "17 mm", rake250: "11 mm", f0: "60 mm", f100: "57 mm", f200: "48 mm", f250: "40 mm", r0: "90 mm", r100: "84 mm",
    r200: "65 mm", r250: "51 mm", bestF: "37 mm", bestR: "68 mm", Zf: "2734 N", falls: "12 mm", found: "51 mm", kwf: "164 N/mm", kt: "340 N/mm",
    off10: "0.8%", ten: "4", fastV: "163 km/h", allZ: "4177 N", dEta: "4.0", tipFast: "−3.7", realFast: "−3.7", tipMid: "−1.6", realMid: "−1.5",
    tipOff: "1.1", amountSlow: "+0.1%", amountMid: "+0.3%", amountFast: "+0.3%", splitSlow: "+0.6%", splitMid: "−0.5%", splitFast: "−1.4%", foundFast: "−1.0%", both0: "+1.0%",
    both1: "−0.5%", bothMore: "−1.4%", tail0: "+0.6%", tail1: "+1.2%", tailMore: "+1.5%", eStill: "+3.5%", goal: "0.2%", keptR: "62 mm", keptFast: "+0.6%",
    keptMid: "+1.2%", keptSlow: "+0.4%", stopFast: "0.7%", noseSlow: "+1.6%", noseMid: "−0.5%", noseFast: "−1.8%", tailSlow: "0.0%", tailMid: "+0.8%", tailFast: "+1.2%",
    e0: "−4.3%", m0: "−6.8%", x0: "−15.7%", eBoth: "−5.0%", mBoth: "−9.7%", xBoth: "−20.7%", eNose: "−8.4%", mNose: "−12.2%", xNose: "−22.2%",
    xKept: "−19.9%", eTail: "−0.2%", mTail: "−4.2%", xTail: "−14.3%", diveV: "249 km/h", dive: "14 mm", diveLow: "6 mm", hit: "1462 N", edge: "16 mm", kerb: "2.9 g",
    kerbLow: "3.4 g", level: "0.7", keptMoved: "0.5", noseMoved: "4.5", sinkR: "17 mm", sinkKept: "13 mm", sunk: "0.2°",
  }, given: ["GT7", "20 m", "55 m", "130 m", "15 mm", "200 km/h", "100 km/h", "250 km/h", "1 米", "1000 N", "10 mm", "1°", "前 40 到 90", "后 60 到 120", "1 毫米", "3 毫米", "30 mm", "0.2% 以上", "每 2 mm", "从 0 到 1", "是 0"], done: { height: { park: FOUND, speed: AT, ride: KEPT } } });

const steps = (a: readonly [number, number], by: number) => Array.from({ length: Math.floor((a[1] - a[0]) / by) + 1 }, (_, i) => a[0] + by * i);
/** 滑块的全部范围，每 5 毫米一格 */
const ALL: Ride[] = steps(RANGE.f, 5).flatMap((f) => steps(RANGE.r, 5).map((r) => ({ f, r }))), MID = 55;

describe("车身高度：滑块动了什么", () => {
  test("滑块只动这五样，合起来就是整车；弹簧、杆和车重都不变", () => {
    for (const h of [BOTH, NOSE, TAIL, KEPT, moved(20)]) for (const R of CORNERS) { const a = part(h, WAYS, R), b = change(h, R); expect(a.limit).toBeCloseTo(b.limit, 9); expect(a.balance).toBeCloseTo(b.balance, 9); }
    const a = carAt(STOCK), b = carAt(BOTH); for (const x of ["f", "r"] as const) expect(assess(b, 1, MID).rideFrequency[x]).toBeCloseTo(assess(a, 1, MID).rideFrequency[x], 9); expect(b.body.mass).toBe(a.body.mass);
    expect(assess(swap(a, b, []), 1, MID).limit).toBeCloseTo(full(STOCK, MID).limit, 9);
  });
  test("装配里，车身每降 x，减振器大约短 x / i：座圈拧这么多，弹簧就还是原来的长度", () => {
    const long = (down: number) => springLength("f", solveFrames("f", 0, 0, newFrames(), -down)); for (const d of [0.005, 0.015]) expect((long(0) - long(d)) * RATIO.f / d).toBeCloseTo(1, 1);
    expect(hertzOf("f")).toBeCloseTo(assess(carAt(BOTH), 1, MID).rideFrequency.f, 1);
  });
  test("每一步的零件都在画面里；降的是真实比例", () => {
    expect(DROP.low * 1000).toBe(STEP); expect(solveCorner(0, -DROP.low).ball[1]).toBeCloseTo(solveCorner(0, 0).ball[1], 1);
    for (const { id } of ACTS) { const view = viewOf(id), see = project(view), wide = view.half[0] / view.half[1]; for (const { at } of strokes(id).filter((s) => s.as)) for (const p of at) { const [x, y] = see(p); if (id !== "stop") { expect(Math.abs(y)).toBeLessThan(1); expect(Math.abs(x)).toBeLessThan(wide); } } }
  });
});

describe("车身高度：重心和摆臂", () => {
  test("全部高度、三个弯：重心低就快，式子算的和完整计算差不到千分之二", () => {
    for (const d of [-20, -15, -10, 10, 20, 30]) for (const R of [MID, FAST]) {
      const h = moved(d), real = part(h, ["mass"], R).limit; expect(Math.sign(real)).toBe(-Math.sign(d));
      const n = full(STOCK, R).limit, all = (["f", "r"] as const).map((a) => gain(loss(n * splitOf().moved[a], REF.mass * 9.81 * (a === "f" ? REF.frontWeight : 1 - REF.frontWeight), n), d / 1000));
      expect(real).toBeGreaterThan(Math.min(...all) - 0.002); expect(real).toBeLessThan(Math.max(...all) + 0.002);
    }
  });
  test("两头一起降，车歪的角度几乎不变；哪头降哪头少分", () => {
    const lam = (h: Ride) => shareOf(setupOf(h), { ...REF, cgHeight: carAt(h).body.cgHeight });
    expect(Math.abs(assess(carAt(BOTH), 1, MID).roll / assess(carAt(STOCK), 1, MID).roll - 1)).toBeLessThan(0.02);
    for (const d of [5, 10, 15, 20]) { expect(lam(moved(-d, 0))).toBeLessThan(lam(STOCK)); expect(lam(moved(0, -d))).toBeGreaterThan(lam(STOCK)); for (const R of [MID, FAST]) { expect(part(moved(-d, 0), ["arms"], R).balance).toBeLessThan(0); expect(part(moved(0, -d), ["arms"], R).balance).toBeGreaterThan(0); } }
    for (const R of CORNERS) expect(Math.abs(part(BOTH, ["arms"], R).limit)).toBeLessThan(0.0015);
  });
});

describe("车身高度：空气", () => {
  test("沉下去以后的高度和引擎一样；例外只在车尾很低、又很快的时候，那里压上了缓冲块", () => {
    for (const h of ALL) for (const v of [50, 100, 150, 200]) { if (h.r < 70) continue; const s = stanceOf(carAt(h))((v / 3.6) ** 2, 0, 0), { H } = running(h, v); expect(H.f).toBeCloseTo(h.f + s.zf * 1000, 4); expect(H.r).toBeCloseTo(h.r + s.zr * 1000, 4); }
    const rake = [0, 100, 150, 200, 250].map((v) => { const { H } = running(STOCK, v); return H.r - H.f; }); rake.slice(1).forEach((x, i) => expect(x).toBeLessThan(rake[i]!));
    expect(rake[3]! / rake[0]!).toBeGreaterThan(0.4); expect(rake[3]! / rake[0]!).toBeLessThan(0.65); expect(running({ f: parkFor(), r: STOCK.r }, AT).H.f).toBeCloseTo(BEST.f, 6);
  });
  test("分配的斜率就是下压力那一章的那一条", () => {
    const share = (f: number, r: number) => { const a = downAreas(f / 1000, r / 1000); return a.f / (a.f + a.r); }; for (const h of ALL) expect(share(h.f, h.r) - share(STOCK.f, STOCK.r)).toBeCloseTo(shareMoved(h.f - STOCK.f, h.r - STOCK.r), 6);
    expect(TIMES).toBeGreaterThan(2.9); expect(TIMES).toBeLessThan(3.2);
  });
  test("分配让平衡动多少：全部范围，式子和完整计算最多差 WITHIN，方向不错", () => {
    let worst = 0; for (const h of ALL) for (const R of CORNERS) { const mine = tip(shareMoved(h.f - STOCK.f, h.r - STOCK.r), R), real = part(h, ["split"], R).balance; worst = Math.max(worst, Math.abs(mine - real)); if (Math.abs(mine) > 0.003) expect(Math.sign(real)).toBe(Math.sign(mine)); }
    expect(worst).toBeLessThan(WITHIN); expect(worst).toBeGreaterThan(WITHIN * 0.8); expect(atLimit(FAST).Z.f).toBeGreaterThan(atLimit(MID).Z.f);
  });
  test("只降前面，快弯里：总量那一份几乎是平的，分配那一份一路往下", () => {
    const f = steps([40, 80], 4), all = f.map((x) => part({ f: x, r: STOCK.r }, ["amount"], FAST).limit), split = f.map((x) => part({ f: x, r: STOCK.r }, ["split"], FAST).limit);
    for (const x of all) expect(Math.abs(x)).toBeLessThan(0.016); f.forEach((x, i) => { if (x < STOCK.f) expect(split[i]!).toBeLessThan(-Math.abs(all[i]!)); if (i && x <= STOCK.f) expect(split[i]!).toBeGreaterThan(split[i - 1]!); });
  });
});

describe("车身高度：合起来", () => {
  test("降后面，快弯快，三段都往推头走，慢弯不赚；降前面反过来", () => {
    const cells = (h: Ride) => lab(h).table[2]!.cells;
    for (const d of [5, 10, 15]) {
      const tail = moved(0, -d), nose = moved(-d, 0); expect(change(tail, FAST).limit).toBeGreaterThan(0.002); expect(change(nose, FAST).limit).toBeLessThan(0); expect(change(nose, SLOW).limit).toBeGreaterThan(0.003); expect(change(tail, SLOW).balance).toBeGreaterThan(0); expect(change(tail, SLOW).limit).toBeLessThan(0.002);
      for (const p of ["entry", "mid", "exit"] as const) { expect(cells(tail)[p].balance).toBeGreaterThan(cells(STOCK)[p].balance); expect(cells(nose)[p].balance).toBeLessThan(cells(STOCK)[p].balance); }
    }
  });
  test("升前面，快弯也快；升过二十毫米，先滑的换成前轴，极限就掉", () => {
    for (const d of [5, 10, 15, 20]) expect(change(moved(d, 0), FAST).limit).toBeGreaterThan(0.002);
    expect(change(moved(30, 0), FAST).limit).toBeLessThan(0); expect(full(moved(30, 0), FAST).balance).toBeGreaterThan(0); expect(change(NOSE, SLOW).balance / change(NOSE, FAST).balance).toBeCloseTo(0.25, 1);
  });
  test("推断的那个数换成 0 到 1.5 倍：前后一起降会变号，只降后面和后面降三倍都不变号", () => {
    expect(rated(BOTH, 0, FAST).limit).toBeGreaterThan(0.005); expect(rated(BOTH, 1.5, FAST).limit).toBeLessThan(-0.005);
    for (const k of [0, 0.5, 1, 1.5]) for (const h of [TAIL, KEPT]) expect(rated(h, k, FAST).limit).toBeGreaterThan(0.002);
    expect(balanceTable(withRate(STOCK, 0), [TRACK[2]!])[0]!.cells.entry.balance).toBeGreaterThan(0); expect(lab(STOCK).table[2]!.cells.entry.balance).toBeLessThan(0);
  });
  test("pair：三个弯都快的地方有，但是不多；修好一个坏了一个的都有", () => {
    const ok = ALL.filter(better); expect(ok.length).toBeGreaterThan(3); expect(ok.length).toBeLessThan(ALL.length / 4); expect(better(KEPT)).toBe(true);
    expect([STOCK, NOSE, TAIL, BOTH, KEPT].map((h) => faster(h).map((x) => x === 1))).toEqual([[false, false, false], [true, false, false], [false, true, true], [true, true, false], [true, true, true]]);
    for (const h of ALL) { expect(faster(h).every((x) => x === 1)).toBe(better(h)); for (const R of CORNERS) { expect(change(h, R).limit).toBeLessThan(0.028); expect(change(h, R).limit).toBeGreaterThan(-0.054); } expect(full(h, FAST).balance).toBeGreaterThan(-0.24); expect(full(h, FAST).balance).toBeLessThan(0.17); }
    // “挨着分配不变那条线往下走”：都在原始的左下方，分配挪得不多
    for (const h of ok) { expect(h.f).toBeLessThan(STOCK.f); expect(h.r).toBeLessThan(STOCK.r); expect(Math.abs(shareMoved(h.f - STOCK.f, h.r - STOCK.r))).toBeLessThan(0.025); }
  });
  test("没有下压力的慢弯：不赚的那一份是差速器的，把它放开就赚", () => {
    const open = (h: Ride) => { const c = carAt(h); return assess({ ...c, drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } }, aero: { ...c.aero, areas: (f, r) => ({ ...c.aero.areas(f, r), f: 0, r: 0 }) } }, 1, SLOW).limit; };
    expect(open(BOTH)).toBeGreaterThan(open(STOCK) * 1.003);
  });
  test("没有下压力：中速弯和快弯，一起降赚千分之几；慢弯不赚", () => {
    for (const d of [5, 10, 15, 20]) { for (const R of [MID, FAST]) expect(airless(moved(-d), R).limit).toBeGreaterThan(0.001); expect(airless(moved(-d), SLOW).limit).toBeLessThan(0); }
  });
  test("最高车速不跟着车高变；太低时刹车压上缓冲块，路肩挨得更重", () => {
    for (const h of [BOTH, NOSE, TAIL]) expect(carAt(h).aero.areas(0.05, 0.07).drag).toBeCloseTo(carAt(STOCK).aero.areas(0.05, 0.07).drag, 3);
    expect(dive(STOCK).stop).toBe(0); expect(dive(BOTH).stop).toBeGreaterThan(500); expect(dive(BOTH).height).toBeLessThan(dive(STOCK).height); expect(dive(BOTH).height).toBeGreaterThan(0);
    expect(bump(carAt(BOTH), BUMPS[0]!).jolt).toBeGreaterThan(bump(carAt(STOCK), BUMPS[0]!).jolt); expect(DEFAULT_SETUP["ride.f"]).toBe(STOCK.f); expect(GT3.wing.value.best.f * 1000).toBeCloseTo(BEST.f, 9);
  });
});

describe("车身高度：跟着变的话", () => {
  const start = { park: STOCK.f, speed: AT, ride: STOCK };
  test("level：在最好的哪一边、沉多少、少压多少，滑块能到的每一处都和模型一样", () => {
    for (let park = LOW; park <= 70; park++) for (let speed = 0; speed <= 250; speed += 10) {
      const say = trials.level.tell({ ...start, park, speed }), { H, Z } = running({ f: park, r: STOCK.r }, speed), { all, most } = pressed(park, speed), above = H.f - BEST.f;
      if (!speed) { expect(Z.f + Z.r).toBe(0); expect(say).toContain("没有风"); continue; }
      expect(all).toBeCloseTo(Z.f + Z.r, 9); expect(all / most).toBeLessThanOrEqual(1.0001);
      if (say.includes("正好落在")) { expect(Math.abs(above)).toBeLessThanOrEqual(NEAR); expect(1 - all / most).toBeLessThan(0.004); }
      else { expect(say.includes("上面")).toBe(above > 0); expect(say.includes("低过")).toBe(above < 0); expect(say).toContain(`${Math.abs(above).toFixed(0)} mm`); expect(say.includes("几乎没有少压")).toBe(1 - all / most < LITTLE); expect(say.includes("蹭地")).toBe(above < 0); }
      const sunk = say.match(/沉了 (\d+) mm/); if (sunk) expect(+sunk[1]!).toBe(Math.round(floorAt(park, speed).sunk)); else expect(park - H.f).toBeLessThan(0.5);
    }
    expect(trials.level.presets.map((p) => trials.level.tell({ ...start, ...p.set }).match(/上面|低过|正好落在|没有风/)?.[0])).toEqual(["上面", "低过", "正好落在", "低过", "没有风"]);
    for (const { set } of trials.level.presets) expect(set.ride!.f).toBe(handed(set.park!));
    // 停着放得越低，重刹车时离地也越近
    expect(dive(moved(-20)).height).toBeLessThan(dive(moved(-10)).height); expect(dive(moved(-10, 0)).height).toBeLessThan(dive(STOCK).height);
  });
  // 前轴占的一份：快弯开到极限，直接看引擎里两根轴各被空气压多少
  const running3 = (h: Ride) => { const { Z } = atLimit(FAST, h); return Z.f / (Z.f + Z.r); };
  test("keep：停着时降成一比三，分配不动；快弯里车尾压上缓冲块，沉得少，前轴还是多分半个百分点。停着的数和跑起来的数差得到一个多点", () => {
    expect(Math.abs(shareMoved(KEPT.f - STOCK.f, KEPT.r - STOCK.r))).toBeLessThan(0.001); expect(carried(KEPT)).toBeGreaterThan(0.004); expect(carried(KEPT)).toBeLessThan(HELD);
    expect(KEPT.r - atLimit(FAST, KEPT).H.r).toBeLessThan(STOCK.r - atLimit(FAST).H.r - 3); expect(part(KEPT, ["stop"], FAST).limit).toBeLessThan(-0.003);
    const low = { f: 90, r: 60 }, say = trials.pair.tell({ ...start, ride: low }); expect(Math.round(shareMoved(30, -30) * 100)).toBe(-16); expect(say).toContain("往后搬了 17 个百分点");
    for (const h of ALL) expect(Math.abs(carried(h) - (running3(h) - running3(STOCK)))).toBeLessThan(1e-3);
  });
  test("pair：往哪边搬、哪些弯快、车尾更稳还是更容易甩，每一处都和完整计算一样", () => {
    for (const h of [...ALL, KEPT, { f: 60, r: 91 }, { f: 61, r: 90 }]) {
      const say = trials.pair.tell({ ...start, ride: h }), moves = running3(h) - running3(STOCK), by = change(h, FAST).balance, now = full(h, FAST).balance;
      if (h.f === STOCK.f && h.r === STOCK.r) { expect(full(h, SLOW).balance).toBeGreaterThan(0.01); expect(now).toBeLessThan(-0.01); continue; }
      expect(say).toMatch(/^快弯里，/); const said = say.match(/搬了 (\d+) 个百分点/); if (said) expect(+said[1]!).toBe(Math.round(Math.abs(moves) * 100)); else expect(say).toContain("不到 1 个百分点");
      expect(say.includes("往前搬")).toBe(moves >= HELD - 1e-9); expect(say.includes("往后搬")).toBe(moves <= -HELD + 1e-9);
      const list = say.split("：")[1]!.split("。")[0]!; faster(h).forEach((w, i) => { const part = list.split("，").find((p) => p.startsWith("三个弯都") || p.split(/和|更|几/).includes(["慢弯", "中速弯", "快弯"][i]!))!; expect(part).toContain({ 1: "更快", "-1": "更慢", 0: "几乎没变" }[String(w) as "1"]!); const x = change(h, CORNERS[i]!).limit; expect(w).toBe(x >= GOAL ? 1 : x <= -GOAL ? -1 : 0); });
      if (say.includes("更容易甩")) expect(by).toBeLessThanOrEqual(-STILL); else if (say.includes("几乎不动")) expect(Math.abs(by)).toBeLessThan(STILL); else { expect(by).toBeGreaterThanOrEqual(STILL); expect(say.includes("换成车头先滑")).toBe(now > STILL); }
    }
  });
});

describe("车身高度：图", () => {
  test("换屏的时候，两屏的字不会同时出现", () => { for (const [el, n] of [[<Weight />, 2], [<Arms />, 2], [<Rake />, 2], [<Low />, 3], [<Use />, 2]] as const) expect(mixed(el, n)).toEqual([]); });
  test("座圈那张图按真的杠杆画：弹簧一样长，车身降的是座圈的 i 倍", () => {
    const html = drawAt(<Turn />, 0), at = (s: string) => html.split(`data-s="height/${s}"`)[1]!.split("<text")[0]!, ys = (s: string) => [...s.match(/ d="([^"]*)"/)![1]!.matchAll(/[ML][\d.-]+ ([\d.-]+)/g)].map((x) => +x[1]!), xc = ys(at("xc")), low = ys(at("i"));
    expect(Math.abs(xc[1]! - xc[0]!) * RATIO.f).toBeCloseTo(56, 0); expect(html).toMatch(/data-s="height\/i"/); expect(low[0]).toBe(460); expect(html).toContain("516.0");
  });
  test("倾角那张图：都降 15 时前轴多分，降成一比三时几乎回到原来", () => {
    expect(shareAtHeight(BOTH) - shareAtHeight(STOCK)).toBeGreaterThan(0.03); expect(Math.abs(shareAtHeight(moved(-10, -30)) - shareAtHeight(STOCK))).toBeLessThan(0.002); expect(drawAt(<Rake />, 0)).toContain("个百分点");
  });
  test("tip：搬走的那一份，前轴多的和后轴少的一样多", () => {
    const d = shareMoved(-STEP, -STEP), { Z } = atLimit(FAST); expect(d).toBeGreaterThan(0); expect(drawAt(<Tip />, 0)).toContain("更容易滑"); expect(Z.f + Z.r).toBeGreaterThan(0);
  });
  test("只动一头：快弯里升前面先赚后亏，降后面一直更快；慢弯里降后面几乎没变", () => {
    for (const d of [-20, -15, -10, -5]) { expect(change(moved(0, d), FAST).limit).toBeGreaterThan(0.002); expect(Math.abs(change(moved(0, d), SLOW).limit)).toBeLessThan(0.002); expect(change(moved(d, 0), SLOW).limit).toBeGreaterThan(0); }
    expect(change(moved(20, 0), FAST).limit).toBeGreaterThan(change(moved(28, 0), FAST).limit);
  });
});
test("车身高度：原始设定开到 200 km/h 以前，后面就低过了最好的高度，前面还没有", () => { expect(running(STOCK, 150).H.r).toBeGreaterThan(BEST.r); expect(running(STOCK, 195).H.r).toBeLessThan(BEST.r); expect(running(STOCK, 250).H.f).toBeGreaterThan(BEST.f); expect(change(moved(0, 15), SLOW).limit).toBeGreaterThan(0.002); });
