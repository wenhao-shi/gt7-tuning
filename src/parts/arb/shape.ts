import * as THREE from "three";
import { bolt, box, merge, once, rod } from "../kit/geometry.ts";
import { C } from "../kit/palette.ts";
import { arbState, bladeAngle, type ArbSpec } from "./law.ts";

const RAD = 28, RINGS = 48;
/** 刀片尖端关节座的半宽，连杆球销横穿它 */
export const EYE_HALF = 0.0095;

/**
 * 按一套尺寸做出防倾杆的全部形状。原点在杆轴中点，x 沿杆身。
 * 同一套尺寸只做一次，整车、试验台和装配测试共用。
 */
const made = new WeakMap<ArbSpec, ReturnType<typeof make>>();
export function barShape(spec: ArbSpec) {
  let g = made.get(spec);
  if (!g) made.set(spec, (g = make(spec)));
  return g;
}

function make(spec: ArbSpec) {
  const REACH = spec.length / 2, ARM = spec.arm, MOUNT = spec.mount, tubeR = spec.od / 2;
  /** 刀片从夹头伸出到端头之间的范围，沿力臂方向 */
  const ROOT = 0.03, TIP = ARM - 0.014;

  /**
   * 端头总转角 → 管端转角 + 刀片弯曲角。比例来自零件的柔度计算，
   * 所以软档时看到的主要是刀片在弯，硬档时主要是管在扭。
   */
  function split(step: number, total: number) {
    const root = total * arbState(spec, step, 1e-3).tubeShare;
    return { root, bend: total - root };
  }

  /** 扭力管：每个顶点按所在位置在左右端转角之间插值。白线用来看出扭转 */
  function buildTube(color: string) {
    const r = tubeR, half = REACH - 0.004;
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
  function buildBlade(step: number) {
    const s = spec, q = bladeAngle(spec, step), N = 18;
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
  const tipMatrix = (bend: number, out = new THREE.Matrix4()) =>
    out.makeRotationX((1.5 * ARM * Math.sin(bend)) / ARM).setPosition(0, ARM * Math.sin(bend), -ARM * Math.cos(bend));

  /** 夹头：夹紧在花键管端，前面的圆座托住刀片柄。刻度盘用来读档位 */
  const hub = once(() => {
    const r = tubeR;
    return merge([
      rod([-0.017, 0, 0], [0.017, 0, 0], r + 0.009, r + 0.009, 40),
      rod([0, 0, 0], [0, 0, -ROOT - 0.004], 0.0165, 0.0165, 36),
      // 抱箍开口与锁紧螺栓
      box([0, 0, r + 0.013], [0.028, 0.02, 0.018], 0.003), bolt([0, 0.0098, r + 0.014], [0, 1, 0], 0.0045), bolt([0, -0.0098, r + 0.014], [0, -1, 0], 0.0045),
    ]);
  });
  /** 刀片尖端的关节座 */
  const eye = once(() => merge([
    rod([-EYE_HALF, 0, 0], [EYE_HALF, 0, 0], 0.0145, 0.0145, 32), rod([0, 0, 0.006], [0, 0, 0.024], 0.0085, 0.0095, 24),
  ]));

  /* 衬套与卡箍：橡胶抱住管身，钢带压住橡胶，螺栓固定到座梁 */
  const CLAMP_R = 0.041, FOOT = -0.044;
  const bushings = once(() => merge([-1, 1].flatMap((s) => {
    const x = s * MOUNT;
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
      .rotateY(Math.PI / 2).translate(s * MOUNT - 0.016, 0, 0);
  })));
  const clampBolts = once(() => merge([-1, 1].flatMap((s) =>
    [-0.06, 0.06].map((z) => bolt([s * MOUNT, FOOT + 0.008, z], [0, 1, 0], 0.0085)))));
  const mounts = [
    { name: "防倾杆衬套", geo: bushings, mat: "rubber" }, { name: "防倾杆卡箍", geo: clamps, mat: "steel" },
    { name: "防倾杆卡箍螺栓", geo: clampBolts, mat: "zinc" },
  ] as const;
  return { split, buildTube, buildBlade, tipMatrix, hub, eye, mounts };
}
