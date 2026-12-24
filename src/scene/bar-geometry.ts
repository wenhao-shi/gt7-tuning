import * as THREE from "three";
import { ARB, arbState, bladeAngle } from "../components/arb.ts";
import { ball, bellows, bolt, box, lathe, merge, once, rod } from "./geometry.ts";
import { BAR, LINK_OUT, type AxleId, type FrameId } from "../physics/linkage.ts";
import type { MaterialId } from "./materials.ts";
import { C } from "./palette.ts";

const REACH = BAR.reach, ARM = BAR.arm, RAD = 28, RINGS = 48;
/** 刀片从夹头伸出到端头之间的范围，沿力臂方向 */
const ROOT = 0.03, TIP = ARM - 0.014;

/**
 * 端头总转角 → 管端转角 + 刀片弯曲角。比例来自零件的柔度计算，
 * 所以软档时看到的主要是刀片在弯，硬档时主要是管在扭。
 */
export function splitAngle(axle: AxleId, step: number, total: number) {
  const root = total * arbState(axle, step, 1e-3).tubeShare;
  return { root, bend: total - root };
}

/** 扭力管：每个顶点按所在位置在左右端转角之间插值。白线用来看出扭转 */
export function buildTube(axle: AxleId, color: string) {
  const r = ARB[axle].od / 2, half = REACH - 0.004;
  const n = (RINGS + 1) * RAD, rest = new Float32Array(n * 3), restN = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const base = new THREE.Color(color), light = new THREE.Color(C.text);
  for (let i = 0; i <= RINGS; i++) for (let j = 0; j < RAD; j++) {
    const a = (j / RAD) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), o = (i * RAD + j) * 3;
    rest.set([-half + (2 * half * i) / RINGS, c * r, s * r], o);
    restN.set([0, c, s], o);
    (j % 7 < 1 ? light : base).toArray(col, o);
  }
  const idx: number[] = [];
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < RAD; j++) {
    const k = (j + 1) % RAD, a = i * RAD, b = a + RAD;
    idx.push(a + j, a + k, b + j, a + k, b + k, b + j);
  }
  for (let j = 1; j < RAD - 1; j++) idx.push(0, j + 1, j, RINGS * RAD, RINGS * RAD + j, RINGS * RAD + j + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(rest.slice(), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("normal", new THREE.BufferAttribute(restN.slice(), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1);
  const twist = (left: number, right: number) => {
    const p = g.attributes.position as THREE.BufferAttribute, m = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i <= RINGS; i++) {
      const a = left + ((right - left) * i) / RINGS, c = Math.cos(a), s = Math.sin(a);
      for (let j = 0; j < RAD; j++) {
        const v = i * RAD + j, o = v * 3;
        p.setXYZ(v, rest[o], rest[o + 1] * c - rest[o + 2] * s, rest[o + 1] * s + rest[o + 2] * c);
        m.setXYZ(v, 0, restN[o + 1] * c - restN[o + 2] * s, restN[o + 1] * s + restN[o + 2] * c);
      }
    }
    p.needsUpdate = m.needsUpdate = true;
  };
  return { g, twist };
}

/** 刀片：绕自身长轴转到档位角度，受力时按悬臂梁弯曲。坐标系固定在管端 */
export function buildBlade(axle: AxleId, step: number) {
  const s = ARB[axle], q = bladeAngle(axle, step), N = 18;
  const g = new THREE.BoxGeometry(1, 1, 1, 1, 1, N).toNonIndexed();
  const pos = g.attributes.position as THREE.BufferAttribute;
  const rest = Array.from({ length: pos.count }, (_, i) => {
    const u = 0.5 - pos.getZ(i), along = ROOT - 0.005 + u * (TIP - ROOT + 0.009);
    // 中段宽，两头收窄成圆柄；宽面平放时朝上
    const w = s.width * (1 - 0.3 * u) * (0.62 + 0.38 * Math.min(1, u * 8, (1 - u) * 10)), t = s.thick;
    const x = pos.getX(i) * w, y = pos.getY(i) * t;
    return [x * Math.cos(q) + y * Math.sin(q), -x * Math.sin(q) + y * Math.cos(q), along] as const;
  });
  g.setIndex(Array.from({ length: pos.count }, (_, i) => i));
  const bend = (angle: number) => {
    const tip = ARM * Math.sin(angle), shrink = Math.cos(angle);
    rest.forEach(([x, y, z], i) => {
      const u = z / ARM;
      const slope = (tip / ARM) * (3 * u - 1.5 * u * u);
      pos.setXYZ(i, x, y + (tip * (3 * u * u - u ** 3)) / 2, -z * shrink + y * slope);
    });
    pos.needsUpdate = true;
    g.computeVertexNormals();
  };
  bend(0);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0.4);
  return { g, bend };
}
/** 刀片尖端相对管端的位置和倾角 */
export const tipMatrix = (bend: number, out = new THREE.Matrix4()) =>
  out.makeRotationX((1.5 * ARM * Math.sin(bend)) / ARM).setPosition(0, ARM * Math.sin(bend), -ARM * Math.cos(bend));

