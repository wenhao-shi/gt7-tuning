import * as THREE from "three";
import { bolt, box, merge, once, rod, type P3 } from "../kit/geometry.ts";

/*
 * 前唇和尾翼。单位 m，x 朝右，−z 是车头，和整车一致；左右对称，不用镜像。
 *
 * 前唇的原点：板底正中、最前端。板往 +z 伸进车头下面。
 * 尾翼的原点：两根鹅颈夹住翼片的那条线。翼片和端板绕它转（rotation.x = wingTilt），鹅颈不转，底脚固定在车尾盖上。
 */
type P2 = [number, number];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const both = <T,>(f: (s: 1 | -1) => T[]): T[] => [...f(1), ...f(-1)];
const tube = (p: THREE.Vector3[], r: number, closed = false) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, closed, "centripetal"), Math.max(24, p.length * 3), r, 8, closed);

/*
 * GT7 只有下压力的数字，没说改的是什么。真车改尾翼的角度、前唇的伸出量，画面照这样动，
 * 但“多少 % 对应多少度、多少 mm”是示意，下压力的大小只看 law.ts。
 */
/** 下压力 % → 翼片比 100% 时多翘起多少 rad，后缘抬高为负（three 的 rotation.x） */
export const wingTilt = (percent: number) => ((100 - percent) * 0.25 * Math.PI) / 180;
/** 下压力 % → 前唇比 100% 时多往前伸多少 m */
export const splitterReach = (percent: number) => (percent - 100) * 0.0015;

/* ---------- 尾翼 ---------- */
export const WING = { half: 0.92, chord: 0.34, neck: 0.4 };
/** 鹅颈底脚相对原点的位置，装在车尾盖上 */
export const NECK_FOOT: P3 = [WING.neck, -0.32, -0.33];
/** 夹持线在弦长的几成处；装好时翼片已有的迎角 */
const HOLD = 0.36, SET = (7 * Math.PI) / 180;

/** 倒装翼型：上面平缓、下面鼓。u 从前缘 0 到后缘 1，返回 [z, 上, 下] */
function section(u: number) {
  const c = WING.chord, t = 0.62 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u ** 2 + 0.2843 * u ** 3 - 0.1015 * u ** 4) * c;
  const mid = -0.3 * u * (1 - u) * c * (0.55 + 0.45 * u), z = (u - HOLD) * c;
  return [z, mid + t + z * Math.tan(SET), mid - t + z * Math.tan(SET)] as const;
}
const TOP = section(HOLD)[1];
/** 翼片中间略拱，两端略低 */
const bow = (x: number) => 0.028 * (1 - (x / WING.half) ** 2) - 0.028 * (1 - (WING.neck / WING.half) ** 2);

