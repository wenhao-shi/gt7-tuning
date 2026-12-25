import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { C, M, once } from "../../../parts/shape.ts";
import { CUT, lanes, moment, PISTON, STILL } from "./inside.ts";

const { bore, wall, rod, half, outer, inner, top, bottom, lift } = CUT;
const flat = (color: string) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
/** 切开的面用平涂的颜色，比后面的圆面亮，一眼看得出是切开的 */
const paint = once(() => ({ red: flat("#F2545F"), metal: flat("#5A6274"), dark: flat("#8C1626"), thin: flat("#EEF2F9"), oil: flat("#FFFFFF"), body: new THREE.MeshStandardMaterial({ color: C.b, emissive: C.b, emissiveIntensity: 0.18, roughness: 0.6, side: THREE.DoubleSide }), tube: new THREE.MeshStandardMaterial({ color: "#2B3140", roughness: 0.75, metalness: 0.2, side: THREE.DoubleSide }), trail: new THREE.MeshBasicMaterial({ color: "#C9D3E6", transparent: true, opacity: 0.32, depthWrite: false }) }));

/** 后半个旋转体，切面在 z = 0。点是 [离中线, 高] */
const turned = (points: [number, number][]) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 48, Math.PI / 2, Math.PI);
/** 切面上的一块长方形，两边各一块 */
const face = (a: number, b: number, y0: number, y1: number) => [-1, 1].map((s) => new THREE.PlaneGeometry(b - a, y1 - y0).translate((s * (a + b)) / 2, (y0 + y1) / 2, 0));

/** 后半个活塞。切面正好从两圈孔的中间过，所以左右两边都看得见孔从下面通到上面 */
const piston = once(() => {
  const s = new THREE.Shape(), notch = (x: number, r: number) => { s.lineTo(x - r, 0); s.absarc(x, 0, r, Math.PI, 0, true); };
  s.moveTo(bore, 0); s.absarc(0, 0, bore, 0, Math.PI, false);
  notch(-outer.at, outer.r); notch(-inner.at, inner.r); notch(inner.at, inner.r); notch(outer.at, outer.r); s.closePath();
  for (const { at, r } of [outer, inner]) for (const a of [Math.PI / 3, (2 * Math.PI) / 3]) s.holes.push(new THREE.Path().absarc(Math.cos(a) * at, Math.sin(a) * at, r, 0, Math.PI * 2, true));
  return new THREE.ExtrudeGeometry(s, { depth: 2 * half, bevelEnabled: false, curveSegments: 28 }).rotateX(-Math.PI / 2).translate(0, -half, 0);
});
const fixed = once(() => ({
  tube: turned([[bore, -0.06], [bore, 0.06]]), walls: face(bore, bore + wall, -0.06, 0.06),
  rod: turned([[rod, half], [rod, 0.09]]),
  faces: [...face(0, inner.at - inner.r, -half, half), ...face(inner.at + inner.r, outer.at - outer.r, -half, half), ...face(outer.at + outer.r, bore, -half, half), ...face(0, rod, half, 0.09)],
  clamp: turned([[top.from - 0.0011, half], [top.from - 0.0011, half + 0.0022], [top.from + 0.0004, half + 0.0022], [top.from + 0.0004, half]]),
  nut: turned([[0, -half - 0.0045], [bottom.from, -half - 0.0045], [bottom.from, -half]]), nutFace: face(0, bottom.from, -half - 0.0045, -half),
}));

const THIN = 0.0010, RINGS = 8;
/** 一片只在一头夹住的薄钢片：out 是朝外弯的方向，open 从 0 到 1 */
function shim({ from, to }: { from: number; to: number }, out: 1 | -1) {
  const line = (open: number) => Array.from({ length: RINGS + 1 }, (_, i): [number, number] => { const k = i / RINGS; return [from + (to - from) * k, out * (half + open * lift * k ** 1.6)]; });
  const closed = (open: number): [number, number][] => { const at = line(open); return [...at, ...at.map(([r, y]): [number, number] => [r, y + out * THIN]).reverse(), at[0]!]; };
  const body = turned(closed(0)), edge = [-1, 1].map(() => new THREE.PlaneGeometry(1, 1, RINGS, 1));
  const set = (open: number) => {
    const points = closed(open), pos = body.attributes.position!, n = points.length;
    for (let i = 0; i < pos.count; i++) pos.setY(i, points[i % n]![1]);
    pos.needsUpdate = true;
    const at = line(open);
    edge.forEach((g, k) => { const p = g.attributes.position!; at.forEach(([r, y], i) => { p.setXYZ(i, (k ? 1 : -1) * r, y + out * THIN, 0); p.setXYZ(i + RINGS + 1, (k ? 1 : -1) * r, y, 0); }); p.needsUpdate = true; });
  };
  set(0); return { body, edge, set };
}

