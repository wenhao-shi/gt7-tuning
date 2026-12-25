import * as THREE from "three";
import {
  ball, bellows, bolt, box, forged, lathe, merge, once, rod, type P3,
  type MaterialId,
} from "../parts/shape.ts";
import type { Axle } from "../engine/index.ts";
import type { GlowId } from "../library/index.ts";
import {
  AXLE_Z, BAR, DAMPER, LINK_LOW, LOWER, LOWER_LEN, PERCH, TIE, TOP_SEAT, UPPER, UPPER_LEN,
  type FrameId,
} from "./linkage.ts";

/*
 * 底盘零件的几何。每处可动连接都有实物：销轴、衬套、球头或花键，
 * 固定连接有支座和螺栓。assembly.test.ts 会检查它们既连得上又不穿插。
 */
type Geo = THREE.BufferGeometry;
export interface Part {
  name: string; geo: () => Geo; mat: MaterialId;
  /** 讲哪一项时发光。没写的一律不发光 */
  part?: GlowId;
}
export interface CornerPart extends Part { frame: FrameId }

const both = <T,>(f: (s: 1 | -1) => T[]): T[] => [...f(1), ...f(-1)];
/** 沿 z 的销轴：杆身贯穿，两头是螺栓头和螺母 */
const pin = (x: number, y: number, z: number, half: number, r: number): Geo[] => [
  rod([x, y, z - half], [x, y, z + half], r, r, 16),
  bolt([x, y, z + half], [0, 0, 1], r * 1.5), bolt([x, y, z - half], [0, 0, -1], r * 1.5),
];
/** 沿 z 的套管（空心），给衬套留出位置 */
const sleeve = (x: number, y: number, z: number, half: number, r0: number, r1: number): Geo =>
  lathe([[-half, r0], [-half, r1 - 0.002], [-half + 0.002, r1], [half - 0.002, r1], [half, r1 - 0.002], [half, r0], [-half, r0]], 32)
    .rotateX(Math.PI / 2).translate(x, y, z);

/* ---------- 叉臂 ---------- */
const EYE = { lower: { r: 0.024, half: 0.021, pin: 0.0075 }, upper: { r: 0.018, half: 0.016, pin: 0.006 } };
/** 支座耳板：内侧面到套管中线的距离，以及板厚 */
const EAR = { lower: { at: 0.028, t: 0.007 }, upper: { at: 0.022, t: 0.006 } };

