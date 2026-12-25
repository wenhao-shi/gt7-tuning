import { expect, test } from "bun:test";
import { downforce } from "../../engine/index.ts";
import { solve } from "../../assembly/index.ts";
import { DEFAULT_SETUP } from "../../library/index.ts";
import { pressing } from "./live.ts";

test("空力的箭头是这一刻真实的下压力：刹车点头时前面比后面压得更多，不能按匀速直行画", () => {
  const x = solve({ ...DEFAULT_SETUP, "ride.f": 40, "ride.r": 60 }), f = x.run(2).find("s", x.table[2].cells.entry.at), now = pressing(x.car, f), plain = downforce(x.car, f.speed);
  expect(now).toEqual({ f: f.downforce.f, r: f.downforce.r });
  expect(now.f).toBeGreaterThan(now.r); expect(plain.f).toBeLessThan(plain.r);
  // 过颠簸时没有逐刻的下压力，按匀速直行算
  const b = x.bump(0).frames[0]; expect(pressing(x.car, b)).toEqual({ f: downforce(x.car, b.speed).f, r: downforce(x.car, b.speed).r });
});