/** 切面上左右各两股 */
function streams(down: boolean) {
  const [a, b] = lanes(down), turn = (lane: [number, number][], angle: number) => new THREE.CatmullRomCurve3(lane.map(([r, y]) => new THREE.Vector3(Math.cos(angle) * r, y, 0.0004 - Math.sin(angle) * r)), false, "centripetal");
  const curves = [0, Math.PI].flatMap((angle) => [turn(a!, angle), turn(b!, angle)]);
  return { curves, trails: curves.map((c) => new THREE.TubeGeometry(c, 40, 0.00032, 6)) };
}
/** 活塞杆上刻的箭头：此刻往哪边走 */
const way = once(() => new THREE.ShapeGeometry(new THREE.Shape().moveTo(0, -0.0065).lineTo(0.0048, -0.0005).lineTo(0.0018, -0.0005).lineTo(0.0018, 0.0065).lineTo(-0.0018, 0.0065).lineTo(-0.0018, -0.0005).lineTo(-0.0048, -0.0005)));
const HEADS = 7, dart = once(() => new THREE.ConeGeometry(0.00105, 0.0028, 14));

/** 减振器从中间切开，正对切面。活塞往下：油从外圈的孔往上走，上面的薄片弯开；往上：油从里圈的孔往下走，下面的薄片弯开 */
export function Section() {
  const { invalidate, gl } = useThree(), p = paint(), g = fixed(), m = M(), seen = useRef(false), at = useRef<THREE.Group>(null), arrow = useRef<THREE.Mesh>(null), ways = useRef<(THREE.Group | null)[]>([]), darts = useRef<(THREE.InstancedMesh | null)[]>([]);
  const up = useMemo(() => shim(top, 1), []), low = useMemo(() => shim(bottom, -1), []), flow = useMemo(() => [streams(true), streams(false)], []), open = useRef([1, 0]), tmp = useMemo(() => new THREE.Object3D(), []), Y = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  useEffect(() => () => { for (const s of [up, low]) { s.body.dispose(); s.edge.forEach((e) => e.dispose()); } flow.forEach((f) => f.trails.forEach((t) => t.dispose())); }, [up, low, flow]);
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, o = new IntersectionObserver(([e]) => { seen.current = !!e?.isIntersecting && !calm; invalidate(); });
    o.observe(gl.domElement); return () => o.disconnect();
  }, [gl, invalidate]);
  useFrame((_, dt) => {
    const t = seen.current ? performance.now() / 1000 : STILL, { down, place } = moment("oil", t);
    at.current?.position.setY(PISTON - place);
    arrow.current?.rotation.set(0, 0, down ? 0 : Math.PI);
    [down, !down].forEach((on, i) => {
      const was = open.current[i]!, now = seen.current ? was + ((on ? 1 : 0) - was) * (1 - Math.exp(-dt * 14)) : on ? 1 : 0; open.current[i] = now;
      (i ? low : up).set(now);
      const group = ways.current[i], heads = darts.current[i]; if (group) group.visible = on;
      if (on && heads) {
        flow[i]!.curves.forEach((c, k) => { for (let n = 0; n < HEADS; n++) {
          const u = (n / HEADS + (t * 0.55) % 1 + (k % 2) * 0.5 / HEADS) % 1;
          c.getPointAt(u, tmp.position); tmp.quaternion.setFromUnitVectors(Y, c.getTangentAt(u)); tmp.scale.setScalar(Math.min(1, 6 * u, 6 * (1 - u))); tmp.updateMatrix(); heads.setMatrixAt(k * HEADS + n, tmp.matrix);
        } });
        heads.instanceMatrix.needsUpdate = true;
      }
    });
    if (seen.current) invalidate();
  });
  return (
    <>
      <group position={[0, PISTON, 0]}><mesh geometry={g.tube} material={p.tube} />{g.walls.map((w, i) => <mesh key={i} geometry={w} material={p.metal} />)}</group>
      <group ref={at} position={[0, PISTON, 0]}>
        <mesh geometry={piston()} material={p.body} /><mesh geometry={g.rod} material={p.body} />{g.faces.map((f, i) => <mesh key={i} geometry={f} material={p.red} position={[0, 0, 0.0001]} />)}
        <mesh ref={arrow} geometry={way()} material={p.dark} position={[0, 0.0185, 0.0002]} />
        <mesh geometry={g.clamp} material={m.forged} /><mesh geometry={g.nut} material={m.forged} />{g.nutFace.map((f, i) => <mesh key={i} geometry={f} material={p.metal} position={[0, 0, 0.0001]} />)}
        {[up, low].map((s, i) => <group key={i}><mesh geometry={s.body} material={m.zinc} frustumCulled={false} />{s.edge.map((e, k) => <mesh key={k} geometry={e} material={p.thin} position={[0, 0, 0.0002]} frustumCulled={false} />)}</group>)}
        {flow.map((f, i) => <group key={i} ref={(o) => { ways.current[i] = o; }}>{f.trails.map((t, k) => <mesh key={k} geometry={t} material={p.trail} />)}<instancedMesh ref={(o) => { darts.current[i] = o; }} args={[dart(), p.oil, f.curves.length * HEADS]} frustumCulled={false} /></group>)}
      </group>
    </>
  );
}
