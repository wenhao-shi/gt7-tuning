import { describe, expect, test } from "bun:test";
import * as THREE from "three";
import { MeshBVH } from "three-mesh-bvh/src/index.js";
import type { Axle } from "../engine/index.ts";
import { GT3 } from "../library/index.ts";
import { barShape, buildSpring } from "../parts/shape.ts";
import { linkParts } from "./drop-link.ts";
import {
  align, AXLE_Z, BAR, HALF, LINK_LEN, LOWER, newFrames, solveBar, solveCorner, solveFrames, springLength, TIE, UPPER, UPPER_LEN, WHEEL_R,
  type FrameId,
} from "./linkage.ts";
import { bodyParts, cornerParts, hubAxle } from "./chassis-parts.ts";
import { wheelParts } from "./wheel-geometry.ts";

const DEG = Math.PI / 180;
/** 三个代表弯和极端设定里的最大侧倾是 1.16°，放大 9 倍后 10.4°，留一点余量；最大转向 8.1°。由 assemble.test.ts 核对 */
const ROLL = 10.6, STEER = 10.4;

interface Solid { name: string; geo: THREE.BufferGeometry; bvh: MeshBVH; m: THREE.Matrix4; box: THREE.Box3 }
const built = new Map<THREE.BufferGeometry, MeshBVH>();
function solid(name: string, src: THREE.BufferGeometry, m: THREE.Matrix4): Solid {
  let bvh = built.get(src);
  if (!bvh) {
    const g = new THREE.BufferGeometry().setAttribute("position", src.attributes.position);
    if (src.index) g.setIndex(src.index.clone());
    bvh = new MeshBVH(g);
    // 双方都要有加速结构，否则另一侧会逐面暴力比对
    (g as { boundsTree?: MeshBVH }).boundsTree = bvh;
    built.set(src, bvh);
  }
  const box = new THREE.Box3().setFromBufferAttribute(src.attributes.position as THREE.BufferAttribute);
  return { name, geo: bvh.geometry, bvh, m: m.clone(), box: box.applyMatrix4(m) };
}

/** 右侧车轮的一个姿态：角度用度，heave 是车身比参考车高多少 mm */
interface At { phi?: number; steer?: number; heave?: number; camber?: number; toe?: number }
const framesAt = (axle: Axle, { phi = 0, steer = 0, heave = 0, camber = 0, toe = 0 }: At) =>
  solveFrames(axle, phi * DEG, steer * DEG, newFrames(), heave / 1000, align(camber * DEG, toe * DEG));
/** 一根轴的右侧车轮，加上全部车身件和防倾杆 */
function assemble(axle: Axle, at_: At, hard: boolean): Solid[] {
  const f = framesAt(axle, at_), phi = (at_.phi ?? 0) * DEG, heave = (at_.heave ?? 0) / 1000;
  const shift = (m: THREE.Matrix4, x: number, y: number, z: number) =>
    m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z));
  const wheel = shift(f.knuckle, HALF, WHEEL_R, 0), at = shift(f.body, 0, BAR.y, BAR.z);
  const spec = GT3.arb[axle].value, bar = barShape(spec), step = hard ? spec.steps : 1;
  const [l, r] = [solveBar(-phi, solveCorner(-phi, heave), heave), f.bar].map((a) => bar.split(step, a));
  const tube = bar.buildTube("#ffffff"), blade = bar.buildBlade(step), spring = buildSpring(GT3.spring.value, hard ? 380e3 : 160e3);
  tube.twist(l.root, r.root); blade.bend(r.bend); spring.set(springLength(axle, f));
  const root = at.clone().multiply(new THREE.Matrix4().makeRotationX(r.root).setPosition(BAR.reach, 0, 0));
  return [
    ...[...cornerParts(axle), ...linkParts].map((p) => solid(p.name, p.geo(), f[p.frame])),
    ...Object.entries(wheelParts).map(([k, g]) => solid(`车轮:${k}`, g(), wheel)),
    solid("车轮:axle", hubAxle(), f.knuckle),
    ...bodyParts.map((p) => solid(p.name, p.geo(), shift(f.body, 0, 0, p.z - AXLE_Z[axle]))),
    ...bar.mounts.map((p) => solid(p.name, p.geo(), at)),
    solid("扭力管", tube.g, at), solid("夹头", bar.hub(), root), solid("刀片", blade.g, root),
    solid("刀片端头", bar.eye(), root.clone().multiply(bar.tipMatrix(r.bend))), solid("弹簧", spring.g, f.spring),
  ];
}

