import { beforeEach, expect, test } from "bun:test";
import { buildPath, DEG } from "../engine/index.ts";
import { BUMPS, CORNERS, DEFAULT_SETUP, ITEM_IDS, ITEMS } from "../library/index.ts";
import { compute, revive, type Jobs } from "./job.ts";
import { solve } from "../assembly/index.ts";
import { useLab } from "./lab.ts";
import { advance, clock, duration, onFrame, play, seek, shown } from "./playback.ts";

const lab = () => useLab.getState();
beforeEach(() => { lab().reset(); lab().show(1, "mid"); });

test("打开每一项，都停在它自己写的那一刻", () => {
  for (const id of ITEM_IDS) {
    lab().open(id);
    const { start } = ITEMS[id], now = shown();
    if ("bump" in start) { expect(now.mode).toBe("bump"); expect(BUMPS[lab().bump].id).toBe(start.bump); expect(clock.t).toBe(0); }
    else { const i = CORNERS.findIndex((c) => c.id === start.corner); expect(lab().corner).toBe(i); expect(now.b.s).toBeCloseTo(buildPath(CORNERS[i]).read[start.phase], 6); }
  }
});
test("看完颠簸回到过弯，停在这一项变化最明显的地方；阻尼比没有这样的地方，停在弯中", () => {
  for (const id of ITEM_IDS) {
    const { start } = ITEMS[id];
    lab().open(id); lab().showBump(0); lab().showCorner();
    expect(lab().mode).toBe("corner"); expect(lab().phase).toBe("bump" in start ? "mid" : start.phase);
    if (!("bump" in start)) expect(CORNERS[lab().corner].id).toBe(start.corner);
  }
});
test("表和回放说的是同一刻：点一格，画面上那一帧的平衡就是格子里的数", () => {
  lab().change({ "spring.f": 200 });
  CORNERS.forEach((_, i) => { for (const p of ["entry", "mid", "exit"] as const) {
    lab().show(i, p);
    const now = shown();
    if (now.mode !== "corner") throw new Error("应当是过弯");
    expect(now.b.balance).toBeCloseTo(lab().now.table[i].cells[p].balance, 6); expect(now.a.balance).toBeCloseTo(lab().base.table[i].cells[p].balance, 6);
  } });
});
test("两辆车永远在同一里程；拖动滑块时停在路上的同一处", () => {
  seek(duration() * 0.4);
  const { s } = shown().b;
  lab().change({ "power.output": 70, "aero.r": 140 });
  expect(shown().b.s).toBeCloseTo(s, 6); expect(shown().a.s).toBeCloseTo(s, 6);
});
test("重置一项只动它的滑块，全部重置回到原始", () => {
  lab().change({ "arb.f": 6, "spring.f": 200 }); lab().reset("arb");
  expect(lab().setup).toEqual({ ...DEFAULT_SETUP, "spring.f": 200 });
  lab().reset(); expect(lab().setup).toEqual(DEFAULT_SETUP);
});
test("播放：到头从头再来；暂停时只有位置变了才通知", () => {
  let n = 0;
  const stop = onFrame(() => { n++; });
  advance(0); n = 0; advance(1 / 60); advance(1 / 60); expect(n).toBe(0);
  clock.playing = true; const { t } = clock; advance(0.1); expect(clock.t).toBeCloseTo(t + 0.1 * clock.rate, 9); expect(n).toBe(1);
  seek(duration()); advance(0.1); expect(clock.t).toBe(0);
  clock.playing = false; stop(); expect(Math.abs(shown().b.roll) / DEG).toBeLessThan(0.1);
});
test("开始播放就不再停在格子上；暂停也会通知一次，按钮才能跟着变", () => {
  let n = 0;
  play(true); expect(lab().phase).toBeUndefined(); expect(clock.playing).toBe(true); advance(0);
  const stop = onFrame(() => { n++; });
  play(false); advance(0); expect(n).toBe(1); expect(clock.playing).toBe(false); stop();
});
test("后台算好传回来的一段颠簸，和当场算的查到同样的状态", () => {
  const setup = { ...DEFAULT_SETUP, "bump.f": 80 }, there = compute({ kind: "run", setup, bump: 0 }) as Jobs["run"]["out"];
  const back = revive(structuredClone(there)), direct = solve(setup).bump(0), end = direct.frames.at(-1)!;
  for (const k of [0, 0.123, 0.5, 0.77, 1]) {
    expect(back.find("t", k * end.t)).toEqual(direct.find("t", k * end.t));
    expect(back.find("s", k * end.s)).toEqual(direct.find("s", k * end.s));
  }
});
test("看颠簸时改设定，表和回放一起换成新的", () => {
  lab().showBump(0); lab().change({ "spring.f": 200 });
  expect(lab().now.setup["spring.f"]).toBe(200); expect(lab().now.table[1].cells.mid.balance).not.toBe(lab().base.table[1].cells.mid.balance);
  expect(lab().now.bump(0).jolt).toBe(solve(lab().setup).bump(0).jolt);
});
