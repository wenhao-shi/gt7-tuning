import { expect, test } from "bun:test";
import { antiRollBar, coilSpring, tyre, type ArbSpec, type SpringSpec } from "./index.ts";
import { arbPair, arbRate, arbState } from "./arb/law.ts";
import { springRate, springState, wireOf } from "./spring/law.ts";

const ARB: ArbSpec = { od: 0.035, wall: 0.0035, length: 1.19, mount: 0.35, arm: 0.21, width: 0.032, thick: 0.0095, steps: 6 };
const SPRING: SpringSpec = { id: 0.06, active: 8, turns: 10 };

test("防倾杆每升一档都更硬，软档靠刀片弯，硬档靠管扭", () => {
  for (let i = 2; i <= ARB.steps; i++) expect(arbRate(ARB, i)).toBeGreaterThan(arbRate(ARB, i - 1));
  expect(arbState(ARB, 1, 0.01).tubeShare).toBeLessThan(0.5);
  expect(arbState(ARB, ARB.steps, 0.01).tubeShare).toBeGreaterThan(0.8);
});
test("防倾杆：管端转动加上刀片弯曲等于端头总位移", () => {
  const s = arbState(ARB, 3, 0.01);
  expect((s.twist / 2) * ARB.arm + s.bend).toBeCloseTo(0.01, 9);
  expect(antiRollBar({ f: ARB, r: ARB }).model("f", 3)(0.01)).toBeCloseTo(s.force, 6);
});
test("防倾杆：两轮一起抬时整根杆只是跟着转，不扭也不弯；只有相差的部分让它变形", () => {
  for (const step of [1, 3, ARB.steps]) {
    const share = arbState(ARB, step, 0.01).tubeShare, both = arbPair(ARB, step, 0.2, 0.2), apart = arbPair(ARB, step, -0.2, 0.2), mixed = arbPair(ARB, step, 0.1, 0.3);
    expect(both.bend).toEqual([0, 0]); expect(both.root).toEqual([0.2, 0.2]);
    expect(apart.root[1]).toBeCloseTo(0.2 * share, 12); expect(apart.bend[1]).toBeCloseTo(0.2 * (1 - share), 12); expect(apart.bend[0]).toBeCloseTo(-apart.bend[1], 12);
    // 端头转到哪里由车轮决定，怎么分都要对得上；弯多少只看左右差多少
    expect(mixed.root[0] + mixed.bend[0]).toBeCloseTo(0.1, 12); expect(mixed.root[1] + mixed.bend[1]).toBeCloseTo(0.3, 12); expect(mixed.bend[1]).toBeCloseTo(apart.bend[1] / 2, 12);
  }
});
test("弹簧：由刚度求出的钢丝直径，代回公式得到同样的刚度", () => {
  for (const k of [160e3, 210e3, 380e3]) expect(springRate(SPRING, wireOf(SPRING, k)) / k).toBeCloseTo(1, 6);
  expect(coilSpring(SPRING).model("f", 200)(0.05)).toBeCloseTo(10000, 6);
});
test("手动加载到最大也不会压并弹簧", () => {
  for (const k of [160, 380]) {
    const x = coilSpring(SPRING).bench("f", k).manual(16);
    expect(0.34 - x).toBeGreaterThan(springState(SPRING, k * 1000, x).solid);
  }
});
test("轮胎负荷敏感：两侧载荷越不均，合计抓地越小", () => {
  const { gripX, gripY } = tyre({ mu0: 1.5, fz0: 3500, sensitivity: 0.14, slipRatio: 0.1, slipPeak: 0.14, camberBest: 0.05, camberGain: 0.03, verticalRate: 340e3, verticalDamping: 0 }).model("f", { camber: 0, toe: 0 });
  for (const g of [gripX, gripY]) expect(g(2000, 0) + g(5000, 0)).toBeLessThan(2 * g(3500, 0));
});
