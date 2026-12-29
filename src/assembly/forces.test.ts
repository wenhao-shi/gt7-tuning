import { describe, expect, test } from "bun:test";
import { AIR_DENSITY, assess, balanceTable, buildPath, DEG, drive, G, PHASES, rates, sampleAt, stanceOf, straightDrag, tyresOf, type Axle, type CarModel, type Frame } from "../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, ITEMS, type Setup } from "../library/index.ts";
import { buildCar } from "./index.ts";

/*
 * 受力自己对不对得上：把回放里画出来的四个车轮按各自的朝向摆好，力一个个加起来，只用牛顿定律和零件自己的受力规律，不用求解器里的式子。
 * 加速度也按车身自己的方向分：车头比路线多转进弯里几度，过弯的加速度就有一小份落在“往前”上，把载荷从前轴搬到后轴。
 */
type B = Partial<Setup>;
type CornerShape = (typeof CORNERS)[number];
const make = (b: B = {}) => buildCar({ ...DEFAULT_SETUP, ...b });
/** 默认、差速器最紧、束角推到头、一头高一头低、压到缓冲块 */
const SETS: B[] = [{}, { "diff.initial": 60, "diff.accel": 60, "diff.brake": 60 }, { "toe.f": -0.5, "toe.r": 0.5 }, { "ride.f": 80, "arb.f": 7, "arb.r": 1 }, { "ride.f": 40, "ride.r": 60, "spring.f": 160 }];
const CARS = SETS.map((b) => ({ b, car: make(b) }));
const AXLES = ["f", "r"] as const, pair = <T,>(x: readonly T[], a: Axle) => (a === "f" ? [x[0]!, x[1]!] : [x[2]!, x[3]!]) as [T, T];
/** 三个弯、入弯到出弯，开到极限和回放的速度 */
const moments = (see: (f: Frame, car: CarModel, c: CornerShape, b: B) => void) => {
  for (const { b, car } of CARS) for (const c of CORNERS) for (const pace of [0.85, 1]) { const { read } = buildPath(c); for (const p of PHASES) see(sampleAt(drive(car, c, pace), read[p]), car, c, b); }
};
/** 路线在里程 s 处朝哪 */
const roadAt = (c: CornerShape, s: number) => { const { heading, step } = buildPath(c), i = Math.min(Math.floor(s / step), heading.length - 2); return heading[i]! + (heading[i + 1]! - heading[i]!) * (s / step - i); };
/** 站在车身上看这一刻：车头偏了多少，车身往前、往弯内的加速度，每根轴往弯内的合力，四个车轮的合力和绕重心的力矩 */
function onCar(f: Frame, car: CarModel, c: CornerShape) {
  const { body: { wheelbase: L, frontWeight: w, track: T }, axle } = car, nose = f.heading - roadAt(c, f.s), ax = f.ax * Math.cos(nose) + f.ay * Math.sin(nose), ay = f.ay * Math.cos(nose) - f.ax * Math.sin(nose);
  let ahead = 0, inward = 0, twist = 0; const side = { f: 0, r: 0 };
  f.wheels.forEach((wheel, i) => {
    const a = i < 2 ? "f" : "r", at = (a === "f" ? f.steer : 0) + (i % 2 ? 1 : -1) * axle[a].toe, x = a === "f" ? L * (1 - w) : -L * w, y = ((i % 2 ? -1 : 1) * T) / 2;
    const X = wheel.fx * Math.cos(at) - wheel.fy * Math.sin(at), Y = wheel.fx * Math.sin(at) + wheel.fy * Math.cos(at);
    ahead += X; inward += Y; twist += x * Y - y * X; side[a] += Y;
  });
  return { nose, ax, ay, side, ahead, inward, twist, air: 0.5 * AIR_DENSITY * car.aero.areas(axle.f.rideHeight, axle.r.rideHeight).drag * f.speed ** 2 };
}
/**
 * 每根轴左右搬走的载荷里，弹簧、缓冲块、防倾杆按各自的变形扳不到的那一份，应当是：这根轴往弯内的力 × 侧倾中心高，
 * 加上车轮和轮毂自己的离心力 ×（离地 0.35 m − 侧倾中心高）。返回差多少 N·m ÷ 轮距，和不算后一份会差多少
 */
