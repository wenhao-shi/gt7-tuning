import { expect, test } from "bun:test";
import * as THREE from "three";
import { DEG, type Frame, type Pose } from "../engine/index.ts";
import { BUMPS, CORNERS, DEFAULT_SETUP, type Setup } from "../library/index.ts";
import { newFrames } from "./linkage.ts";
import { solve } from "./solve.ts";
import { alignmentOf, carMatrix, cornerMatrix, floorEdge, magnify, poseWheels, stance, WHEELS, type Magnify } from "./stance.ts";

/*
 * 画面上的车轮朝哪、倒多少，和引擎算的是不是一回事。
 * 查的是最后的变换：整车、这一角、转向节乘在一起，和 car.tsx 里挂零件的层次一样。
 */
const both = (key: string, f: number, r = f): Partial<Setup> => ({ [`${key}.f`]: f, [`${key}.r`]: r });
/** 每个车轮的顶部朝弯内（左）倒多少、前端朝左转多少，都是度 */
function drawn(setup: Setup, pose: Pose, by: Magnify, steer = pose.steer) {
  const at = stance(pose, setup, by), frames = WHEELS.map(newFrames), world = new THREE.Matrix4(), m = new THREE.Matrix4();
  poseWheels(at, steer, { f: alignmentOf(setup, "f"), r: alignmentOf(setup, "r") }, { f: setup["toe.f"] * DEG, r: setup["toe.r"] * DEG }, frames);
  return WHEELS.map(({ side }, i) => {
    world.copy(carMatrix(at, m)).multiply(cornerMatrix(at, i, m)).multiply(frames[i].knuckle);
    const right = new THREE.Vector3(side, 0, 0).transformDirection(world), front = new THREE.Vector3(0, 0, -1).transformDirection(world);
    return { lean: Math.asin(right.y) / DEG, turn: Math.atan2(-front.x, -front.z) / DEG };
  });
}
const still = (setup: Setup) => solve(setup).run(1).frames[0];

test("过弯时，画面上每个车轮倒的角度就是算出来的角度，方向也一样；侧倾照样放大", () => {
  let most = 0;
  for (const p of [{}, both("camber", 1.5), both("camber", 0), both("camber", 6), { ...both("ride", 40, 60), ...both("aero", 140) }, { ...both("spring", 160), ...both("arb", 1) }]) {
    const setup = { ...DEFAULT_SETUP, ...p }, x = solve(setup), by = magnify(setup);
    CORNERS.forEach((_, c) => x.run(c).frames.forEach((f: Frame, k) => {
      if (k % 7) return;
      most = Math.max(most, Math.abs(stance(f, setup, by).roll / f.roll || 0));
      drawn(setup, f, by).forEach(({ lean }, i) => expect(Math.abs(lean - f.wheels[i].lean / DEG)).toBeLessThan(1e-3));
    }));
  }
  expect(most).toBeCloseTo(4, 6);
});
test("外倾角 1.5°、中速弯弯中：外侧前轮算出来朝里倒 0.5°，画面上也朝里倒", () => {
  const setup = { ...DEFAULT_SETUP, ...both("camber", 1.5) }, x = solve(setup), f = x.run(1).find("s", x.table[1].cells.mid.at);
  expect(f.wheels[1].lean / DEG).toBeCloseTo(0.545, 2);
  expect(drawn(setup, f, magnify(setup))[1].lean).toBeCloseTo(0.545, 2);
});
test("过颠簸时起伏放大，车轮倒的角度不放大，方向也不反", () => {
  const x = solve(DEFAULT_SETUP), by = magnify(DEFAULT_SETUP), gain = { f: x.car.axle.f.camberGain, r: x.car.axle.r.camberGain };
  BUMPS.forEach((_, b) => x.bump(b).frames.forEach((f, k) => {
    if (k % 40) return;
    drawn(DEFAULT_SETUP, f, by).forEach(({ lean }, i) => {
      const { side, axle } = WHEELS[i], inward = DEFAULT_SETUP[`camber.${axle}`] * DEG + gain[axle] * f.wheels[i].travel - side * f.roll;
      expect(Math.abs(lean - (side * inward) / DEG)).toBeLessThan(1e-3);
    });
  }));
});

test.each([-0.5, 0.5])("束角 %d°：直行时前后轮都转这么多，左右各朝自己的里面或外面", (toe) => {
  const setup = { ...DEFAULT_SETUP, ...both("toe", toe) };
  // 内束是正的：左轮前端朝右转，右轮前端朝左转
  drawn(setup, still(setup), magnify(setup), 0).forEach(({ turn }, i) => expect(Math.abs(turn - WHEELS[i].side * toe)).toBeLessThan(0.02));
});
test("打着方向时，前束加在转向角上：内束让外侧前轮多转、内侧少转，外束反过来", () => {
  const at = (toe: number) => {
    const setup = { ...DEFAULT_SETUP, "toe.f": toe }, x = solve(setup), f = x.run(0).find("s", x.table[0].cells.mid.at), steer = 5 * DEG;
    return drawn(setup, f, magnify(setup), steer);
  }, [out, zero, inward] = [-0.5, 0, 0.5].map(at);
  for (const i of [0, 1]) {
    expect(zero[i].turn).toBeGreaterThan(4.8); expect(zero[i].turn).toBeLessThan(5.2);
    expect(inward[i].turn - zero[i].turn).toBeCloseTo(WHEELS[i].side * 0.5, 1);
    expect(out[i].turn - zero[i].turn).toBeCloseTo(WHEELS[i].side * -0.5, 1);
  }
  // 后轮只听后束，方向盘和前束都不动它
  for (const i of [2, 3]) expect(Math.abs(inward[i].turn - WHEELS[i].side * DEFAULT_SETUP["toe.r"])).toBeLessThan(0.05);
});

test("只降车头、高速弯入弯：画出来的底板边低于路面，计算只看轴正中，所以画面要用字标出来；默认车高时不会", () => {
  const edge = (p: Partial<Setup>) => { const setup = { ...DEFAULT_SETUP, ...p }, x = solve(setup), f = x.run(2).find("s", x.table[2].cells.entry.at); return { low: floorEdge(stance(f, setup, { roll: 1, bounce: 1 })), f }; };
  const { low, f } = edge({ "ride.f": 45 });
  expect(low.y * 1000).toBeCloseTo(-2.35, 1); expect(f.ride.f).toBeGreaterThan(0.02); expect(low.x).toBeGreaterThan(0);
  expect(edge({}).low.y).toBeGreaterThan(0);
});