/** 允许接触的零件对：每一对都是真实的配合面、销孔、球头、螺纹或橡胶密封 */
const MATES: Record<string, string[]> = {
  上叉臂: ["上叉臂衬套", "上球头", "上球头防尘套"], 上叉臂衬套: ["上叉臂销轴", "副车架"], 上叉臂销轴: ["副车架"],
  上球头: ["转向节"], 上球头防尘套: ["转向节", "上球头"],
  下叉臂: ["下叉臂衬套", "下球头", "下球头防尘套", "减振器下销", "减振器衬套", "连杆下球销"],
  下叉臂衬套: ["下叉臂销轴", "副车架"], 下叉臂销轴: ["副车架"], 下球头: ["转向节"], 下球头防尘套: ["转向节", "下球头"],
  减振器筒: ["减振器衬套", "减振器叉", "减振器活塞杆", "弹簧下座"], 减振器下销: ["减振器衬套", "减振器叉"], 弹簧: ["弹簧上座", "弹簧下座"],
  减振器活塞杆: ["塔顶胶座", "弹簧上座", "活塞杆螺母", "缓冲块"], 塔顶胶座: ["弹簧上座", "活塞杆螺母", "缓冲块", "副车架"], 弹簧上座: ["缓冲块"],
  转向节: ["拉杆球销", "车轮:caliper", "轮毂轴承"], 轮毂轴承: ["车轮:axle"],
  拉杆: ["拉杆外球头", "拉杆内球头"], 拉杆外球头: ["拉杆球销"], 拉杆内球头: ["齿条", "副车架"],
  齿条: ["转向机", "齿条防尘套"], 齿条防尘套: ["转向机", "拉杆", "拉杆内球头"],
  半轴: ["半轴外球笼", "半轴内防尘套", "半轴外防尘套"], 半轴内防尘套: ["差速器"], 半轴外球笼: ["车轮:axle", "半轴外防尘套"],
  副车架: ["塔顶螺栓", "纵梁", "转向机", "转向机螺栓", "差速器", "差速器胶垫", "防倾杆卡箍"], 转向机: ["转向机螺栓"],
  差速器: ["传动轴", "差速器胶垫", "差速器螺栓"], 变速箱: ["传动轴", "发动机", "变速箱胶垫"], 变速箱胶垫: ["纵梁"], 发动机胶垫: ["发动机", "纵梁"], 发动机: ["气门室盖", "皮带轮"],
  "车轮:rim": ["车轮:axle", "车轮:bell", "车轮:lug", "车轮:tire"], "车轮:disc": ["车轮:bell", "车轮:caliper"], "车轮:bell": ["车轮:axle"], "车轮:tire": ["车轮:mark"],
  连杆: ["连杆上球座", "连杆下球座"], 连杆上球座: ["连杆上防尘套", "连杆上球销"], 连杆下球座: ["连杆下防尘套", "连杆下球销"],
  连杆上球销: ["刀片端头", "连杆上防尘套"], 刀片: ["夹头", "刀片端头"], 夹头: ["扭力管"], 连杆下球销: ["连杆下防尘套"],
  防倾杆卡箍: ["防倾杆卡箍螺栓", "防倾杆衬套"], 防倾杆衬套: ["扭力管"],
};
const plain = (n: string) => n.replace(/ [fr]$/, "");
const mated = (a: string, b: string) => MATES[plain(a)]?.includes(plain(b)) || MATES[plain(b)]?.includes(plain(a));

const done = new Map<string, boolean>(), ids = new Map<THREE.BufferGeometry, number>();
const id = (g: THREE.BufferGeometry) => { if (!ids.has(g)) ids.set(g, ids.size); return ids.get(g)!; };
function clashes(s: Solid[]) {
  const out: string[] = [], rel = new THREE.Matrix4();
  s.forEach((a, i) => s.slice(i + 1).forEach((b) => {
    if (!a.box.intersectsBox(b.box) || mated(a.name, b.name)) return;
    rel.copy(a.m).invert().multiply(b.m);
    // 同一坐标系里的两个零件相对位置不变，不必每个姿态重算
    const key = `${id(a.geo)}|${id(b.geo)}|${rel.elements.map((v) => Math.round(v * 1e6)).join()}`;
    if (!done.has(key)) done.set(key, a.bvh.intersectsGeometry(b.geo, rel));
    if (done.get(key)) out.push(`${a.name} × ${b.name}`);
  }));
  return out;
}