function arms(f: Frame, car: CarModel, c: CornerShape, a: Axle) {
  const { track: T, unsprung } = car.body, { spring, bar, bumpStop, motionRatio: mr, barTravel, rollCenter } = car.axle[a], x0 = rates(car).staticCompression[a], [l, r] = pair(f.wheels, a), { side, ay } = onCar(f, car, c);
  const push = (t: number) => (spring(Math.max(x0 + t / mr, 0)) - spring(x0) + bumpStop(t / mr)) / mr, twist = (2 * bar((barTravel * (r.travel - l.travel)) / T) * barTravel) / T;
  const got = (r.load - l.load) / 2 - (push(r.travel) - push(l.travel)) / 2 - twist, own = (2 * unsprung * ay * (0.35 - rollCenter)) / T;
  return { off: got - (side[a] * rollCenter) / T - own, own, plain: ((side[a] - car.body.mass * (a === "f" ? car.body.frontWeight : 1 - car.body.frontWeight) * f.ay) * rollCenter) / T };
}

/** 用满时，用量会因为计算误差超出 1 这么多，和 engine.test.ts 里一样 */
const FULL = 1.0002;
/** 曾经算错的三组：入弯的内侧前轮用到 1.043；出弯推力比发动机给得出的多；入弯有一帧没解出来 */
const FOUND: Record<"brake" | "push" | "uneven", B> = {
  brake: { "ride.f": 51, "ride.r": 68, "arb.f": 2, "spring.f": 190, "spring.r": 220, "camber.f": 3.4, "camber.r": 2.8, "toe.f": -0.29, "toe.r": 0.08, "diff.initial": 42, "diff.accel": 15, "diff.brake": 39, "aero.f": 125, "aero.r": 95, "brake.front": 65, "ballast.mass": 15, "ballast.position": 5 },
  push: { "toe.r": 0.5 },
  uneven: { "spring.r": 180, "camber.f": 5.4, "toe.f": 0.41, "aero.r": 60, "brake.front": 52, "ballast.mass": 55, "ballast.position": 45 },
};
/** 过一个弯，全部帧里最差的：载荷和力各差多少 N，用得最多的车轮用掉几成，推力比发动机给得出的多多少 N */
function worstOf(car: CarModel, c: CornerShape, pace: number) {
  const { mass, yawInertia } = car.body, { frames } = drive(car, c, pace), out = { frames: frames.length, load: 0, force: 0, use: 0, push: -Infinity };
  for (const f of frames) {
    const { ahead, inward, twist, air, nose, ax, ay } = onCar(f, car, c), down = f.downforce.f + f.downforce.r - f.floor.f - f.floor.r;
    out.load = Math.max(out.load, Math.abs(f.wheels.reduce((n, w) => n + w.load, 0) - mass * G - down), ...AXLES.map((a) => Math.abs(arms(f, car, c, a).off)));
    out.force = Math.max(out.force, Math.abs(ahead - air * Math.cos(nose) - mass * ax), Math.abs(inward + air * Math.sin(nose) - mass * ay), Math.abs(twist - yawInertia * f.yawAccel));
    out.use = Math.max(out.use, ...f.wheels.map((w) => w.use)); out.push = Math.max(out.push, f.wheels[2].fx + f.wheels[3].fx - car.drive.push(f.speed));
  }
  return out;
}

