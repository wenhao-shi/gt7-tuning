import { describe, expect, test } from "bun:test";
import { TRACKS } from "../data/tracks.ts";
import { CAR, DEFAULT_SETUP as A, G } from "./car.ts";
import { cornerFit, trackFit } from "./fit.ts";
import { compare, simulate, buildPath } from "./sim.ts";
import { limit, steadyState } from "./steady.ts";
import { tireCapacity } from "./tire.ts";

const total = (s: ReturnType<typeof steadyState>) =>
  s.load.f.inner + s.load.f.outer + s.load.r.inner + s.load.r.outer;

describe("稳态", () => {
  test("前杆越硬越推头，后杆越硬越容易甩尾", () => {
    const base = limit(A, "mid").balance;
    expect(limit({ ...A, arbF: 6 }, "mid").balance).toBeGreaterThan(base);
    expect(limit({ ...A, arbR: 7 }, "mid").balance).toBeLessThan(base);
    expect(limit({ ...A, arbF: 1 }, "mid").balance).toBeLessThan(base);
    expect(limit({ ...A, arbR: 1 }, "mid").balance).toBeGreaterThan(base);
  });
  test("任意一根加硬都减少侧倾", () => {
    const roll = steadyState(A, 8).roll;
    expect(steadyState({ ...A, arbF: 6 }, 8).roll).toBeLessThan(roll);
    expect(steadyState({ ...A, arbR: 7 }, 8).roll).toBeLessThan(roll);
  });
  test("前后同时加硬：侧倾明显变小，平衡几乎不变", () => {
    const both = { ...A, arbF: 5, arbR: 7 };
    expect(steadyState(both, 8).roll).toBeLessThan(steadyState(A, 8).roll * 0.9);
    expect(Math.abs(limit(both, "mid").balance - limit(A, "mid").balance)).toBeLessThan(0.01);
  });
  test("防倾杆只重新分配载荷，总轴荷和总转移量守恒", () => {
    for (const s of [A, { ...A, arbF: 6, arbR: 1 }, { ...A, arbF: 1, arbR: 7 }])
      expect(total(steadyState(s, 9))).toBeCloseTo(CAR.mass * G, 3);
    const x = steadyState({ ...A, arbF: 6, arbR: 1 }, 8).transfer;
    const y = steadyState({ ...A, arbF: 1, arbR: 7 }, 8).transfer;
    // 侧倾角不同会让重心横移略有差别，因此允许 3% 误差
    expect(Math.abs(x.f + x.r - (y.f + y.r)) / (x.f + x.r)).toBeLessThan(0.03);
  });
  test("内侧轮不会出现负载荷", () => {
    const { load } = steadyState({ ...A, arbF: 1, arbR: 7 }, 20);
    expect(Math.min(load.f.inner, load.r.inner)).toBeGreaterThanOrEqual(0);
  });
});

test("轮胎负荷敏感：两侧载荷越不均，合计抓地越小", () => {
  expect(tireCapacity(2000) + tireCapacity(5000)).toBeLessThan(2 * tireCapacity(3500));
});

describe("过弯仿真", () => {
  const corner = { radius: 55, angle: 100 };
  test("基准车能循线过完每一个收录的弯", () => {
    for (const c of TRACKS.flatMap((t) => t.corners)) {
      const { a } = compare(A, A, c);
      expect(Math.max(...a.frames.map((f) => Math.abs(f.offset)))).toBeLessThan(2);
    }
  });
  test("设定相同则两车轨迹完全相同", () => {
    const { a, b } = compare(A, { ...A }, corner);
    expect(b.frames.at(-1)!.x).toBeCloseTo(a.frames.at(-1)!.x, 6);
  });
  test("同样操作下，硬前杆跑向弯外，硬后杆收向弯内", () => {
    const at = (b: typeof A) => {
      const r = compare(A, b, corner);
      const i = r.a.frames.findIndex((f) => f.s >= r.path.marks.end);
      return r.b.frames[i].offset - r.a.frames[i].offset;
    };
    expect(at({ ...A, arbF: 6 })).toBeLessThan(-0.5);
    expect(at({ ...A, arbR: 7 })).toBeGreaterThan(0.5);
  });
  test("左弯时右侧车轮承重增加", () => {
    const path = buildPath(corner);
    const { frames } = simulate(A, path, 20);
    const f = frames.find((x) => x.s > (path.marks.mid + path.marks.exit) / 2)!;
    expect(f.loads[1]).toBeGreaterThan(f.loads[0]);
    expect(f.roll).toBeGreaterThan(0);
  });
});

describe("赛道适配", () => {
  test("设定相同则差值为零", () => {
    for (const t of TRACKS) expect(trackFit(A, A, t).delta).toBeCloseTo(0, 9);
  });
  test("同样加硬后杆，高速弯比慢弯更吃亏", () => {
    const b = { ...A, arbR: 7 };
    const mk = (radius: number) => ({ name: "", radius, angle: 90, bump: 0.1, flow: 0 });
    expect(cornerFit(A, b, mk(130)).parts.balance).toBeLessThan(cornerFit(A, b, mk(25)).parts.balance);
  });
  test("越颠簸，加硬越吃亏", () => {
    const b = { ...A, arbF: 6, arbR: 7 };
    const mk = (bump: number) => ({ name: "", radius: 60, angle: 90, bump, flow: 0 });
    expect(cornerFit(A, b, mk(1)).delta).toBeLessThan(cornerFit(A, b, mk(0)).delta);
  });
});
