import * as THREE from "three";
import type { Axle } from "../engine/index.ts";
import { GT3 } from "../library/index.ts";

type P3 = [number, number, number];

/*
 * 双叉臂悬挂的几何求解。只算位置，不含渲染，测试也用它。
 *
 * 坐标：右侧车轮，x 朝车外，y 向上，-z 朝车头，z 相对轮轴。左侧由父级做 x 镜像。
 * 原则：每根杆的长度固定，两端始终落在球头或销轴上。车身侧倾后，
 * 车轮的位置和外倾由上下叉臂的长度和“轮胎贴地”共同决定。
 */
const { track, wheelbase, frontWeight } = GT3.body.value;
export const WHEEL_R = 0.33;
export const HALF = track / 2;
export const ROLL_AXIS_Y = 0.08;
export const AXLE_Z = { f: -wheelbase * (1 - frontWeight), r: wheelbase * frontWeight };

type XY = readonly [number, number];
/** out 为外侧球头，inner 为车身侧销轴，spread 为前后两个销轴到中线的距离 */
export const LOWER = { out: [0.725, 0.17] as XY, inner: [0.3, 0.17] as XY, spread: 0.17 };
export const UPPER = { out: [0.695, 0.5] as XY, inner: [0.42, 0.47] as XY, spread: 0.125 };
/** 后减振器更长：下端要做成叉形让半轴穿过，行程得从别处补回来 */
export const DAMPER = { low: [0.62, 0.212] as XY, top: { f: [0.505, 0.745] as XY, r: [0.495, 0.81] as XY } };
/** 转向拉杆（后轴为束角拉杆）：inner 在车身侧，outer 在转向节上 */
export const TIE = { inner: [0.33, 0.235, -0.155] as P3, outer: [0.692, 0.245, -0.14] as P3 };
const SHAFT = { inner: [0.158, 0.33, 0] as P3, outer: [0.69, 0.33, 0] as P3 };
const BOOT_X = 0.215;
/** 防倾杆：杆身位置、支座位置、力臂长度、端头到中线的距离 */
const bar = GT3.arb.f.value;
export const BAR = { y: 0.37, z: 0.305, mount: bar.mount, arm: bar.arm, reach: bar.length / 2 };
/** 连杆球头中心：low 固定在下摆臂上，top 与杆端相距 LINK_OUT */
export const LINK_LOW: P3 = [0.624, 0.2, 0.095];
export const LINK_OUT = 0.034;

const length = (a: XY, b: XY) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const LOWER_LEN = length(LOWER.out, LOWER.inner);
export const UPPER_LEN = length(UPPER.out, UPPER.inner);
export const DAMPER_LEN = { f: length(DAMPER.low, DAMPER.top.f), r: length(DAMPER.low, DAMPER.top.r) };
const TIE_LEN = Math.hypot(...TIE.inner.map((v, i) => v - TIE.outer[i]));
export const LINK_LEN = Math.hypot(BAR.reach + LINK_OUT - LINK_LOW[0], BAR.y - LINK_LOW[1], BAR.z - BAR.arm - LINK_LOW[2]);

/** 割线法求根，所有方程都从静止位置出发，几步就收敛 */
function root(f: (x: number) => number, step = 0.01) {
  let x0 = 0, f0 = f(0), x1 = step;
  for (let i = 0; i < 12 && Math.abs(f0) > 1e-9; i++) {
    const f1 = f(x1);
    if (f1 === f0) break;
    const x2 = x1 - (f1 * (x1 - x0)) / (f1 - f0);
    x0 = x1; f0 = f1; x1 = x2;
    if (Math.abs(f0) <= 1e-9) return x0;
  }
  return x0;
}

/** 车身上的点随侧倾转动后的位置。phi > 0 表示车身向 +x 倒 */
function rollPoint(x: number, y: number, phi: number, heave = 0): [number, number] {
  const c = Math.cos(phi), s = Math.sin(phi), h = y - ROLL_AXIS_Y;
  return [x * c + h * s, ROLL_AXIS_Y - x * s + h * c + heave];
}

export interface Corner {
  /** 下球头位置 */
  ball: [number, number];
  /** 车轮外倾：绕 z 轴的转角，负值表示顶部向外 */
  camber: number;
  lower: number;
  upper: number;
  /** 上叉臂此刻多长 m */
  arm: number;
}