describe("四个车轮的力加起来", () => {
  test("九格都对得上：往前是质量 × 加速度加空气阻力，往弯内是质量 × 横向加速度，绕重心是横摆惯量 × 转动的加减速", () => {
    let most = 0, twisted = 0;
    moments((f, car, c) => {
      const { nose, ax, ay, side, ahead, inward, twist, air } = onCar(f, car, c), { mass, yawInertia, wheelbase: L, frontWeight: w } = car.body;
      // 空气阻力贴着路线往后拉，不管车头朝哪
      expect(Math.abs(ahead - air * Math.cos(nose) - mass * ax)).toBeLessThan(0.05); expect(Math.abs(inward + air * Math.sin(nose) - mass * ay)).toBeLessThan(0.05);
      expect(Math.abs(twist - yawInertia * f.yawAccel)).toBeLessThan(0.05);
      most = Math.max(most, Math.abs(nose)); twisted = Math.max(twisted, Math.abs(L * (1 - w) * side.f - L * w * side.r - yawInertia * f.yawAccel));
    });
    // 车头真的偏了几度；车轮斜着、左右推得不一样，也真的会扳车头，漏了哪一份上面都查得出来
    expect(most / DEG).toBeGreaterThan(4); expect(twisted).toBeGreaterThan(1000);
  });
  test("每个撑得住的车轮，出的侧向力正好是它自己那个侧偏角咬得住的：侧偏角从它自己走的方向量，内外侧不一样", () => {
    let apart = 0;
    moments((f, car, c) => {
      const { body: { wheelbase: L, frontWeight: w, track: T }, axle, tyre } = car, { nose } = onCar(f, car, c), k = f.ay / f.speed ** 2, slips: number[] = [];
      f.wheels.forEach((wheel, i) => {
        const a = i < 2 ? "f" : "r", x = a === "f" ? L * (1 - w) : -L * w, y = ((i % 2 ? -1 : 1) * T) / 2;
        // 这个车轮的速度 = 重心的速度 + 车身转动带来的
        const going = Math.atan2(-Math.sin(nose) + x * k, Math.cos(nose) - y * k), slip = (a === "f" ? f.steer : 0) + (i % 2 ? 1 : -1) * axle[a].toe - going; slips.push(slip);
        if (Math.max(...pair(f.wheels, a).map((o) => o.use)) > 0.99) return;
        const free = wheel.gripY * Math.sqrt(1 - (wheel.fx / wheel.gripX) ** 2); expect(Math.abs(wheel.fy - Math.sign(slip) * free * tyre.grab(Math.abs(slip)))).toBeLessThan(0.5);
      });
      if (!axle.f.toe) apart = Math.max(apart, Math.abs(slips[0]! - slips[1]!));
    });
    expect(apart / DEG).toBeGreaterThan(0.2);
  });
  test("所有角度当作 0，就回到只改了载荷分配的那一版：九格和三个极限一个不差", () => {
    // 换一种假想的轮胎：不用斜就抓得住。引擎见到它，车头、前轮、束角就都当作正对着走；簧下质量调成 0，它自己的离心力那一份也没有了。右边的数是那一版（提交 03154e2）用同一种轮胎算的
    const was: [B, number[], number[]][] = [
      [{}, [19.444, 5.774, -12.266, 14.242, 7.924, -7.300, 5.403, 4.971, -3.257], [1.39288, 1.45201, 1.65878]],
      [{ "arb.f": 7, "arb.r": 1 }, [22.463, 7.238, -9.479, 17.423, 9.637, -4.706, 8.365, 7.588, -0.301], [1.38303, 1.44079, 1.63708]],
      [{ "diff.initial": 60, "diff.accel": 60, "diff.brake": 60 }, [23.249, 11.372, -12.546, 14.438, 8.471, -7.336, 5.402, 4.971, -3.257], [1.34115, 1.44502, 1.65878]],
      [{ "ride.f": 40, "spring.f": 160 }, [14.754, 2.052, -19.278, 7.995, 1.838, -15.301, -2.023, -4.769, -14.710], [1.42097, 1.50156, 1.67386]],
    ];
    for (const [b, balance, limit] of was) {
      const c = make(b), car = { ...c, body: { ...c.body, unsprung: 0 }, tyre: { ...c.tyre, slip: () => 0, grab: () => 1 } };
      balanceTable(car, CORNERS).flatMap((r) => PHASES.map((p) => r.cells[p].balance * 100)).forEach((x, i) => expect(Math.abs(x - balance[i]!)).toBeLessThan(0.003));
      CORNERS.forEach((k, i) => expect(Math.abs(assess(car, 1, k.radius).limit - limit[i]!)).toBeLessThan(3e-5));
    }
  });
  test("弯中和另外单独写的一套解法对得上：极限差不到千分之二，平衡差不到 0.3 个百分点", () => {
    // 那一套从头推导，没有看过这里的式子。剩下的差别：撑不住的前轴，它放在完全滑动的 8°，这里放在最好的角度
    [[14.3, 1.276], [10.5, 1.387], [3.9, 1.626]].forEach(([balance, limit], i) => {
      const a = assess(CARS[0]!.car, 1, CORNERS[i]!.radius); expect(Math.abs(a.limit / limit! - 1)).toBeLessThan(0.002); expect(Math.abs(a.balance * 100 - balance!)).toBeLessThan(0.3);
    });
  });
});