const lowerBody = () => {
  const s = LOWER.spread, w = 0.016, L = LOWER_LEN;
  // 两条腿之间加一道横梁，中间镂空
  const half: [number, number][] = [
    [0.03, 0.012], [0.02, 0.026], [-0.05, 0.048], [-L * 0.5, s * 0.5 + 0.024], [-L + 0.018, s + w - 0.004], [-L + 0.018, s - w],
    [-L * 0.62, s * 0.5 + 0.012], [-L * 0.62, 0],
  ];
  const outline = [...half, ...half.slice(0, -1).reverse().map(([x, z]): [number, number] => [x, -z])];
  const hole: [number, number][] = [[-0.165, 0.03], [-0.165, -0.03], [-0.235, -0.052], [-0.235, 0.052]];
  return forged(outline, 0.026, [hole]);
};
const lowerArm = (axle: Axle) => once(() => {
  const x = DAMPER.low[0] - LOWER.out[0], y = DAMPER.low[1] - LOWER.out[1];
  return merge([
    lowerBody(),
    ...both((s) => [sleeve(-LOWER_LEN, 0, s * LOWER.spread, EYE.lower.half, 0.017, EYE.lower.r)]),
    // 球头座
    lathe([[-0.019, 0.0001], [-0.019, 0.02], [-0.015, 0.024], [0.006, 0.026], [0.013, 0.022], [0.015, 0.013]], 32),
    // 减振器下支座：前轴是一对耳板，后轴是被叉形件夹住的单耳
    ...(axle === "f"
      ? both((s) => [box([x, y - 0.012, s * 0.024], [0.036, 0.056, 0.007])])
      : [box([x, y - 0.022, 0], [0.03, 0.03, 0.044]), rod([x, y, -0.024], [x, y, 0.024], 0.018, 0.018, 28)]),
    // 防倾杆连杆支座
    box([LINK_LOW[0] - LOWER.out[0] - 0.028, 0.016, 0.075], [0.016, 0.05, 0.062]),
  ]);
});
const upperArm = once(() => {
  const s = UPPER.spread, w = 0.01, L = UPPER_LEN;
  // 外侧先张开成弓形，让弹簧从中间穿过
  const outer: [number, number][] = [[0.021, 0.008], [0.012, 0.018], [-0.022, 0.034], [-0.04, 0.078], [-0.058, 0.096], [-L + 0.013, s + w]];
  const inner: [number, number][] = [[-L + 0.013, s - w], [-0.082, 0.08], [-0.06, 0.068], [-0.046, 0.034], [-0.034, 0.01]];
  const half = [...outer, ...inner];
  return merge([
    forged([...half, ...half.slice().reverse().map(([x, z]): [number, number] => [x, -z])], 0.018),
    ...both((k) => [sleeve(-L, 0, k * s, EYE.upper.half, 0.012, EYE.upper.r)]),
    lathe([[-0.013, 0.012], [-0.012, 0.018], [0.008, 0.021], [0.014, 0.016], [0.015, 0.0001]], 32),
  ]);
});
const armBush = (which: "lower" | "upper") => once(() => {
  const e = EYE[which], L = which === "lower" ? LOWER_LEN : UPPER_LEN, s = (which === "lower" ? LOWER : UPPER).spread;
  return merge(both((k) => [rod([-L, 0, k * s - EAR[which].at], [-L, 0, k * s + EAR[which].at], e.r * 0.72, e.r * 0.72, 28)]));
});
const armPins = (which: "lower" | "upper") => once(() => {
  const L = which === "lower" ? LOWER_LEN : UPPER_LEN, s = (which === "lower" ? LOWER : UPPER).spread;
  return merge(both((k) => pin(-L, 0, k * s, EAR[which].at + EAR[which].t, EYE[which].pin)));
});
/** 球头：球在摆臂里，锥销伸进转向节。防尘套封住开口 */
const lowerBall = once(() => merge([ball([0, 0, 0], 0.014), rod([0, 0, 0], [0, 0.038, 0], 0.0095, 0.0075, 20)]));
const upperBall = once(() => merge([ball([0, 0, 0], 0.012), rod([0, 0, 0], [0, -0.038, 0], 0.008, 0.0065, 20)]));
const lowerBoot = once(() => bellows([0, 0.0125, 0], [0, 0.03, 0], 0.0228, 0.0105, 3));
const upperBoot = once(() => bellows([0, -0.012, 0], [0, -0.03, 0], 0.0185, 0.0095, 3));

