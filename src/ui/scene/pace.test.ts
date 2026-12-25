import { describe, expect, test } from "bun:test";
import { pace, step, SHARP, type Pace } from "./pace.ts";

const HZ = 1000 / 60;
/** 播放 s 秒。gap 给出每一帧隔多久，可以随清晰度变；返回每次换档的时刻和档位 */
function run(p: Pace, s: number, gap: (level: number, i: number) => number, moved: (i: number) => boolean = () => false) {
  const from = Math.max(p.at, 0), out: { t: number; level: number }[] = [];
  for (let t = from, i = 0; t < from + s * 1000; i++) {
    t += gap(p.level, i);
    const was = p.level, level = step(p, t, moved(i));
    if (level !== was) out.push({ t: (t - from) / 1000, level });
  }
  return out;
}
const smooth = () => HZ;
/** 垂直同步：一帧要画 ms 毫秒，就等到下一次刷新才显示 */
const sync = (ms: number) => Math.ceil(ms / HZ) * HZ;
/** 画一帧的时间和点数成正比，full 是最清楚时要多久 */
const draws = (full: number) => (level: number) => Math.max(HZ, full * (SHARP[level] / SHARP[0]) ** 2);

describe("画面跟得上，就不降低清晰度", () => {
  test("稳定的 60 帧", () => expect(run(pace(), 60, smooth)).toEqual([]));
  test("在 16.7 毫秒上下抖动", () => expect(run(pace(), 60, (_, i) => HZ + [2.5, -2.5, 1, -3, 2][i % 5])).toEqual([]));
  test("每十帧漏掉一帧", () => expect(run(pace(), 60, (_, i) => (i % 10 ? HZ : 2 * HZ))).toEqual([]));
  test("暂停很久再播放", () => expect(run(pace(), 60, (_, i) => (i % 40 ? HZ : 3000))).toEqual([]));
});

describe("拖动滑块", () => {
  test("拖的时候算得再慢，也不降低", () => expect(run(pace(), 30, () => 2 * HZ, (i) => i % 3 === 0)).toEqual([]));
  test("松手后余下的几帧也不算", () => {
    const p = pace();
    run(p, 5, () => 2 * HZ, () => true);
    expect(run(p, 0.45, () => 2 * HZ)).toEqual([]);
    expect(run(p, 30, smooth)).toEqual([]);
  });
});

describe("真的太慢的电脑", () => {
  test("最清楚时只有 40 帧：两秒内降一档，之后很少再试，每次试不到两秒", () => {
    const seen = run(pace(), 600, draws(25)), up = seen.filter((x) => x.level === 0);
    expect(seen[0].level).toBe(1);
    expect(seen[0].t).toBeLessThan(2);
    expect(Math.max(...seen.map((x) => x.level))).toBe(1);
    expect(up.length).toBeLessThanOrEqual(7);
    expect(up.filter((x) => x.t < 60).length).toBeLessThanOrEqual(2);
    for (const x of up) expect(seen.find((y) => y.t > x.t)!.t - x.t).toBeLessThan(2);
  });
  test("要降两档才流畅，也能找到那一档", () => {
    const p = pace(), seen = run(p, 20, (l) => sync(draws(30)(l)));
    expect(seen.slice(0, 2).map((x) => x.level)).toEqual([1, 2]);
    expect(Math.max(...seen.map((x) => x.level))).toBe(2);
  });
  test("降低也没用（算得慢，或屏幕只有 30 Hz）：回到最清楚，不再试", () => {
    for (const ms of [25, 1000 / 30]) {
      const seen = run(pace(), 600, () => ms);
      expect(seen.map((x) => x.level)).toEqual([1, 2, 3, 0]);
      expect(seen.at(-1)!.t).toBeLessThan(10);
    }
  });
});

describe("慢过一阵以后", () => {
  test("从最低一档回到最清楚，中途不再降", () => {
    const p = pace();
    run(p, 9, draws(60));
    expect(p.level).toBe(3);
    const seen = run(p, 60, smooth);
    expect(seen.map((x) => x.level)).toEqual([2, 1, 0]);
    expect(seen.at(-1)!.t).toBeLessThan(20);
  });
  test("慢了一分钟、试升失败过几次，也会回来", () => {
    const p = pace();
    run(p, 60, draws(25));
    run(p, 121, smooth);
    expect(p.level).toBe(0);
    expect(run(p, 60, smooth)).toEqual([]);
  });
});