/** 夹头：夹紧在花键管端，前面的圆座托住刀片柄。刻度盘用来读档位 */
export const barHub = (axle: AxleId) => hubs[axle]();
const hubs = Object.fromEntries((["f", "r"] as const).map((axle) => [axle, once(() => {
  const r = ARB[axle].od / 2;
  return merge([
    rod([-0.017, 0, 0], [0.017, 0, 0], r + 0.009, r + 0.009, 40),
    rod([0, 0, 0], [0, 0, -ROOT - 0.004], 0.0165, 0.0165, 36),
    // 抱箍开口与锁紧螺栓
    box([0, 0, r + 0.013], [0.028, 0.02, 0.018], 0.003), bolt([0, 0.0098, r + 0.014], [0, 1, 0], 0.0045), bolt([0, -0.0098, r + 0.014], [0, -1, 0], 0.0045),
  ]);
})])) as Record<AxleId, () => THREE.BufferGeometry>;
/** 刀片尖端的关节座，连杆球销横穿它 */
const EYE_HALF = 0.0095;
export const barEye = once(() => merge([
  rod([-EYE_HALF, 0, 0], [EYE_HALF, 0, 0], 0.0145, 0.0145, 32), rod([0, 0, 0.006], [0, 0, 0.024], 0.0085, 0.0095, 24),
]));

/* 衬套与卡箍：橡胶抱住管身，钢带压住橡胶，螺栓固定到座梁 */
const CLAMP_R = 0.041, FOOT = -0.044;
const bushings = once(() => merge([-1, 1].flatMap((s) => {
  const x = s * BAR.mount;
  return [
    rod([x - 0.026, 0, 0], [x + 0.026, 0, 0], CLAMP_R - 0.003, CLAMP_R - 0.003, 36),
    rod([x - 0.032, 0, 0], [x + 0.032, 0, 0], CLAMP_R - 0.009, CLAMP_R - 0.009, 36),
  ];
})));
const clamps = once(() => merge([-1, 1].map((s) => {
  const o = CLAMP_R + 0.003, i = CLAMP_R - 0.003, foot = 0.074;
  const shape = new THREE.Shape();
  shape.moveTo(-foot, FOOT).lineTo(-foot, FOOT + 0.007).lineTo(-o, FOOT + 0.007).lineTo(-o, 0);
  shape.absarc(0, 0, o, Math.PI, 0, true);
  shape.lineTo(o, FOOT + 0.007).lineTo(foot, FOOT + 0.007).lineTo(foot, FOOT).lineTo(i, FOOT).lineTo(i, 0);
  shape.absarc(0, 0, i, 0, Math.PI, false);
  shape.lineTo(-i, FOOT).closePath();
  return new THREE.ExtrudeGeometry(shape, { depth: 0.032, bevelEnabled: true, bevelSize: 0.001, bevelThickness: 0.001, bevelSegments: 1, curveSegments: 24 })
    .rotateY(Math.PI / 2).translate(s * BAR.mount - 0.016, 0, 0);
})));
const clampBolts = once(() => merge([-1, 1].flatMap((s) =>
  [-0.06, 0.06].map((z) => bolt([s * BAR.mount, FOOT + 0.008, z], [0, 1, 0], 0.0085)))));
export const barMounts = [
  { name: "防倾杆衬套", geo: bushings, mat: "rubber" }, { name: "防倾杆卡箍", geo: clamps, mat: "steel" },
  { name: "防倾杆卡箍螺栓", geo: clampBolts, mat: "zinc" },
] as const;

/* 连杆：两端球头带防尘套，球销横穿刀片端头和下摆臂支座，另一侧用螺母锁紧 */
const joint = (dir: 1 | -1) => once(() => merge([
  lathe([[-0.01, 0.0001], [-0.01, 0.0125], [-0.007, 0.0148], [0.007, 0.0148], [0.0095, 0.012]], 32).rotateZ(Math.PI / 2),
  rod([0, dir * 0.01, 0], [0, dir * 0.034, 0], 0.0095, 0.0068, 20),
]));
const jointBoot = once(() => bellows([-0.0085, 0, 0], [-0.0185, 0, 0], 0.0125, 0.008, 2));
/** seat 为被夹紧零件的远侧面 */
const jointStud = (seat: number) => once(() => merge([
  ball([0, 0, 0], 0.009), rod([0, 0, 0], [-seat - 0.012, 0, 0], 0.005, 0.005, 16),
  lathe([[0, 0.005], [0, 0.0105], [0.002, 0.0105], [0.002, 0.005]], 24).rotateZ(Math.PI / 2).translate(-0.0182, 0, 0),
  bolt([-seat, 0, 0], [-1, 0, 0], 0.0075),
]));
const linkMid = once(() => new THREE.CylinderGeometry(0.0062, 0.0062, 1, 24).translate(0, 0.5, 0));
const jointLow = joint(1), jointTop = joint(-1), studLow = jointStud(0.036), studTop = jointStud(LINK_OUT + EYE_HALF);
export const linkParts: { name: string; frame: FrameId; geo: () => THREE.BufferGeometry; mat: MaterialId }[] = [
  { name: "连杆下球座", frame: "link", geo: jointLow, mat: "forged" }, { name: "连杆上球座", frame: "linkEnd", geo: jointTop, mat: "forged" },
  { name: "连杆下防尘套", frame: "link", geo: jointBoot, mat: "rubber" }, { name: "连杆上防尘套", frame: "linkEnd", geo: jointBoot, mat: "rubber" },
  { name: "连杆下球销", frame: "link", geo: studLow, mat: "zinc" }, { name: "连杆上球销", frame: "linkEnd", geo: studTop, mat: "zinc" },
  { name: "连杆", frame: "linkMid", geo: linkMid, mat: "steel" },
];