/* ---------- 减振器 ---------- */
const damperGeo = (axle: Axle) => {
  const perch = PERCH[axle], top = axle === "f" ? perch + 0.1 : perch + 0.15;
  const base = axle === "f" ? 0.026 : 0.158;
  const body = once(() => {
    const t0 = axle === "f" ? 0.09 : base + 0.034;
    const thread: [number, number][] = [[t0, 0.0245]];
    for (let y = t0 + 0.002; y < top - 0.014; y += 0.005) thread.push([y, 0.0272], [y + 0.0025, 0.0248]);
    thread.push([top - 0.013, 0.0272], [top - 0.005, 0.0272], [top - 0.001, 0.022], [top, 0.0084]);
    return merge([
      ...(axle === "f"
        ? [sleeve(0, 0, 0, 0.0195, 0.0125, 0.02), lathe([[0.0165, 0.01], [0.026, 0.021], [0.036, 0.0235], [0.09, 0.0245]], 40)]
        : [lathe([[base, 0.0001], [base, 0.021], [base + 0.003, 0.0245], [t0, 0.0245]], 40)]),
      lathe(thread, 40, 0.3),
    ]);
  });
  const collars = once(() => {
    const ring = (y: number, r: number, h: number) => merge([
      lathe([[y, 0.0255], [y, r - 0.002], [y + 0.002, r], [y + h - 0.002, r], [y + h, r - 0.002], [y + h, 0.0255]], 48),
      ...Array.from({ length: 8 }, (_, i) =>
        box([0, y + h / 2, r], [0.011, h * 0.98, 0.006], 0.0015).rotateY((i / 8) * Math.PI * 2)),
    ]);
    return merge([ring(perch - 0.029, 0.034, 0.011), ring(perch - 0.017, 0.037, 0.012),
      lathe([[perch - 0.0055, 0.0255], [perch - 0.0055, 0.052], [perch, 0.0535], [perch, 0.0292], [perch + 0.01, 0.0286], [perch + 0.01, 0.0255]], 48)]);
  });
  return { body, collars };
};
const damper = { f: damperGeo("f"), r: damperGeo("r") };
/** 后减振器的叉形下端：上面抱住筒身，两条腿跨过半轴，夹在下摆臂单耳两侧 */
const damperFork = once(() => {
  const legs = both((s): Geo[] => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.012, 0.012).lineTo(-0.014, 0.15).lineTo(0.014, 0.15).lineTo(0.012, 0.012);
    shape.absarc(0, 0, 0.017, 0.75, Math.PI - 0.75, true).closePath();
    return [new THREE.ExtrudeGeometry(shape, { depth: 0.006, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2, curveSegments: 20 })
      .translate(0, 0, s * 0.0315 - 0.003)];
  });
  return merge([
    ...legs,
    box([0, 0.152, 0], [0.036, 0.016, 0.076], 0.005),
    lathe([[0.15, 0.0238], [0.15, 0.029], [0.154, 0.031], [0.182, 0.031], [0.186, 0.029], [0.186, 0.0238]], 40),
    // 抱箍的开口凸耳
    ...both((s) => [box([-0.036, 0.168, s * 0.0065], [0.02, 0.026, 0.006], 0.002)]),
  ]);
});
const damperPin = { f: once(() => merge([...pin(0, 0, 0, 0.0275, 0.006)])), r: once(() => merge([...pin(0, 0, 0, 0.036, 0.006), ...pin(-0.039, 0.168, 0, 0.0095, 0.0032)])) };
const damperBush = once(() => rod([0, 0, -0.0205], [0, 0, 0.0205], 0.0128, 0.0128, 28));
const damperRod = { f: once(() => rod([0, -0.405, 0], [0, 0.022, 0], 0.0085, 0.0085, 24)), r: once(() => rod([0, -0.335, 0], [0, 0.022, 0], 0.0085, 0.0085, 24)) };
const springSeat = once(() => merge([
  lathe([[-TOP_SEAT - 0.01, 0.0286], [-TOP_SEAT, 0.0292], [-TOP_SEAT, 0.0535], [-TOP_SEAT + 0.006, 0.0535], [-0.03, 0.03], [-0.024, 0.026], [-0.024, 0.0083]], 48),
]));
const bumpStop = once(() => lathe([[-0.1, 0.0083], [-0.099, 0.0155], [-0.096, 0.0175], [-0.09, 0.0155], [-0.08, 0.021], [-0.072, 0.017], [-0.06, 0.023], [-0.03, 0.024], [-0.026, 0.0083]], 32));
const topNut = once(() => bolt([0, 0.012, 0], [0, 1, 0], 0.0095));

/* ---------- 转向节和轮毂 ---------- */
/** 以下零件按轮距 1.52 m 的位置写成，整体外移到 GT3 的宽度 */
const KNUCKLE = 0.06, TX = TIE.outer[0] - KNUCKLE;
const upright = once(() => merge([
  rod([0.6655, 0.2, 0], [0.682, 0.296, 0], 0.012, 0.025, 28),
  rod([0.682, 0.364, 0], [0.6355, 0.468, 0], 0.025, 0.0115, 28),
  sleeve(0, 0, 0, 0.022, 0.034, 0.05).rotateY(Math.PI / 2).translate(0.676, 0.33, 0),
  // 转向臂：伸到拉杆球头上方，球销从下往上穿入
  rod([0.672, 0.292, -0.028], [0.634, 0.274, -0.128], 0.015, 0.0105),
  rod([TX, 0.266, TIE.outer[2]], [TX, 0.283, TIE.outer[2]], 0.0145, 0.0135, 28),
  // 卡钳支架
  rod([0.68, 0.36, 0.034], [0.682, 0.374, 0.118], 0.0115, 0.0095),
  rod([0.68, 0.3, 0.034], [0.682, 0.286, 0.118], 0.0115, 0.0095),
]).translate(KNUCKLE, 0, 0));
const bearing = once(() => lathe([[-0.0225, 0.0185], [-0.0225, 0.0335], [-0.019, 0.0345], [0.019, 0.0345], [0.0225, 0.0335], [0.0225, 0.0185]], 48)
  .rotateZ(-Math.PI / 2).translate(0.676 + KNUCKLE, 0.33, 0));
