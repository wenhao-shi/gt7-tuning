import { expect, test } from "bun:test";
import { DEG, drive } from "../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, type Setup } from "../library/index.ts";
import { buildCar } from "./assemble.ts";
import { AXLE_Z } from "./linkage.ts";
import { LIMIT, magnify, stance, WHEELS } from "./stance.ts";

/** 最容易倾、最容易把悬挂用到头的组合：弹簧和防倾杆最软，再配上车高、外倾角、下压力、配重的两头 */
const SOFT = { "spring.f": 160, "spring.r": 160, "arb.f": 1, "arb.r": 1 };
const both = (key: "ride" | "camber" | "aero", f: number, r = f): Partial<Setup> => ({ [`${key}.f`]: f, [`${key}.r`]: r });
const EXTREMES = [{}, both("ride", 40, 60), both("ride", 90, 120), both("ride", 40, 120), both("ride", 90, 60)].flatMap((ride) =>
  [{}, both("camber", 0), both("camber", 6)].flatMap((camber) => [both("aero", 60), both("aero", 140)].flatMap((aero) =>
    [{}, { "ballast.mass": 200, "ballast.position": -50 }].map((load): Setup => ({ ...DEFAULT_SETUP, ...SOFT, ...ride, ...camber, ...aero, ...load })))));

test("过弯时不管怎么调，画出来的侧倾都没有被截短，车轮都贴着路面", () => {
  let most = 0;
  for (const s of EXTREMES) {
    const car = buildCar(s), by = magnify(s);
    for (const c of CORNERS) for (const p of drive(car, c).frames) {
      const d = stance(p, s, by);
      most = Math.max(most, p.roll / DEG);
      expect(Math.abs(d.roll - p.roll * by.roll)).toBeLessThan(1e-9);
      expect(Math.abs(d.roll)).toBeLessThan(LIMIT.roll);
      // 车轮画在多高 = 车身在这根轴上的高度 − 车身比车轮高多少，应当等于车轮真实的升降。
      // 唯一的例外：外倾角、车高都到头又最软时，已经按真实比例画了，上叉臂还差几毫米到头
      WHEELS.forEach(({ axle }, i) => expect(Math.abs(d.y - AXLE_Z[axle] * d.pitch - d.heave[i] - p.wheels[i].rise)).toBeLessThan(by.roll > 1 ? 1e-3 : 4e-3));
    }
  }
  // stance.ts 的余量按这个数留
  expect(most).toBeGreaterThan(1.7);
  expect(most).toBeLessThan(1.85);
});