const foil = once(() => {
  const us = range(0, 1, 26).map((k) => (1 - Math.cos(k * Math.PI)) / 2), xs = range(-WING.half, WING.half, 36);
  const loop: P2[] = [...us.map((u): P2 => [section(u)[0], section(u)[1] - TOP]), ...us.slice(1, -1).reverse().map((u): P2 => [section(u)[0], section(u)[2] - TOP])];
  const w = loop.length, pos: number[] = [], idx: number[] = [];
  for (const x of xs) for (const [z, y] of loop) pos.push(x, y + bow(x), z);
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < w; j++) {
    const a = i * w + j, b = i * w + ((j + 1) % w);
    idx.push(a, b, a + w, b, b + w, a + w);
  }
  const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // 后缘的小挡板（格尼襟翼）
  const [z, y] = [section(1)[0], section(1)[1] - TOP];
  return merge([g, ...range(-WING.half, WING.half, 24).slice(0, -1).map((x) => {
    const m = x + WING.half / 24;
    return box([m, y + bow(m) + 0.007, z - 0.002], [WING.half / 12 + 0.001, 0.016, 0.004], 0.001);
  })]);
});
/** 端板轮廓 [z, y]：前低后高，四角圆 */
const plateLine = once(() => {
  const s = new THREE.Shape();
  s.moveTo(-0.15, -0.125).lineTo(0.2, -0.1).quadraticCurveTo(0.245, -0.095, 0.25, -0.05).lineTo(0.262, 0.085)
    .quadraticCurveTo(0.264, 0.115, 0.23, 0.112).lineTo(-0.1, 0.062).quadraticCurveTo(-0.165, 0.05, -0.178, -0.01).lineTo(-0.186, -0.085).quadraticCurveTo(-0.188, -0.127, -0.15, -0.125);
  return s;
});
const plates = once(() => merge(both((s) => {
  const y = bow(WING.half);
  return [
    new THREE.ExtrudeGeometry(plateLine(), { depth: 0.006, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2, curveSegments: 16 })
      .rotateY(-Math.PI / 2).translate(s * (WING.half + 0.003) + 0.003, y, 0),
    ...([[-0.06, -0.012], [0.12, 0.008]] as const).map(([z, dy]) => bolt([s * (WING.half + 0.0065), y + dy, z], [s, 0, 0], 0.005)),
  ];
})));
/** 鹅颈：从车尾盖升起，绕过前缘，从上面夹住翼片，不扰乱负责出力的下表面 */
const necks = once(() => merge(both((s) => {
  const line = new THREE.CatmullRomCurve3([[-0.33, -0.32], [-0.315, -0.2], [-0.285, -0.06], [-0.23, 0.045], [-0.14, 0.088], [-0.055, 0.07], [-0.012, 0.014]].map(([z, y]) => V(0, y, z)));
  const at = line.getSpacedPoints(36), side = (k: number) => at.map((p, i) => {
    const t = line.getTangentAt(i / 36), w = 0.036 - 0.014 * (i / 36);
    return new THREE.Vector2(p.z - t.y * w * k, p.y + t.z * w * k);
  });
  const blade = new THREE.Shape([...side(1), ...side(-1).reverse()]);
  const x = s * WING.neck;
  return [
    new THREE.ExtrudeGeometry(blade, { depth: 0.008, bevelSize: 0.001, bevelThickness: 0.001, bevelSegments: 1 }).rotateY(-Math.PI / 2).translate(x + 0.004, 0, 0),
    // 夹座压进翼片上表面 1 mm，底脚压在尾盖上
    box([x, 0.0045, 0.002], [0.03, 0.011, 0.085], 0.003), box([x, NECK_FOOT[1] + 0.003, NECK_FOOT[2]], [0.05, 0.008, 0.12], 0.003),
    rod([x - 0.016, 0.022, 0.002], [x + 0.016, 0.022, 0.002], 0.0055, 0.0055, 16),
    ...[-0.044, 0.044].flatMap((z) => [-0.016, 0.016].map((d) => bolt([x + d, NECK_FOOT[1] + 0.007, NECK_FOOT[2] + z], [0, 1, 0], 0.004))),
  ];
})));
/** 翼片前后缘和端板的轮廓线，讲空力时发光 */
const wingEdge = once(() => {
  const xs = range(-WING.half, WING.half, 24), [zf, yf] = section(0), [zr, yr] = section(1);
  return merge([
    tube(xs.map((x) => V(x, yf - TOP + bow(x), zf - 0.001)), 0.004), tube(xs.map((x) => V(x, yr - TOP + 0.015 + bow(x), zr)), 0.004),
    ...both((s) => [tube(plateLine().getSpacedPoints(48).slice(0, -1).map((p) => V(s * (WING.half + 0.004), p.y + bow(WING.half), p.x)), 0.004, true)]),
  ]);
});

/* ---------- 前唇 ---------- */
export const SPLITTER = { half: 0.985, depth: 0.54, thick: 0.012 };
/** 前缘：中间最靠前，到两侧向后弯 */
const lip = (t: number): P2 => [t * SPLITTER.half, 0.3 * Math.abs(t) ** 3.2];
const blade = once(() => {
  const s = new THREE.Shape(), d = SPLITTER.depth;
  range(-1, 1, 48).forEach((t, i) => { const [x, z] = lip(t); i ? s.lineTo(x, z) : s.moveTo(x, z); });
  s.lineTo(0.93, d).lineTo(-0.93, d).closePath();
  const plate = new THREE.ExtrudeGeometry(s, { depth: SPLITTER.thick - 0.006, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 3 })
    .rotateX(Math.PI / 2).translate(0, SPLITTER.thick - 0.003, 0);
  // 两端的小立板，挡住从侧面漏进板上的空气
  const fence = new THREE.Shape();
  fence.moveTo(0.33, 0).lineTo(0.36, 0.05).quadraticCurveTo(0.37, 0.07, 0.4, 0.072).lineTo(0.52, 0.078).lineTo(0.53, 0).closePath();
  return merge([plate, ...both((k) => [
    new THREE.ExtrudeGeometry(fence, { depth: 0.006, bevelSize: 0.001, bevelThickness: 0.001, bevelSegments: 1 })
      .rotateY(-Math.PI / 2).translate(k * 0.93 + 0.003, SPLITTER.thick - 0.001, 0),
  ])]);
});
/** 吊住前唇的细拉杆，上端接车头 */
const stays = once(() => merge(both((s) => {
  const x = s * 0.44, t = SPLITTER.thick;
  return [
    rod([x, t + 0.012, 0.1], [x, 0.2, 0.2], 0.0045, 0.0045, 14), box([x, t + 0.006, 0.1], [0.018, 0.014, 0.036], 0.003),
    rod([x - 0.012, t + 0.011, 0.1], [x + 0.012, t + 0.011, 0.1], 0.004, 0.004, 12),
  ];
})));
const lipEdge = once(() => tube(range(-1, 1, 48).map((t) => { const [x, z] = lip(t); return V(x, SPLITTER.thick / 2, z - 0.002); }), 0.0055));

/** 每一块的几何。moving 的随设定移动：尾翼绕原点转 wingTilt，前唇沿 −z 移 splitterReach；edge 是讲空力时发光的轮廓线 */
export const wingShape = {
  rear: { moving: [foil, plates], fixed: [necks], edge: wingEdge },
  front: { moving: [blade, stays], fixed: [] as (() => THREE.BufferGeometry)[], edge: lipEdge },
};