/** 轮毂轴：穿过轴承，法兰托住制动盘和轮圈 */
const hubAxle = once(() => lathe([
  [0.646, 0.0001], [0.646, 0.019], [0.7, 0.019], [0.702, 0.03], [0.738, 0.034], [0.74, 0.066], [0.7484, 0.066], [0.7484, 0.0302], [0.76, 0.0302], [0.76, 0.0001],
], 48).rotateZ(-Math.PI / 2).translate(KNUCKLE, 0.33, 0));

/* ---------- 转向拉杆 / 束角拉杆 ---------- */
/** 球后面有一段细颈，给球头留出摆动空间 */
const tieInner = once(() => merge([ball([0, 0, 0], 0.0125), rod([0, 0, 0], [0, 0.026, 0], 0.0048, 0.0048, 20), rod([0, 0.022, 0], [0, 0.03, 0], 0.0105, 0.0105, 6)]));
const tieMid = once(() => new THREE.CylinderGeometry(0.0075, 0.0075, 1, 24).translate(0, 0.5, 0));
const tieOuter = once(() => merge([
  rod([0, -0.078, 0], [0, -0.064, 0], 0.0105, 0.0105, 6),
  rod([0, -0.066, 0], [0, -0.01, 0], 0.0095, 0.012, 24), ball([0, 0, 0], 0.0165),
]));
const tieStud = once(() => merge([
  rod(TIE.outer, [TIE.outer[0], 0.284, TIE.outer[2]], 0.0085, 0.0065, 20), bolt([TIE.outer[0], 0.283, TIE.outer[2]], [0, 1, 0], 0.0085),
]));
/** 齿条：从壳里伸出来，端头抱住拉杆内球头 */
const rackBar = once(() => merge([rod([0.1, TIE.inner[1], TIE.inner[2]], [0.318, TIE.inner[1], TIE.inner[2]], 0.0095, 0.0095, 24),
  lathe([[-0.018, 0.0001], [-0.016, 0.0145], [0, 0.0155], [0.004, 0.0145], [0.006, 0.0102]], 28).rotateZ(-Math.PI / 2).translate(...TIE.inner)]));
const rackBoot = once(() => bellows([0, 0, 0], [1, 0, 0], 0.027, 0.0078, 8));

/* ---------- 半轴 ---------- */
const shaftMid = once(() => new THREE.CylinderGeometry(0.0125, 0.0125, 1, 24).translate(0, 0.5, 0));
const cvInner = once(() => bellows([0, 0.004, 0], [0, 0.085, 0], 0.043, 0.0123, 5));
const cvOuter = once(() => bellows([0, -0.004, 0], [0, -0.062, 0], 0.036, 0.0123, 4));
const cvCup = once(() => lathe([[0.624, 0.0001], [0.624, 0.036], [0.627, 0.038], [0.64, 0.038], [0.647, 0.022], [0.647, 0.0001]], 40)
  .rotateZ(-Math.PI / 2).translate(KNUCKLE, 0.33, 0));