describe("载荷", () => {
  test("左右一共搬多少：离心力 × 重心高，加上车身歪出去以后重力的那一份；前后一共搬多少：往前的加速度 × 重心高 ÷ 轴距", () => {
    let nosed = 0;
    moments((f, car, c) => {
      const { body: { mass, track, cgHeight, frontWeight: w, wheelbase }, axle } = car, { ax, ay } = onCar(f, car, c), sum = (a: Axle) => { const [l, r] = pair(f.wheels, a); return l.load + r.load; };
      const moved = AXLES.reduce((n, a) => { const [l, r] = pair(f.wheels, a); return n + (r.load - l.load) / 2; }, 0), arm = cgHeight - axle.f.rollCenter * w - axle.r.rollCenter * (1 - w);
      expect(moved * track).toBeCloseTo(mass * ay * cgHeight + mass * G * arm * f.roll, 1);
      const pitch = (mass * cgHeight) / wheelbase;
      expect(Math.abs(mass * G * w + f.downforce.f - f.floor.f - sum("f") - pitch * ax)).toBeLessThan(0.05); expect(Math.abs(sum("r") - mass * G * (1 - w) - f.downforce.r + f.floor.r - pitch * ax)).toBeLessThan(0.05);
      if (!f.ax) nosed = Math.max(nosed, pitch * ax);
    });
    // 匀速过弯，车头转进弯里，也会把两百牛左右搬到后轴
    expect(nosed).toBeGreaterThan(150);
  });
  test("每根轴搬多少：真正的侧向力 × 侧倾中心高，加上车轮自己的离心力，加上弹簧、缓冲块、防倾杆按各自的变形扳回来的", () => {
    let most = 0, own = 0;
    moments((f, car, c) => { for (const a of AXLES) { const x = arms(f, car, c, a); expect(Math.abs(x.off)).toBeLessThan(0.01); most = Math.max(most, Math.abs(x.plain)); own = Math.max(own, x.own); } });
    // 按重量分侧向力，或者漏了车轮自己的离心力，这里会差这么多，不是可以忽略的零头
    expect(most).toBeGreaterThan(50); expect(own).toBeGreaterThan(150);
  });
  test("轮胎压着多少，就扁多少；车身、悬挂、轮胎的位置接得上", () => {
    moments((f, car) => f.wheels.forEach((w, i) => {
      const a = i < 2 ? "f" : "r", still = (car.body.mass * G * (a === "f" ? car.body.frontWeight : 1 - car.body.frontWeight)) / 2;
      if (w.load > 0) expect(Math.abs(w.load - (still - car.tyre.verticalRate * w.rise))).toBeLessThan(0.01);
      expect(w.rise).toBeCloseTo(w.travel + f.ride[a] - car.axle[a].rideHeight + ((i % 2 ? -1 : 1) * f.roll * car.body.track) / 2, 9);
    }));
  });
  // 开到极限时最难解：四个车轮都快用满，差千分之几就会换一种停法。一个弯一个测试，机器忙的时候也不会超时
  test.each(CORNERS.map((c) => [c.name, c] as const))("每个滑块推到两头，几组一起推到头，再加六十组随手乱调的：%s每一帧都解得出来，力、载荷对得上，车轮不超过抓地，发动机也推得动", (_, c) => {
    const keys = Object.values(ITEMS).flatMap((i) => i.controls).filter((k) => !/^(bump|rebound)/.test(k.key)), some = keys.filter((k) => !/^(gear|power)/.test(k.key)), all = (pick: (i: number) => boolean): B => Object.fromEntries(some.map((k, i) => [k.key, pick(i) ? k.min : k.max]));
    // 固定的种子，每次都是同样的六十组
    let seed = 7; const roll = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
    const mixed = Array.from({ length: 60 }, (): B => Object.fromEntries(keys.filter(() => roll() < 0.7).map((k) => { const n = Math.round((k.max - k.min) / k.step), at = roll(); return [k.key, +(k.min + (at < 0.15 ? 0 : at > 0.85 ? n : Math.round(roll() * n)) * k.step).toFixed(6)]; })));
    const sets: B[] = [...some.flatMap((k) => [{ [k.key]: k.min }, { [k.key]: k.max }]), all(() => true), all(() => false), all((i) => i % 2 > 0), all((i) => i % 2 < 1), all((i) => i % 3 > 0), ...mixed, ...Object.values(FOUND)];
    let frames = 0; const worst = { load: 0, force: 0, use: 0, push: -Infinity };
    for (const b of sets) for (const pace of [0.85, 1]) {
      const x = worstOf(make(b), c, pace); frames += x.frames;
      if (!(Number.isFinite(x.load + x.force + x.use) && x.use <= FULL)) throw new Error(`${JSON.stringify(b)} ${c.name} ${pace}：用到 ${x.use}，差 ${x.force} N`);
      worst.load = Math.max(worst.load, x.load); worst.force = Math.max(worst.force, x.force); worst.use = Math.max(worst.use, x.use); worst.push = Math.max(worst.push, x.push);
    }
    expect(frames).toBeGreaterThan(15000); expect(worst.load).toBeLessThan(0.02); expect(worst.force).toBeLessThan(0.05); expect(worst.push).toBeLessThan(0.5);
    // 真的有开到极限的帧
    expect(worst.use).toBeGreaterThan(0.999);
  });
  test("审查找到的三组：曾经多算了 4% 的抓地、7 到 27 N 的推力，曾经有 33 N 加不平", () => {
    for (const [b, c] of [[FOUND.brake, CORNERS[0]!], [{}, CORNERS[1]!], [FOUND.push, CORNERS[1]!], [FOUND.uneven, CORNERS[0]!]] as const) { const x = worstOf(make(b), c, 1); expect(x.use).toBeLessThan(FULL); expect(x.push).toBeLessThan(0.5); expect(x.force).toBeLessThan(0.05); }
  });
  test("270 km/h 重刹、前面的底板碰到地：照样停得住，载荷和车重、下压力对得上", () => {
    for (const b of [{ "spring.f": 160, "aero.f": 140 }, { "ride.f": 90, "ride.r": 120, "spring.f": 160, "spring.r": 160, "aero.f": 140, "aero.r": 60 }] as B[]) {
      const car = make(b), at = stanceOf(car);
      let touched = 0;
      for (let ax = 0; ax >= -25; ax -= 0.5) {
        const o = at(75 ** 2, ax, 0), [fl, fr, rl, rr] = o.load, floor = o.floorF + o.floorR;
        if (o.floorF > 0) touched++;
        expect(Math.abs(fl + fr + rl + rr + floor - car.body.mass * G - o.downF - o.downR)).toBeLessThan(0.01);
        expect(Math.abs(fl - fr) + Math.abs(rl - rr)).toBeLessThan(0.01); expect(Math.min(...o.load)).toBeGreaterThan(0);
      }
      expect(touched).toBeGreaterThan(5);
    }
  });
  test("直着重刹、车身压到缓冲块时，左右换一换结果也换一换，不会因为横向加速度是 0 就算不出来", () => {
    for (const b of [{}, { "ballast.mass": 200, "ballast.position": -50 }] as B[]) {
      const at = stanceOf(make({ ...b, "spring.f": 160, "spring.r": 160, "arb.f": 1, "arb.r": 1, "aero.f": 140, "aero.r": 140 }));
      for (const v of [40, 60, 65]) for (const ax of [-10, -14, -18]) {
        const l = at(v * v, ax, 0, 50), r = at(v * v, ax, 0, -50);
        [1, 0, 3, 2].forEach((k, i) => expect(l.load[i]).toBeCloseTo(r.load[k]!, 3)); expect(l.roll).toBeCloseTo(-r.roll, 8);
      }
    }
  });
});

