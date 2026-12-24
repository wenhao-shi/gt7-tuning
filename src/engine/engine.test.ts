import { describe, expect, test } from "bun:test";
import { cornerFit, G, trackFit, type AxleModel, type CarModel } from "./index.ts";
import { buildPath, compare, simulate } from "./sim.ts";
import { limit, steadyState } from "./steady.ts";

/** 只有几个数字的假车：引擎的测试不需要零件库和资料库 */
interface Stiff { barF?: number; barR?: number; spring?: number }
const make = ({ barF = 120e3, barR = 80e3, spring = 200e3 }: Stiff = {}): CarModel => {
  const axle = (k: number, rollCenter: number): AxleModel =>
    ({ rollCenter, motionRatio: 1.4, barTravel: 0.6, spring: (x) => spring * x, bar: (x) => k * x });
  return {
    body: {
      mass: 1400, wheelbase: 2.6, track: 1.7, frontWeight: 0.48, cgHeight: 0.43, unsprung: 45,
      rollInertia: 480, yawInertia: 2000, rollDamping: 19000, brakeFront: 0.7,
    },
    axle: { f: axle(barF, 0.05), r: axle(barR, 0.08) },
    tyre: {
      capacity: (n) => (n <= 0 ? 0 : 1.5 * (1 - 0.14 * (n / 3433 - 1)) * n),
      usage: (a) => Math.sign(a) * (1 - (1 - Math.min(Math.abs(a) / 0.14, 1)) ** 3),
    },
  };
};
const A = make(), hardF = make({ barF: 230e3 }), hardR = make({ barR: 160e3 });
const corner = { radius: 55, angle: 100 };

describe("稳态", () => {
  test("前杆越硬越推头，后杆越硬越容易甩尾", () => {
    const base = limit(A, "mid").balance;
    expect(limit(hardF, "mid").balance).toBeGreaterThan(base);
    expect(limit(hardR, "mid").balance).toBeLessThan(base);
  });
  test("任何一处加硬都减少侧倾", () => {
    for (const c of [hardF, hardR, make({ spring: 300e3 })]) expect(steadyState(c, 8).roll).toBeLessThan(steadyState(A, 8).roll);
  });
  test("载荷只重新分配，总和等于车重", () => {
    for (const c of [A, hardF, hardR]) {
      const { load: { f, r } } = steadyState(c, 9);
      expect(f.inner + f.outer + r.inner + r.outer).toBeCloseTo(1400 * G, 3);
    }
  });
  test("内侧轮不会出现负载荷", () => {
    const { load } = steadyState(hardR, 20);
    expect(Math.min(load.f.inner, load.r.inner)).toBeGreaterThanOrEqual(0);
  });
});

describe("过弯", () => {
  test("两车相同则轨迹完全相同", () => {
    const { a, b } = compare(A, make(), corner);
    expect(b.frames.at(-1)!.x).toBeCloseTo(a.frames.at(-1)!.x, 6);
  });
  test("同样操作下，硬前杆跑向弯外，硬后杆收向弯内", () => {
    const at = (c: CarModel) => {
      const r = compare(A, c, corner), i = r.a.frames.findIndex((f) => f.s >= r.path.marks.end);
      return r.b.frames[i].offset - r.a.frames[i].offset;
    };
    expect(at(hardF)).toBeLessThan(-0.3);
    expect(at(hardR)).toBeGreaterThan(0.3);
  });
  test("左弯时右侧车轮承重增加，车身向右倾", () => {
    const path = buildPath(corner), { frames } = simulate(A, path, 20);
    const f = frames.find((x) => x.s > (path.marks.mid + path.marks.exit) / 2)!;
    expect(f.loads[1]).toBeGreaterThan(f.loads[0]);
    expect(f.roll).toBeGreaterThan(0);
  });
});

describe("赛道适配", () => {
  const mk = (radius: number, bump: number) => ({ radius, angle: 90, bump, flow: 0 });
  test("两车相同则差值为零", () => expect(trackFit(A, make(), [mk(40, 0.2), mk(90, 0)]).delta).toBeCloseTo(0, 9));
  test("同样加硬后杆，高速弯比慢弯更吃亏", () =>
    expect(cornerFit(A, hardR, mk(130, 0.1)).parts.balance).toBeLessThan(cornerFit(A, hardR, mk(25, 0.1)).parts.balance));
  test("越颠簸，加硬越吃亏", () => {
    const stiff = make({ barF: 230e3, barR: 160e3 });
    expect(cornerFit(A, stiff, mk(60, 1)).delta).toBeLessThan(cornerFit(A, stiff, mk(60, 0)).delta);
  });
});