/** 一个车轮周围的悬挂零件（右侧），不含车轮和制动 */
export const cornerParts = (axle: Axle): CornerPart[] => [
  { name: "下叉臂", frame: "lower", geo: lowerArms[axle], mat: "forged" },
  { name: "下叉臂衬套", frame: "lower", geo: lowerBush, mat: "rubber" },
  { name: "下叉臂销轴", frame: "lower", geo: lowerPins, mat: "zinc" },
  { name: "上叉臂", frame: "upper", geo: upperArm, mat: "forged", part: "upperArm" },
  { name: "上叉臂衬套", frame: "upper", geo: upperBush, mat: "rubber" },
  { name: "上叉臂销轴", frame: "upper", geo: upperPins, mat: "zinc" },
  { name: "下球头", frame: "lower", geo: lowerBall, mat: "zinc" },
  { name: "下球头防尘套", frame: "lower", geo: lowerBoot, mat: "rubber" },
  { name: "上球头", frame: "upper", geo: upperBall, mat: "zinc" },
  { name: "上球头防尘套", frame: "upper", geo: upperBoot, mat: "rubber" },
  { name: "减振器筒", frame: "damper", geo: damper[axle].body, mat: "painted", part: "damper" },
  { name: "弹簧下座", frame: "damper", geo: damper[axle].collars, mat: "forged" },
  { name: "减振器下销", frame: "damper", geo: damperPin[axle], mat: "zinc" },
  ...(axle === "f"
    ? [{ name: "减振器衬套", frame: "damper", geo: damperBush, mat: "rubber" } as const]
    : [{ name: "减振器叉", frame: "damper", geo: damperFork, mat: "forged", part: "damper" } as const]),
  { name: "减振器活塞杆", frame: "damperTop", geo: damperRod[axle], mat: "steel", part: "damper" },
  { name: "缓冲块", frame: "damperTop", geo: bumpStop, mat: "rubber", part: "damper" },
  { name: "弹簧上座", frame: "damperTop", geo: springSeat, mat: "cast" },
  { name: "活塞杆螺母", frame: "damperTop", geo: topNut, mat: "zinc" },
  { name: "转向节", frame: "knuckle", geo: upright, mat: "cast" },
  { name: "轮毂轴承", frame: "knuckle", geo: bearing, mat: "steel" },
  { name: "拉杆内球头", frame: "tie", geo: tieInner, mat: "zinc" },
  { name: "拉杆", frame: "tieMid", geo: tieMid, mat: "steel", part: "tieRod" },
  { name: "拉杆外球头", frame: "tieEnd", geo: tieOuter, mat: "forged" },
  { name: "拉杆球销", frame: "knuckle", geo: tieStud, mat: "zinc" },
  ...(axle === "f" ? [{ name: "齿条", frame: "rack", geo: rackBar, mat: "steel" } as const, { name: "齿条防尘套", frame: "rackBoot", geo: rackBoot, mat: "rubber" } as const] : ([
    { name: "半轴", frame: "shaftMid", geo: shaftMid, mat: "steel" },
    { name: "半轴内防尘套", frame: "shaft", geo: cvInner, mat: "rubber" },
    { name: "半轴外防尘套", frame: "shaftEnd", geo: cvOuter, mat: "rubber" },
    { name: "半轴外球笼", frame: "knuckle", geo: cvCup, mat: "steel" },
  ] as const)),
];
const lowerArms = { f: lowerArm("f"), r: lowerArm("r") };
const lowerBush = armBush("lower"), upperBush = armBush("upper");
const lowerPins = armPins("lower"), upperPins = armPins("upper");
/** 轮毂轴随车轮自转，由 Wheel 画在自转组里；这里导出给它和测试用 */
export { hubAxle };

/* ---------- 车身一侧 ---------- */
const RAIL = { x: 0.225, y: 0.165, w: 0.046, h: 0.044 };
const RAIL_TOP = RAIL.y + RAIL.h / 2;