/** 车轮外倾为 g 时，两个外球头在哪里 */
function outer(g: number, li: readonly [number, number]) {
  const c = Math.cos(g), s = Math.sin(g);
  // 胎面中心贴地，得到球头高度；下叉臂长度不变，得到球头横向位置
  const y = LOWER.out[1] * c - (HALF - LOWER.out[0]) * s;
  const x = li[0] + Math.sqrt(LOWER_LEN ** 2 - (y - li[1]) ** 2);
  const dx = UPPER.out[0] - LOWER.out[0], dy = UPPER.out[1] - LOWER.out[1];
  return { x, y, ux: x + dx * c - dy * s, uy: y + dx * s + dy * c };
}

/** 车身侧倾 phi、升高 heave 时，叉臂、车轮的平面位置。upper 是上叉臂的长度，调外倾角改的就是它 */
export function solveCorner(phi: number, heave = 0, upper = UPPER_LEN): Corner {
  const li = rollPoint(...LOWER.inner, phi, heave), ui = rollPoint(...UPPER.inner, phi, heave);
  return cornerAt(root((g) => { const p = outer(g, li); return Math.hypot(p.ux - ui[0], p.uy - ui[1]) - upper; }), phi, heave);
}
/** 车轮已经知道倒多少时，叉臂在哪里。上叉臂要多长就多长 */
function cornerAt(camber: number, phi: number, heave: number): Corner {
  const li = rollPoint(...LOWER.inner, phi, heave), ui = rollPoint(...UPPER.inner, phi, heave), p = outer(camber, li);
  return {
    ball: [p.x, p.y], camber,
    lower: Math.atan2(p.y - li[1], p.x - li[0]),
    upper: Math.atan2(p.uy - ui[1], p.ux - ui[0]),
    arm: Math.hypot(p.ux - ui[0], p.uy - ui[1]),
  };
}

/** 防倾杆端头的转角，由连杆长度不变求出 */
export function solveBar(phi: number, corner = solveCorner(phi), heave = 0): number {
  const c = Math.cos(corner.lower), s = Math.sin(corner.lower);
  const dx = LINK_LOW[0] - LOWER.out[0], dy = LINK_LOW[1] - LOWER.out[1];
  const lx = corner.ball[0] + dx * c - dy * s, ly = corner.ball[1] + dx * s + dy * c;
  return root((a) => {
    const [x, y] = rollPoint(BAR.reach + LINK_OUT, BAR.y + BAR.arm * Math.sin(a), phi, heave);
    return Math.hypot(x - lx, y - ly, BAR.z - BAR.arm * Math.cos(a) - LINK_LOW[2]) - LINK_LEN;
  });
}

/**
 * 每个零件挂在一个坐标系上：
 * body 车身；lower / upper 叉臂，原点在外球头；knuckle 转向节，坐标与静止时的车身坐标一致；
 * 其余是两端相连的杆件，+y 从起点指向终点，结尾为 Mid 的在长度方向归一化。
 */
const FRAMES = [
  "body", "lower", "upper", "knuckle", "damper", "damperTop", "spring",
  "tie", "tieMid", "tieEnd", "rack", "rackBoot", "shaft", "shaftMid", "shaftEnd", "link", "linkMid", "linkEnd",
] as const;
export type FrameId = (typeof FRAMES)[number];
/** bar 是防倾杆端头的转角 rad */
export type Frames = Record<FrameId, THREE.Matrix4> & { bar: number };
export const newFrames = () =>
  ({ ...Object.fromEntries(FRAMES.map((f) => [f, new THREE.Matrix4()])), bar: 0 }) as Frames;

/** 弹簧下座到减振器下销的距离。后轴要给半轴让出叉形空间，所以更高 */
export const PERCH = { f: 0.176, r: 0.238 };
export const TOP_SEAT = 0.058;

const UP = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), ONE = new THREE.Vector3(1, 1, 1);
const KING = new THREE.Vector3(UPPER.out[0] - LOWER.out[0], UPPER.out[1] - LOWER.out[1], 0).normalize();
const vec = (p: P3) => new THREE.Vector3(...p);
const tmp = new THREE.Matrix4(), tilt = new THREE.Quaternion(), turn = new THREE.Quaternion();