/** 直着匀速开，车速 v m/s */
const straight = (car: CarModel, v = 200 / 3.6) => tyresOf(car)({ curvature: 0, curvatureRate: 0, v2: v * v, ax: 0 });
describe("车轮往哪边推，倾斜就按哪边算", () => {
  test("向左弯和向右弯完全对称：载荷、推力、侧向力、用量左右换一换", () => {
    for (const { car } of CARS) for (const { curvature, curvatureRate, ax } of [{ curvature: 1 / 55, curvatureRate: 0, ax: 0 }, { curvature: 1 / 20, curvatureRate: 5e-4, ax: -5 }, { curvature: 1 / 130, curvatureRate: -1e-4, ax: 3 }]) {
      const at = (way: 1 | -1) => tyresOf(car)({ curvature: way * curvature, curvatureRate: way * curvatureRate, v2: (1.2 * G) / curvature, ax }), l = at(1), r = at(-1), swap = [1, 0, 3, 2];
      swap.forEach((k, i) => {
        expect(r.load[k]).toBeCloseTo(l.load[i]!, 2); expect(r.now.fx[k]).toBeCloseTo(l.now.fx[i]!, 2); expect(-r.now.side[k]!).toBeCloseTo(l.now.side[i]!, 1);
        expect(r.gripY[k]).toBeCloseTo(l.gripY[i]!, 1);
      });
      for (const a of AXLES) { expect(r.slide(a)).toBeCloseTo(l.slide(a), 5); expect(-r.now.slip[a]).toBeCloseTo(l.now.slip[a], 6); }
    }
  });
  test("左右对称的车直着开，内束外束、刹车、加油，都不用打方向：两边一样用力，正好抵消", () => {
    for (const f of [-0.5, 0, 0.5]) for (const r of [-0.5, 0, 0.5]) for (const camber of [0, 3, 6]) {
      const { slip, side: [fl, fr, rl, rr] } = straight(make({ "toe.f": f, "toe.r": r, "camber.f": camber, "camber.r": camber })).now;
      for (const a of AXLES) expect(Math.abs(slip[a])).toBeLessThan(1e-7);
      for (const ax of [-8, 0, 3]) { const { nose, steer } = tyresOf(make({ "toe.f": f, "toe.r": r }))({ curvature: 0, curvatureRate: 0, v2: 2500, ax }); expect(Math.abs(nose) + Math.abs(steer)).toBeLessThan(1e-9); }
      expect(fl + fr).toBeCloseTo(0, 3); expect(rl + rr).toBeCloseTo(0, 3);
      // 内束往中间推，外束往外推
      if (f) expect(Math.sign(fr)).toBe(Math.sign(f)); if (r) expect(Math.sign(rr)).toBe(Math.sign(r));
    }
  });
  test("内束外束拖住车多少：外束的车轮顶部朝反了，咬得轻一些，拖得也少一些", () => {
    const v2 = (200 / 3.6) ** 2, none = straightDrag(make({ "toe.f": 0, "toe.r": 0 }), v2), of = (toe: number) => straightDrag(make({ "toe.f": 0, "toe.r": toe }), v2) - none;
    expect(of(0.5)).toBeCloseTo(24.0, 1); expect(of(-0.5)).toBeCloseTo(21.5, 1);
    // 和过弯用的那一套算出来的差不多。后轮还要推车，占去一点抓地，所以略小
    for (const toe of [0.5, -0.5]) { const more = straight(make({ "toe.f": 0, "toe.r": toe })).now.drag - straight(make({ "toe.f": 0, "toe.r": 0 })).now.drag; expect(more).toBeLessThan(of(toe)); expect(more).toBeGreaterThan(of(toe) * 0.98); }
  });
});