/** 副车架：纵梁、横梁、叉臂支座、减振器塔、防倾杆座 */
const subframe = (axle: Axle) => once(() => {
  const top = DAMPER.top[axle];
  const lean = Math.atan2(DAMPER.low[0] - top[0], top[1] - DAMPER.low[1]);
  const L = EAR.lower, U = EAR.upper;
  return merge([
    ...([-0.215, 0.215] as const).map((z) => box([0, RAIL.y, z], [0.46, 0.042, 0.046], 0.012)),
    // 防倾杆座梁
    box([0, BAR.y - 0.066, BAR.z], [0.78, 0.034, 0.046], 0.012),
    ...both((s) => [
      box([s * RAIL.x, RAIL.y, 0], [RAIL.w, RAIL.h, 0.49], 0.012),
      ...both((z) => [
        // 下叉臂支座耳板，焊在纵梁外侧
        ...both((k) => [box([s * 0.283, LOWER.inner[1], z * LOWER.spread + k * (L.at + L.t / 2)], [0.078, 0.05, L.t], 0.003)]),
        // 塔架：纵梁 → 上叉臂支座 → 减振器塔顶
        rod([s * 0.232, 0.182, z * 0.228], [s * 0.376, 0.468, z * UPPER.spread], 0.0135, 0.012),
        rod([s * 0.376, 0.462, z * UPPER.spread], [s * (top[0] - 0.052), top[1] - 0.004, z * 0.05], 0.012, 0.0105),
        ball([s * 0.376, 0.465, z * UPPER.spread], 0.0138),
        ...both((k) => [box([s * 0.409, UPPER.inner[1], z * UPPER.spread + k * (U.at + U.t / 2)], [0.05, 0.036, U.t], 0.0025)]),
        box([s * 0.387, UPPER.inner[1], z * UPPER.spread], [0.01, 0.036, (U.at + U.t) * 2], 0.003),
      ]),
      // 塔顶板：减振器从中孔穿出
      lathe([[0, 0.022], [0, 0.066], [0.01, 0.066], [0.01, 0.022], [0, 0.022]], 48).rotateZ(s * lean).translate(s * top[0], top[1], 0),
      // 防倾杆座：斜撑和托板
      rod([s * 0.238, 0.178, 0.232], [s * 0.322, BAR.y - 0.062, BAR.z - 0.006], 0.015, 0.0135),
      box([s * BAR.mount, BAR.y - 0.0525, BAR.z], [0.06, 0.017, 0.156], 0.004),
    ]),
    // 后轴：差速器横梁和束角拉杆支座
    ...(axle === "r" ? [
      box([0, RAIL.y, -0.05], [0.46, 0.04, 0.044], 0.012),
      ...both((s) => [
        box([s * 0.246, 0.214, TIE.inner[2]], [0.02, 0.078, 0.034], 0.004),
        rod([s * 0.25, TIE.inner[1], TIE.inner[2]], [s * 0.312, TIE.inner[1], TIE.inner[2]], 0.0135, 0.0105),
        lathe([[-0.02, 0.0095], [-0.016, 0.0155], [0, 0.017], [0.004, 0.0155], [0.006, 0.0102]], 32)
          .rotateZ(-s * Math.PI / 2).translate(s * TIE.inner[0], TIE.inner[1], TIE.inner[2]),
      ]),
    ] : both((s) => [box([s * 0.1, 0.203, -0.186], [0.036, 0.05, 0.05], 0.006)])),
  ]);
});
const topRubber = (axle: Axle) => once(() => {
  const top = DAMPER.top[axle], lean = Math.atan2(DAMPER.low[0] - top[0], top[1] - DAMPER.low[1]);
  return merge(both((s) => [
    lathe([[-0.026, 0.0083], [-0.026, 0.021], [-0.006, 0.0235], [0.0105, 0.0225], [0.0125, 0.02], [0.0125, 0.0083]], 40)
      .rotateZ(s * lean).translate(s * top[0], top[1], 0)]));
});
const topBolts = (axle: Axle) => once(() => {
  const top = DAMPER.top[axle], lean = Math.atan2(DAMPER.low[0] - top[0], top[1] - DAMPER.low[1]);
  return merge(both((s) => [0, 1, 2].map((i) => {
    const a = (i / 3) * Math.PI * 2 + (s > 0 ? Math.PI : 0);
    return bolt([Math.cos(a) * 0.05, 0.0098, Math.sin(a) * 0.05], [0, 1, 0], 0.0065)
      .rotateZ(s * lean).translate(s * top[0], top[1], 0);
  })));
});

/** 电动助力转向机：齿条壳、小齿轮壳、并排的助力电机 */
const [, RY, RZ] = TIE.inner;
const rack = once(() => merge([
  rod([-0.22, RY, RZ], [0.22, RY, RZ], 0.0205, 0.0205, 32),
  ...both((s) => [rod([s * 0.208, RY, RZ], [s * 0.223, RY, RZ], 0.0245, 0.0245, 32), rod([s * 0.082, RY, RZ], [s * 0.118, RY, RZ], 0.0265, 0.0265, 32)]),
  rod([-0.035, RY - 0.012, RZ + 0.004], [-0.05, RY + 0.075, RZ + 0.028], 0.0265, 0.021, 28),
  rod([-0.05, RY + 0.073, RZ + 0.0275], [-0.0515, RY + 0.083, RZ + 0.0302], 0.027, 0.027, 28),
  // 电机和减速壳
  box([0.052, RY + 0.022, RZ - 0.018], [0.03, 0.08, 0.07], 0.012),
  rod([0.05, RY + 0.045, RZ - 0.032], [-0.035, RY + 0.045, RZ - 0.032], 0.0235, 0.0235, 36),
]));
const rackBolts = once(() => merge([
  ...both((s) => [-0.0125, 0.0125].map((d) => bolt([s * 0.1 + d, RY - 0.007, RZ - 0.0555], [0, 0, -1], 0.0048))),
  ...[0, 1, 2].map((i) => {
    const a = (i / 3) * Math.PI * 2;
    return bolt([-0.0515 + Math.cos(a) * 0.02, RY + 0.078, RZ + 0.0287 + Math.sin(a) * 0.02], [0, 1, 0], 0.0038);
  }),
]));