/** 杆件坐标系：原点在 p，+y 指向 q */
function span(p: THREE.Vector3, q: THREE.Vector3, whole: THREE.Matrix4, mid: THREE.Matrix4, end: THREE.Matrix4, from: number, to: number) {
  const d = q.clone().sub(p), len = d.length();
  const r = new THREE.Quaternion().setFromUnitVectors(UP, d.divideScalar(len));
  whole.compose(p, r, ONE);
  end.compose(q, r, ONE);
  mid.compose(p.clone().addScaledVector(d, from), r, new THREE.Vector3(1, len - from - to, 1));
}

/** 把车轮放到位：外倾由上叉臂定，再绕主销转 a */
const placeKnuckle = (m: THREE.Matrix4, ball: readonly [number, number], camber: number, a: number) => m
  .compose(new THREE.Vector3(...ball, 0), tilt.setFromAxisAngle(Z, camber).multiply(turn.setFromAxisAngle(KING, a)), ONE)
  .multiply(tmp.makeTranslation(-LOWER.out[0], -LOWER.out[1], 0));

/** 四轮定位：调外倾角改上叉臂的长度，调束角改拉杆的长度 */
export interface Alignment { upper: number; tie: number }
const STOCK: Alignment = { upper: UPPER_LEN, tie: TIE_LEN };
/** 停在平地上、底板比参考车高 height 米时，要外倾 camber、束角 toe（rad，正负同 AxleModel），两根杆各多长 */
export function align(camber: number, toe: number, height = 0): Alignment {
  const li = rollPoint(...LOWER.inner, 0, height), ui = rollPoint(...UPPER.inner, 0, height), p = outer(camber, li);
  const q = vec(TIE.outer).applyMatrix4(placeKnuckle(new THREE.Matrix4(), [p.x, p.y], camber, toe));
  return { upper: Math.hypot(p.ux - ui[0], p.uy - ui[1]), tie: Math.hypot(q.x - TIE.inner[0], q.y - TIE.inner[1] - height, q.z - TIE.inner[2]) };
}

/**
 * 车轮的朝向由算出来的结果直接给定，不由杆长推出来。lean 是顶部朝车身中线倒多少 rad，相对路面；pitch 是整车点头多少 rad。
 * 画面把侧倾放大了几倍，杆长不变的话车轮会跟着多倒几倍，看上去正好倒向另一边，所以改由上叉臂和后束角拉杆伸缩来凑
 */
export interface Held { lean: number; pitch: number }
const X = new THREE.Vector3(1, 0, 0);
/** 车轮绕主销转了 steer、整车点头 pitch 以后，要相对路面倒 lean，绕 z 轴该转多少 */
function tiltFor({ lean, pitch }: Held, steer: number) {
  // 车轮轴线先绕主销转，再绕 z 轴转 g，最后跟着整车点头。它朝上抬多少，就是车轮倒多少
  const a = X.clone().applyAxisAngle(KING, steer);
  return Math.asin((Math.sin(lean) + a.z * Math.sin(pitch)) / Math.cos(pitch) / Math.hypot(a.x, a.y)) - Math.atan2(a.y, a.x);
}

/**
 * 求出一个车轮周围全部坐标系。steer 为绕主销的转角，后轴只在给了 held 时才用它。
 * heave 是车身比参考车高多少 m，从这个车轮的接地点量起：车轮往上收就是负的。
 * 车身点头不在这里：叉臂的销轴固定在车身上，所以车轮和悬挂整个跟着车身点头，由父级一起转
 */
