import type { CarModel } from "./model.ts";
import { buildPath, type CornerShape, type Phase } from "./path.ts";
import { sampleAt } from "./pose.ts";
import { along } from "./profile.ts";
import { drive } from "./run.ts";
import { axleMargin, balanceOf, tyresOf, type Moment } from "./wheels.ts";

/**
 * 影响平衡的几件事：克服侧偏拖拽要多给的油、车头转动的加减速、差速器、踩油门或刹车、空气阻力、下压力
 */
export type Cause = "slipDrag" | "yaw" | "diff" | "pedal" | "airDrag" | "downforce";

const OFF: Record<Exclude<Cause, "pedal">, (car: CarModel) => CarModel> = {
  slipDrag: (c) => ({ ...c, tyre: { ...c.tyre, slip: () => 0, grab: () => 1 } }),
  yaw: (c) => ({ ...c, body: { ...c.body, yawInertia: 0 } }),
  diff: (c) => ({ ...c, drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } } }),
  airDrag: (c) => ({ ...c, aero: { ...c.aero, areas: (f, r) => ({ ...c.aero.areas(f, r), drag: 0 }) } }),
  downforce: (c) => ({ ...c, aero: { ...c.aero, areas: (f, r) => ({ ...c.aero.areas(f, r), f: 0, r: 0 }) } }),
};

/**
 * 平衡表的一格是由什么造成的。停在那一刻，路线、车速、加速度都不变，每次只关掉一件事，看平衡变了多少。
 * 正数表示它把车推向推头，负数推向甩尾。几件事会互相影响，所以加起来不等于这一格的数。
 *
 * 界面和文档里“为什么”的说法必须和它一致，由测试检查（assembly/claims.test.ts）
 */
export function causes(car: CarModel, corner: CornerShape, phase: Phase): Record<Cause, number> {
  const path = buildPath(corner), s = path.read[phase], f = sampleAt(drive(car, corner, 1), s);
  const m: Moment = { curvature: along(path, path.curvature, s), curvatureRate: along(path, path.curvatureRate, s), v2: f.speed ** 2, ax: f.ax };
  const at = (c: CarModel, moment = m) => { const tyres = tyresOf(c), now = tyres(moment); return balanceOf({ f: axleMargin(tyres, moment, now, "f"), r: axleMargin(tyres, moment, now, "r") }); };
  const all = at(car), without = (k: keyof typeof OFF) => all - at(OFF[k](car));
  return {
    slipDrag: without("slipDrag"), yaw: without("yaw"), diff: without("diff"), pedal: all - at(car, { ...m, ax: 0 }),
    airDrag: without("airDrag"), downforce: without("downforce"),
  };
}