/** 差速器：主减速器壳、散热后盖、两侧输出法兰 */
const diff = once(() => merge([
  ball([0, 0, 0], 0.1).applyMatrix4(new THREE.Matrix4().makeScale(0.94, 0.9, 1)).translate(0, 0.33, 0.004),
  rod([-0.14, 0.33, 0], [0.14, 0.33, 0], 0.05, 0.05, 40),
  rod([0, 0.33, -0.065], [0, 0.33, -0.18], 0.066, 0.036, 36),
  rod([0, 0.33, 0.07], [0, 0.33, 0.1], 0.086, 0.083, 40),
  ...Array.from({ length: 7 }, (_, i) => box([0, 0.33 + (i - 3) * 0.019, 0.108], [i % 6 ? 0.13 : 0.1, 0.0045, 0.03], 0.002)),
  ...both((s) => [rod([s * 0.138, 0.33, 0], [s * 0.1625, 0.33, 0], 0.044, 0.044, 36), box([s * 0.07, 0.236, -0.05], [0.034, 0.075, 0.04], 0.008)]),
  // 后吊耳落在后横梁上
  box([0, 0.232, 0.16], [0.05, 0.03, 0.13], 0.008), box([0, 0.206, 0.214], [0.05, 0.05, 0.036], 0.006),
]));
const diffRubber = once(() => merge([
  ...both((s) => [rod([s * 0.07, RAIL_TOP - 0.004, -0.05], [s * 0.07, 0.2, -0.05], 0.021, 0.021, 28)]),
]));
const diffBolts = once(() => merge([
  ...Array.from({ length: 10 }, (_, i) => {
    const a = ((i + 0.5) / 10) * Math.PI * 2;
    return bolt([Math.cos(a) * 0.076, 0.33 + Math.sin(a) * 0.076, 0.0995], [0, 0, 1], 0.005);
  }),
]));

/* 动力总成：发动机在前轴之后，变速箱、传动轴一直连到差速器 */
const CRANK_Y = 0.335;
const engine = once(() => merge([
  box([0, 0.25, -0.53], [0.24, 0.09, 0.42], 0.018), box([0, 0.4, -0.53], [0.29, 0.24, 0.45], 0.014),
  ...both((s) => Array.from({ length: 5 }, (_, i) => box([s * 0.146, 0.4, -0.7 + i * 0.085], [0.014, 0.2, 0.014], 0.004))),
  box([0, 0.565, -0.53], [0.25, 0.1, 0.43], 0.012), box([0, 0.36, -0.762], [0.22, 0.3, 0.022], 0.008),
  // 进气歧管
  ...[0, 1, 2, 3].map((i) => rod([-0.118, 0.575, -0.69 + i * 0.105], [-0.232, 0.63, -0.69 + i * 0.105], 0.0185, 0.0185, 20)),
  rod([-0.238, 0.635, -0.75], [-0.238, 0.635, -0.33], 0.037, 0.037, 28),
  rod([-0.238, 0.635, -0.75], [-0.238, 0.635, -0.79], 0.028, 0.03, 28),
  // 支承臂
  ...both((s) => [box([s * 0.192, 0.27, -0.53], [0.12, 0.09, 0.07], 0.01)]),
]));
const cover = once(() => merge([
  box([0, 0.642, -0.53], [0.225, 0.06, 0.41], 0.016),
  ...[-0.05, 0.05].map((x) => box([x, 0.672, -0.53], [0.055, 0.012, 0.37], 0.005)),
]));
const pulleys = once(() => merge([
  lathe([[0, 0.0001], [0, 0.056], [0.004, 0.06], [0.009, 0.052], [0.014, 0.06], [0.018, 0.056], [0.02, 0.03], [0.02, 0.0001]], 40)
    .rotateX(-Math.PI / 2).translate(0, CRANK_Y, -0.771),
  ...[-0.05, 0.05].map((x) => rod([x, 0.51, -0.771], [x, 0.51, -0.785], 0.036, 0.036, 36)),
]));
const gearbox = once(() => merge([
  rod([0, CRANK_Y, -0.31], [0, CRANK_Y, -0.285], 0.148, 0.148, 48),
  rod([0, CRANK_Y, -0.286], [0, CRANK_Y, -0.13], 0.143, 0.092, 48),
  rod([0, CRANK_Y, -0.135], [0, CRANK_Y, 0.2], 0.092, 0.084, 8),
  ...Array.from({ length: 5 }, (_, i) => rod([0, CRANK_Y, -0.1 + i * 0.065], [0, CRANK_Y, -0.088 + i * 0.065], 0.1, 0.1, 8)),
  rod([0, CRANK_Y, 0.195], [0, CRANK_Y, 0.36], 0.07, 0.042, 32),
  rod([0, CRANK_Y, 0.35], [0, CRANK_Y, 0.385], 0.034, 0.034, 32),
  box([0, 0.252, 0.13], [0.07, 0.04, 0.05], 0.008),
]));
/** 传动轴：两端十字轴万向节 */
const REAR_FLANGE = AXLE_Z.r - 0.18;
const propshaft = once(() => {
  const y0 = CRANK_Y, y1 = 0.33, a = 0.384, b = REAR_FLANGE + 0.001;
  const joint = (z: number, y: number, s: 1 | -1): Geo[] => [
    ...both((k) => [box([k * 0.029, y, z - s * 0.012], [0.01, 0.026, 0.046], 0.003), box([0, y + k * 0.029, z + s * 0.012], [0.026, 0.01, 0.046], 0.003)]),
    rod([-0.036, y, z], [0.036, y, z], 0.0085, 0.0085, 20), rod([0, y - 0.036, z], [0, y + 0.036, z], 0.0085, 0.0085, 20),
  ];
  return merge([
    rod([0, y0, a - 0.001], [0, y0, a + 0.01], 0.044, 0.044, 36), ...joint(a + 0.036, y0, 1),
    rod([0, y0, a + 0.062], [0, y0, a + 0.09], 0.037, 0.031, 32),
    rod([0, y0, a + 0.088], [0, y1, b - 0.088], 0.031, 0.031, 36),
    rod([0, y1, b - 0.09], [0, y1, b - 0.062], 0.031, 0.037, 32), ...joint(b - 0.036, y1, 1),
    rod([0, y1, b - 0.01], [0, y1, b], 0.046, 0.046, 36),
  ]);
});
/** 连接前后副车架的纵梁，以及变速箱横梁 */
const rails = once(() => {
  const z0 = AXLE_Z.f + 0.235, z1 = AXLE_Z.r - 0.235;
  return merge([
    ...both((s) => [box([s * RAIL.x, RAIL.y, (z0 + z1) / 2], [0.04, 0.038, z1 - z0], 0.01)]),
    box([0, 0.19, 0.13], [0.48, 0.022, 0.06], 0.006), box([0, RAIL.y, 0.72], [0.44, 0.03, 0.05], 0.008),
  ]);
});
const gearboxRubber = once(() => rod([0, 0.198, 0.13], [0, 0.235, 0.13], 0.024, 0.024, 28));
const engineRubber = once(() => merge([
  ...both((s) => [rod([s * 0.225, 0.18, -0.53], [s * 0.225, 0.232, -0.53], 0.0185, 0.0185, 28)]),
]));