/** 把零件拆成一块块独立实体，看能否从任意一块沿接触走到其他所有块 */
function floating(s: Solid[]) {
  const pieces: { name: string; geo: THREE.BufferGeometry; bvh: MeshBVH; box: THREE.Box3 }[] = [];
  const finder = (up: number[]) => (a: number) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; };
  for (const { name, geo, m } of s) {
    const p = geo.attributes.position, idx = geo.index!, seen = new Map<string, number>(), up: number[] = [], find = finder(up);
    const vid = Array.from({ length: p.count }, (_, i) => {
      const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 1e5)).join();
      if (!seen.has(k)) { seen.set(k, up.length); up.push(up.length); }
      return seen.get(k)!;
    });
    for (let t = 0; t < idx.count; t += 3) for (const o of [1, 2]) up[find(vid[idx.getX(t + o)])] = find(vid[idx.getX(t)]);
    const lists = new Map<number, number[]>();
    for (let t = 0; t < idx.count; t++) {
      const v = idx.getX(t), r = find(vid[v]);
      if (!lists.has(r)) lists.set(r, []);
      lists.get(r)!.push(p.getX(v), p.getY(v), p.getZ(v));
    }
    for (const l of lists.values()) {
      const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(l, 3)).applyMatrix4(m);
      const bvh = new MeshBVH(g);
      (g as { boundsTree?: MeshBVH }).boundsTree = bvh;
      g.computeBoundingBox();
      pieces.push({ name, geo: g, bvh, box: g.boundingBox! });
    }
  }
  const up = pieces.map((_, i) => i), find = finder(up), same = new THREE.Matrix4();
  pieces.forEach((a, i) => pieces.forEach((b, j) => {
    if (j > i && find(i) !== find(j) && a.box.intersectsBox(b.box) && a.bvh.intersectsGeometry(b.geo, same)) up[find(j)] = find(i);
  }));
  const main = find(pieces.findIndex((p) => p.name.startsWith("副车架")));
  return pieces.filter((_, i) => find(i) !== main).map((p) => `${p.name} @ ${p.box.getCenter(new THREE.Vector3()).toArray().map((v) => v.toFixed(3))}`);
}

const POSES = [0, -ROLL, -8, -4, 4, 8, ROLL];
describe.each(["f", "r"] as const)("%s 轴装配", (axle) => {
  test.each(POSES)("侧倾 %p° 时零件互不穿插", (phi) => {
    // 左弯时右轮在外侧，侧倾与转向同号；内侧车轮两者都取反
    for (const steer of axle === "f" ? [0, Math.sign(phi || 1) * STEER] : [0])
      for (const hard of [false, true]) expect(clashes(assemble(axle, phi * DEG, steer * DEG, hard))).toEqual([]);
  });
  test.each([0, -ROLL, ROLL])("侧倾 %p° 时没有悬空的零件", (phi) => {
    expect(floating(assemble(axle, phi * DEG, axle === "f" ? Math.sign(phi) * STEER * DEG : 0, false))).toEqual([]);
  });

  test.each(POSES)("侧倾 %p° 时杆长不变、球头重合", (phi) => {
    const f = solveFrames(axle, phi * DEG, axle === "f" ? Math.sign(phi) * STEER * DEG : 0, newFrames());
    const at = (frame: FrameId, x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z).applyMatrix4(f[frame]);
    const gap = (a: THREE.Vector3, b: THREE.Vector3) => a.distanceTo(b);
    expect(gap(at("lower"), at("knuckle", ...LOWER.out, 0))).toBeLessThan(1e-6);
    expect(gap(at("upper"), at("knuckle", ...UPPER.out, 0))).toBeLessThan(1e-6);
    expect(gap(at("upper", -UPPER_LEN), at("body", ...UPPER.inner, 0))).toBeLessThan(1e-6);
    expect(gap(at("lower", LOWER.inner[0] - LOWER.out[0]), at("body", ...LOWER.inner, 0))).toBeLessThan(1e-6);
    expect(gap(at("tieEnd"), at("knuckle", ...TIE.outer))).toBeLessThan(1e-6);
    expect(gap(at("tie"), at("tieEnd"))).toBeCloseTo(Math.hypot(...TIE.inner.map((v, i) => v - TIE.outer[i])), 6);
    expect(gap(at("link"), at("linkEnd"))).toBeCloseTo(LINK_LEN, 6);
    // 胎面中心贴地
    expect(at("knuckle", HALF, 0, 0).y).toBeCloseTo(0, 2);
  });
});

test("车身不侧倾时，车轮直立、防倾杆不扭", () => {
  expect(solveCorner(0).camber).toBeCloseTo(0, 9);
  expect(solveBar(0)).toBeCloseTo(0, 9);
});
