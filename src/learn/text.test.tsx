import { beforeAll, describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { mark, REACH, SUMS, type SumId } from "./checks.ts";
import { EQ_IDS, EQUATIONS, eqNo, FIGURES, PAGES, symbolsIn, type FigId, type PageId } from "./equations.ts";
import { LISTINGS } from "./kit/listings.ts";
import { NUM_IDS, quote } from "./numbers.ts";
import { firstShare, START, target, type Learn } from "./reader.ts";
import { limits } from "./sim/car.ts";
import { neutralShare, REF } from "./car.ts";
import { useLearn } from "./state.ts";
import { SYMBOLS } from "./symbols.ts";
import { Reader } from "./view.ts";

/** 全部做完的读者 */
const DONE: Learn = { ...START, alpha: 4.3, delta: 2074, lam: 0.51, n: 1.394, step: 6, bars: { f: 6, r: 3 }, tries: [{ f: 6, r: 3 }], guess: { slip: 0, load: 2, ends: 1, bench: 2, share: 0, retry: 1, stranger: 0 }, passed: { slip: true, load: true, ends: true, bench: true, share: true, retry: true, stranger: true } };
// 在服务器上渲染时读的是初始状态，所以直接改它
function render(page: PageId, state: Learn) { Object.assign(useLearn.getInitialState(), state); return renderToStaticMarkup(<Reader start={page} />); }
const html = {} as Record<PageId, { fresh: string; done: string }>;
beforeAll(() => { const start = structuredClone(START); for (const p of PAGES) html[p] = { fresh: render(p, start), done: render(p, DONE) }; Object.assign(useLearn.getInitialState(), start); });
/** 去掉标签里连同内容一起不看的部分 */
const strip = (s: string, ...tags: string[]) => tags.reduce((t, tag) => { let out = "", rest = t; for (;;) { const i = rest.search(new RegExp(`<${tag}[\\s>]`)); if (i < 0) return out + rest; const name = tag.split(" ")[0]; let depth = 0, at = i; const re = new RegExp(`<(/?)${name}\\b[^>]*>`, "g"); re.lastIndex = i; for (let m; (m = re.exec(rest)); ) { depth += m[1] ? -1 : 1; at = re.lastIndex; if (!depth) break; } out += rest.slice(0, i); rest = rest.slice(at); } }, s);

/** 正文里写出来的每一个算出来的数。改了车、零件或算法，这里会失败：先去重读用到它的那一段，再改这里 */
const SAID = {
  n100: "1.43", v100: "100 km/h", radius: "55 m", ninety: "4.3°", trackOverR: "3%", mu0: "1.5", s: "0.14", a: "1.71", bk: "0.059",
  peak: "14379 N", heavy: "6671 N", muLight: "1.65", muHeavy: "1.35", Wf: "6781 N", evenF: "10228 N", delta5: "2074 N", sum1: "3573 N",
  sum1kg: "364 kg", star: "0.51", starLimit: "1.40", flat: "−1.1%", kwF: "164 N/mm", kwR: "90 N/mm", KsF: "237", KsR: "130", springOnly: "0.646",
  fourth: "46%", upright: "11.3", tubeOnly: "263 N/mm", bladeFlat: "152 N/mm", soft: "96 N/mm", hard: "228 N/mm", times: "2.37", solid: "30.7 mm",
  heavier: "2.1", shear: "43 MPa", e: "0.62 m", half: "0.85 m", endF: "120 N/mm", squared: "0.53", atWheel: "64 N/mm", KbF: "93", KbR: "67", lam: "0.626",
  lamMin: "0.576", lamMax: "0.696", barPart: "30%", B: "+6.2%", realB: "−2.5%", off: "+6.19%", Bfine: "+6.20%",
  gap: "8.7", realShare: "0.558", splitBy: "−3.6", pushBy: "−4.6", diffBy: "−1.7", airBy: "+2.6", camberBy: "−1.4", rcF: "50 mm", rcR: "80 mm",
  linksBy: "−2.1", squashBy: "−1.5", leanBy: "+0.1", toeBy: "+0.1", bestLean: "3°", camF: "3.0°", camR: "2.5°", pushN: "2678 N", fxIn: "1273 N",
  fxOut: "1929 N", airF: "659 N", airR: "920 N", need: "+2.5", needS: "+3.0", extra: "50 N", pushOther: "−5.8", slope: "0.83", dShare: "0.57",
  combos: "42", best: "D6 / D3", bestLimit: "1.47", bestB: "−0.05%", softB: "−2.1%", hardB: "−2.0%", softRoll: "0.98°", hardRoll: "0.84°", worth: "0.60",
  worthModel: "0.54", worthTimes: "1.7", swingTimes: "1.4",
  swingTimesS: "1.6", frontCoupe: "3.2", frontTall: "0.4", tall: "0.62 m", exit: "−19.0%",
  exitLow: "−21.3%", exitHigh: "−15.9%",
};

describe("数", () => {
  test("每个数都和写文字时一样", () => { expect(Object.fromEntries(NUM_IDS.map((id) => [id, quote(id)]))).toEqual(SAID); });
  test("登记过的数都用上了", () => { const all = PAGES.map((p) => html[p].done + html[p].fresh).join(""), src = SOURCES.join(""); expect(NUM_IDS.filter((id) => !all.includes(`<data value="${id}"`) && !src.includes(`"${id}"`))).toEqual([]); });
  /** 题目里给定的数、名字里带的数。别的数字一律从 numbers.ts 取，不能手写 */
  const GIVEN = ["GT7", "1 g", "1.4 个 g", "1000 N", "2000 N", "6000 N", "0 走到后端的 1", "8°", "90%", "90°", "0°", "5%", "0.5", "0.65", "±0.25%", "D1", "D3", "D4", "D6", "1 弧度"];
  test("正文里没有手写的数字", () => {
    const used = new Set<string>(), bad: string[] = [];
    for (const p of PAGES) for (const s of Object.values(html[p])) {
      let text = strip(s, "svg", "pre", "span class=\"m\"", "span class=\"part\"", "span class=\"no\"", "data", "button", "output", "dl", "nav", "p class=\"key\"", "table class=\"cars\"").replace(/<[^>]*>/g, "\u0001");
      for (const g of [...GIVEN].sort((x, y) => y.length - x.length)) { if (text.includes(g)) used.add(g); text = text.replaceAll(g, ""); }
      // 图注和标题里的编号；选项原样抄回来的那句
      text = text.replace(/图 \d\.\d/g, "").replace(/你猜的是“[^”]*”，实际是“[^”]*”/g, "");
      for (const hit of text.matchAll(/.{0,12}\d[\d.]*.{0,8}/g)) bad.push(`${p}：${hit[0].replaceAll("\u0001", "|")}`);
    }
    expect([...new Set(bad)]).toEqual([]); expect(GIVEN.filter((g) => !used.has(g))).toEqual([]);
  });
});
const SOURCES = await Promise.all(PAGES.map((p) => Bun.file(new URL(`./pages/${p}.tsx`, import.meta.url)).text()));

describe("式子、图和引用", () => {
  test("每个式子、每张图都在自己那一页出现一次，次序和编号一致", () => {
    for (const p of PAGES) {
      const ids = (kind: string) => [...html[p].fresh.matchAll(new RegExp(`id="${p}/${kind}-(\\w+)"`, "g"))].map((x) => x[1]);
      expect(ids("eq")).toEqual(EQ_IDS.filter((i) => EQUATIONS[i].page === p)); expect(ids("fig")).toEqual(Object.keys(FIGURES).filter((i) => FIGURES[i as FigId].page === p));
    }
    expect([eqNo("turn"), eqNo("axle"), eqNo("answer"), eqNo("worth"), FIGURES.share.no]).toEqual(["1.1", "1.8", "2.11", "3.2", "2.4"]);
  });
  test("引用的都存在，而且只往前引", () => {
    const seen: string[] = [];
    for (const p of PAGES) for (const [, own, ref] of strip(html[p].done, "pre").matchAll(/id="\w+\/((?:eq|fig)-\w+)"|data-ref="([\w:]+)"/g)) {
      if (own) seen.push(own.replace("-", ":")); else expect(seen).toContain(ref!);
    }
  });
  test("手写的“图 x.y”“式 x.y”也对得上", () => {
    const nos = new Set(Object.values(FIGURES).map((f) => f.no)), eqs = new Set(EQ_IDS.map(eqNo)), all = [...SOURCES, ...Object.values(SUMS).map((s) => JSON.stringify(s))].join("");
    for (const [, no] of all.matchAll(/图 (\d\.\d+)/g)) expect(nos).toContain(no!); for (const [, no] of all.matchAll(/式 (\d\.\d+)/g)) expect(eqs).toContain(no!);
  });
  test("公式里的每个字母都有说明", () => {
    for (const id of EQ_IDS) { const all = [...EQUATIONS[id].tex.matchAll(/\\v([A-Za-z]+)/g)].map((x) => x[1]!).filter((x) => x !== "ec"); expect(symbolsIn(EQUATIONS[id].tex).sort()).toEqual([...new Set(all)].sort() as never); }
    for (const s of Object.values(SYMBOLS)) expect(s.name.length).toBeGreaterThan(1);
  });
  test("代码注释里的 [名字] 都是真的式子", () => { for (const { code } of Object.values(LISTINGS)) for (const [, id] of code.matchAll(/\/\*\*? ?\[(\w+)\]|\/\/ \[(\w+)\]/g)) if (id) expect(EQ_IDS).toContain(id as never); });
  test("不说“显然”“可以证明”", () => { for (const s of SOURCES) expect(s).not.toMatch(/显然|易得|可以证明|不难看出|众所周知/); });
});

describe("实验", () => {
  test("动手的：一开始都没到，照正文说的做就能过", () => {
    for (const check of Object.values(REACH)) expect(check(START)).not.toBe("");
    const lam = Math.round(neutralShare() * 200) / 200, top = limits(REF, lam);
    expect(REACH.slip(DONE)).toBe(""); expect(REACH.ends({ ...START, lam, n: Math.floor(Math.min(top.f, top.r) * 200) / 200 })).toBe(""); expect(REACH.retry(DONE)).toBe("");
    expect(REACH.ends({ ...START, lam: 0.65, n: 1.5 })).toContain("前轴"); expect(REACH.retry({ ...START, tries: [{ f: 1, r: 7 }] })).not.toBe("");
  });
  test("动笔的：答案能过，常见的错各有各的提示", () => {
    for (const id of Object.keys(SUMS) as SumId[]) {
      const { answer, slips, hint } = SUMS[id];
      expect(mark(id, answer).ok).toBe(true); expect(mark(id, answer * 1.5).ok).toBe(false);
      for (const s of slips) expect(mark(id, s.value)).toEqual({ ok: false, say: s.say });
      expect(mark(id, answer * 3).say).toContain(hint);
    }
    // 按正文给的数手算、四舍五入以后也能过
    expect(mark("load", 2070).ok && mark("bench", 2.4).ok && mark("share", 0.576).ok && mark("stranger", 1.7).ok).toBe(true);
  });
  test("前一个实验的结果是后一个的起点", () => {
    expect(firstShare({ ...START, delta: 2074 })).toBe(0.58); expect(target({ ...START, lam: 0.505, passed: { ends: true } })).toBe(0.505); expect(target(START)).toBeCloseTo(0.51, 2);
    expect(html.arb.done).toContain("0.51"); expect(html.again.done).toContain("arb.f=6&amp;arb.r=3");
  });
  test("没猜之前不能动，没过检查不给解释", () => {
    for (const p of PAGES) { expect(html[p].fresh).not.toContain('class="why"'); expect((html[p].fresh.match(/class="play" inert=""/g) ?? []).length).toBe((html[p].fresh.match(/class="fig try"/g) ?? []).length); expect(html[p].done).not.toContain('inert=""'); }
  });
});

test("颜色和实验室是同一套", async () => {
  const read = async (f: string, re: RegExp) => Object.fromEntries([...(await Bun.file(new URL(f, import.meta.url)).text()).matchAll(re)].map((x) => [x[1], x[2]]));
  const lab = await read("../styles.css", /--color-(\w+): (#\w+);/g), here = await read("./learn.css", /--(\w+): (#\w+);/g);
  for (const [name, color] of Object.entries(lab)) expect([name, here[name]]).toEqual([name, color]);
});