export function solveFrames(axle: Axle, phi: number, steer: number, out: Frames, heave = 0, fit: Alignment = STOCK, held?: Held): Frames {
  const c = held ? cornerAt(tiltFor(held, steer), phi, heave) : solveCorner(phi, heave, fit.upper);
  const flat = (m: THREE.Matrix4, x: number, y: number, a: number) =>
    m.makeRotationZ(a).setPosition(x, y, 0);
  out.body.makeRotationZ(-phi).setPosition(0, ROLL_AXIS_Y + heave, 0).multiply(tmp.makeTranslation(0, -ROLL_AXIS_Y, 0));
  flat(out.lower, ...c.ball, c.lower);
  const up = rollPoint(...UPPER.inner, phi, heave);
  // 上叉臂的长度可调，画面上沿杆长方向略微伸缩
  flat(out.upper, up[0] + c.arm * Math.cos(c.upper), up[1] + c.arm * Math.sin(c.upper), c.upper)
    .multiply(tmp.makeScale(c.arm / UPPER_LEN, 1, 1));

  const place = (a: number) => placeKnuckle(out.knuckle, c.ball, c.camber, a);
  // 拉杆长度固定时，内球头相对静止位置要横移多少
  const toBody = out.body.clone().invert();
  const slide = () => {
    const q = vec(TIE.outer).applyMatrix4(out.knuckle).applyMatrix4(toBody);
    return q.x - Math.sqrt(fit.tie ** 2 - (q.y - TIE.inner[1]) ** 2 - (q.z - TIE.inner[2]) ** 2) - TIE.inner[0];
  };
  // 前轴：齿条带着内球头横移。后轴：内球头固定，车轮自己转出一点束角
  if (axle === "r" && !held) steer = root((a) => { place(a); return slide(); });
  place(steer);
  const d = axle === "f" ? slide() : 0;

  const inBody = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(out.body);
  const inKnuckle = (p: P3) => vec(p).applyMatrix4(out.knuckle);
  const inLower = (p: P3) => new THREE.Vector3(p[0] - LOWER.out[0], p[1] - LOWER.out[1], p[2]).applyMatrix4(out.lower);

  span(inBody(TIE.inner[0] + d, TIE.inner[1], TIE.inner[2]), inKnuckle(TIE.outer), out.tie, out.tieMid, out.tieEnd, 0.024, 0.06);
  out.rack.copy(out.body).multiply(tmp.makeTranslation(d, 0, 0));
  // 齿条防尘套：一头卡在齿条壳上，一头跟着内球头伸缩
  out.rackBoot.copy(out.body).multiply(tmp.makeTranslation(BOOT_X, TIE.inner[1], TIE.inner[2]))
    .multiply(tmp.makeScale(TIE.inner[0] + d + 0.024 - BOOT_X, 1, 1));
  span(inLower([...DAMPER.low, 0]), inBody(...DAMPER.top[axle], 0), out.damper, out.spring, out.damperTop, PERCH[axle], TOP_SEAT);
  // 弹簧只移动不缩放，长度由 springLength 给出
  out.spring.copy(out.damper).multiply(tmp.makeTranslation(0, PERCH[axle], 0));
  span(inBody(...SHAFT.inner), inKnuckle(SHAFT.outer), out.shaft, out.shaftMid, out.shaftEnd, 0.02, 0.01);
  const a = (out.bar = solveBar(phi, c, heave));
  span(inLower(LINK_LOW),
    inBody(BAR.reach + LINK_OUT, BAR.y + BAR.arm * Math.sin(a), BAR.z - BAR.arm * Math.cos(a)),
    out.link, out.linkMid, out.linkEnd, 0.02, 0.02);
  return out;
}

/** 弹簧此刻的长度 m */
export function springLength(axle: Axle, f: Frames) {
  const a = f.damper.elements, b = f.damperTop.elements;
  return Math.hypot(b[12] - a[12], b[13] - a[13], b[14] - a[14]) - PERCH[axle] - TOP_SEAT;
}

/** 减振器长度，用来求运动比 */
function damperLength(axle: Axle, phi: number, heave = 0) {
  const c = solveCorner(phi, heave), cs = Math.cos(c.lower), sn = Math.sin(c.lower);
  const dx = DAMPER.low[0] - LOWER.out[0], dy = DAMPER.low[1] - LOWER.out[1];
  const top = rollPoint(...DAMPER.top[axle], phi, heave);
  return Math.hypot(c.ball[0] + dx * cs - dy * sn - top[0], c.ball[1] + dx * sn + dy * cs - top[1]);
}
const H = 1e-4;
/** 运动比 = 车轮行程 / 弹簧行程（OptimumG 的定义） */
export const MOTION_RATIO = Object.fromEntries((["f", "r"] as const).map((x) =>
  [x, (2 * H) / (damperLength(x, 0, H) - damperLength(x, 0, -H))])) as Record<Axle, number>;
/** 车身每侧倾 1 rad，防倾杆端头相对杆轴移动多少米 */
export const ARB_TRAVEL = (BAR.arm * (solveBar(H) - solveBar(-H))) / (2 * H);
/** 车轮每向上收 1 m，外倾角增加多少 rad（顶部朝车身中线倒为正）。车身下沉和车轮上收是一回事 */
export const CAMBER_GAIN = (solveCorner(0, -H).camber - solveCorner(0, H).camber) / (2 * H);