/** 随车身侧倾的零件。z 为车辆坐标 */
export const bodyParts: (Part & { z: number })[] = [
  ...(["f", "r"] as const).flatMap((x): (Part & { z: number })[] => [
    { name: `副车架 ${x}`, z: AXLE_Z[x], geo: subframe(x), mat: "painted" },
    { name: `塔顶胶座 ${x}`, z: AXLE_Z[x], geo: topRubber(x), mat: "rubber" },
    { name: `塔顶螺栓 ${x}`, z: AXLE_Z[x], geo: topBolts(x), mat: "zinc" },
  ]),
  { name: "转向机", z: AXLE_Z.f, geo: rack, mat: "cast" },
  { name: "转向机螺栓", z: AXLE_Z.f, geo: rackBolts, mat: "zinc" },
  { name: "差速器", z: AXLE_Z.r, geo: diff, mat: "cast", part: "diff" },
  { name: "差速器胶垫", z: AXLE_Z.r, geo: diffRubber, mat: "rubber" },
  { name: "差速器螺栓", z: AXLE_Z.r, geo: diffBolts, mat: "zinc" },
  { name: "纵梁", z: 0, geo: rails, mat: "painted" },
  { name: "传动轴", z: 0, geo: propshaft, mat: "steel" },
  { name: "变速箱", z: 0, geo: gearbox, mat: "cast", part: "gearbox" },
  { name: "变速箱胶垫", z: 0, geo: gearboxRubber, mat: "rubber" },
  { name: "发动机胶垫", z: 0, geo: engineRubber, mat: "rubber" },
  { name: "发动机", z: 0, geo: engine, mat: "cast", part: "engine" },
  { name: "气门室盖", z: 0, geo: cover, mat: "painted", part: "engine" },
  { name: "皮带轮", z: 0, geo: pulleys, mat: "forged", part: "engine" },
];
/** 特写时可以不画的动力总成 */
export const DRIVETRAIN = new Set(["发动机", "发动机胶垫", "气门室盖", "皮带轮"]);
