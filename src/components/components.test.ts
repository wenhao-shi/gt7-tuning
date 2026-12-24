import { expect, test } from "bun:test";
import { DEFAULT_SETUP, DEG, G } from "../physics/car.ts";
import { rideFrequency, wheelRate } from "../physics/rates.ts";
import { steadyState, frontRollShare } from "../physics/steady.ts";
import { ARB, arbRate, arbState } from "./arb.ts";
import { SPRING, springRate, springState, wireOf } from "./spring.ts";

test("防倾杆每升一档都更硬，软档靠刀片弯，硬档靠管扭", () => {
  for (const x of ["f", "r"] as const) {
    for (let i = 2; i <= ARB[x].steps; i++) expect(arbRate(x, i)).toBeGreaterThan(arbRate(x, i - 1));
    expect(arbState(x, 1, 0.01).tubeShare).toBeLessThan(0.5);
    expect(arbState(x, ARB[x].steps, 0.01).tubeShare).toBeGreaterThan(0.8);
  }
});
test("防倾杆：管端转动加上刀片弯曲等于端头总位移，力与位移成正比", () => {
  const s = arbState("f", 3, 0.01);
  expect((s.twist / 2) * ARB.f.arm + s.bend).toBeCloseTo(0.01, 9);
  expect(arbState("f", 3, 0.02).force).toBeCloseTo(2 * s.force, 6);
});
test("弹簧：由刚度求出的钢丝直径，代回公式得到同样的刚度", () => {
  for (const k of [160e3, 210e3, 380e3]) expect(springRate(wireOf(k)) / k).toBeCloseTo(1, 6);
  expect(springState(200e3, 0.05).force).toBeCloseTo(10000, 6);
});
test("手动加载到最大也不会压并弹簧", () => {
  for (const k of [SPRING.min.f, SPRING.max.f]) {
    const s = springState(k * 1000, 16 / k);
    expect(0.34 - s.compression).toBeGreaterThan(s.solid);
  }
});
test("参考车落在资料给出的 GT3 范围里", () => {
  // 侧倾梯度 0.2–0.7°/g（OptimumG，高下压力赛车）；自然频率 2.0–3.5 Hz
  const roll = steadyState(DEFAULT_SETUP, G).roll / DEG;
  expect(roll).toBeGreaterThan(0.2); expect(roll).toBeLessThan(0.7);
  for (const x of ["f", "r"] as const) {
    expect(rideFrequency(DEFAULT_SETUP, x)).toBeGreaterThan(2); expect(rideFrequency(DEFAULT_SETUP, x)).toBeLessThan(3.5);
    expect(wheelRate(DEFAULT_SETUP, x)).toBeGreaterThan(80e3);
  }
  // 前轴侧倾刚度占比应比前轴重量占比（48%）高 5 个百分点左右
  expect(frontRollShare(DEFAULT_SETUP)).toBeGreaterThan(0.5); expect(frontRollShare(DEFAULT_SETUP)).toBeLessThan(0.57);
});
