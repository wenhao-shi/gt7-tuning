import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { sample, type Frame, type Run, type TrackPath } from "../engine/index.ts";
import { C } from "../parts/shape.ts";
import { ROLL_AXIS_Y } from "../assembly/index.ts";
import { CORNERS, LoadArrows, Shell, Wheel } from "../assembly/view.ts";
import { Studio } from "./PartScene.tsx";
import { clock, ROLL_SCALE, useLab } from "./store.ts";

/** 平面坐标 (x, y) → 三维 (x, 0, -y) */
function ribbon(path: TrackPath, from: number, to: number, y: number, dash?: number) {
  const pos: number[] = [], idx: number[] = [];
  const stride = 4;
  for (let i = 0; i < path.x.length; i += stride) {
    const nx = -Math.sin(path.heading[i]), ny = Math.cos(path.heading[i]);
    for (const o of [from, to]) pos.push(path.x[i] + nx * o, y, -(path.y[i] + ny * o));
    const n = pos.length / 3;
    if (n >= 4 && (!dash || Math.floor((i * path.step) / dash) % 2 === 0))
      idx.push(n - 4, n - 2, n - 3, n - 3, n - 2, n - 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

function Road({ path }: { path: TrackPath }) {
  const layers = useMemo(() => {
    const w = path.halfWidth, k = w + path.kerb;
    return [
      { g: ribbon(path, -w, w, 0), c: "#1B2029" },
      { g: ribbon(path, w - 0.22, w, 0.01), c: "#AEB6C5" },
      { g: ribbon(path, -w, -w + 0.22, 0.01), c: "#AEB6C5" },
      // 路肩用灰白相间，红蓝只留给两套设定
      { g: ribbon(path, w, k, 0.01, 2), c: "#6F7888" },
      { g: ribbon(path, -k, -w, 0.01, 2), c: "#6F7888" },
    ];
  }, [path]);
  useEffect(() => () => layers.forEach((l) => l.g.dispose()), [layers]);
  return layers.map((l, i) => (
    // 都贴在地面上，按绘制顺序叠放，避免远看时深度冲突闪烁
    <mesh key={i} geometry={l.g} renderOrder={-20 + i}>
      <meshBasicMaterial color={l.c} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  ));
}

/** 两车走的都是这条路线，每米一个点。过弯结果的帧太疏，直接连起来弯道会有棱角 */
const trace = ({ x, y, step }: TrackPath) => {
  const pick = [...x.keys()].filter((i) => i % Math.round(1 / step) === 0 || i === x.length - 1);
  return pick.map((i) => new THREE.Vector3(x[i], 0.04, -y[i]));
};

function Car({ run, color, arrows, solid, marker }: {
  run: Run; color: string; arrows: boolean; solid: boolean; marker: boolean;
}) {
  const pose = useRef<Frame>(run.frames[0]);
  const root = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null);
  const exaggerate = useLab((s) => s.exaggerate);
  useFrame(() => {
    const f = (pose.current = sample(run, clock.t));
    root.current?.position.set(f.x, 0, -f.y);
    root.current?.rotation.set(0, f.heading - Math.PI / 2, 0);
    if (body.current) body.current.rotation.z = -f.roll * (exaggerate ? ROLL_SCALE : 1);
  }, -1);
  return (
    <group ref={root}>
      {/* 小窗里车只有几个像素大，只画圆点标记 */}
      {!marker && <>
        <group ref={body} position={[0, ROLL_AXIS_Y, 0]}>
          <group position={[0, -ROLL_AXIS_Y, 0]}>
            <Shell color={color} lines={solid ? 0.75 : 0.45} fill={solid ? 0.3 : 0.08} />
          </group>
        </group>
        {CORNERS.map((_, i) => <Wheel key={i} pose={pose} index={i} rim={color} />)}
      </>}
      {arrows && <LoadArrows pose={pose} color={color} />}
      {marker && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 2, 0]} renderOrder={solid ? 11 : 10}>
          <circleGeometry args={[3.2, 32]} />
          <meshBasicMaterial color={color} depthTest={false} transparent />
        </mesh>
      )}
    </group>
  );
}

function Follow({ main }: { main: boolean }) {
  const { cmp, camera: mode } = useLab();
  const { camera, size } = useThree();
  const top = !main || mode === "top";
  const look = useRef(new THREE.Vector3());
  const snap = useRef(true);
  const last = useRef(0);
  useEffect(() => { snap.current = true; }, [cmp.path, top, size.width, size.height]);
  const view = useMemo(() => {
    const box = new THREE.Box3();
    const { x, y } = cmp.path;
    for (let i = 0; i < x.length; i += 8) box.expandByPoint(new THREE.Vector3(x[i], 0, -y[i]));
    return { center: box.getCenter(new THREE.Vector3()), size: box.getSize(new THREE.Vector3()) };
  }, [cmp.path]);
  const want = useMemo(() => ({ p: new THREE.Vector3(), l: new THREE.Vector3() }), []);
  useFrame((_, dt) => {
    if (top) {
      const tan = Math.tan(((camera as THREE.PerspectiveCamera).fov * Math.PI) / 360);
      const h = (Math.max(view.size.z * 1.16 + 18, (view.size.x * 1.16 + 18) / (size.width / size.height)) / 2) / tan;
      want.p.set(view.center.x, h, view.center.z + 0.01);
      want.l.copy(view.center);
    } else {
      const a = sample(cmp.a, clock.t), b = sample(cmp.b, clock.t);
      // 两车走同一条路线、一前一后，镜头对着中点，离得远时以 A 为主
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      const k = d > 0 ? Math.min(d / 2, 4) / d : 0;
      const mx = a.x + dx * k, my = a.y + dy * k;
      const back = 9.5 + Math.min(d, 12) * 0.5;
      const cx = Math.cos(a.heading), cy = Math.sin(a.heading);
      want.p.set(mx - cx * back, 4.4 + Math.min(d, 12) * 0.3, -(my - cy * back));
      want.l.set(mx + cx * 4, 0.4, -(my + cy * 4));
    }
    // 回到开头或跳转时直接切镜头
    const jump = Math.abs(clock.t - last.current) > 0.3;
    last.current = clock.t;
    const k = snap.current || jump ? 1 : 1 - Math.exp(-dt * 6);
    snap.current = false;
    camera.position.lerp(want.p, k);
    look.current.lerp(want.l, k);
    camera.lookAt(look.current);
  });
  return null;
}

export function MotionScene({ main }: { main: boolean }) {
  const { cmp, camera } = useLab();
  const line = useMemo(() => trace(cmp.path), [cmp.path]);
  const chase = main && camera === "chase";
  return (
    <Canvas flat camera={{ fov: 38, near: 0.1, far: 900 }} dpr={[1, main ? 2 : 1.5]}>
      <Studio />
      <directionalLight position={[30, 60, 20]} intensity={1.8} />
      <Road path={cmp.path} />
      <Line points={line} color={C.a} lineWidth={chase ? 3 : 2} dashed
        dashSize={chase ? 0.9 : 3} gapSize={chase ? 0.6 : 2} renderOrder={-9} />
      <Line points={line} color={C.b} lineWidth={chase ? 3 : 2} renderOrder={-10} />
      <Car run={cmp.a} color={C.a} arrows={chase} solid={false} marker={!main} />
      <Car run={cmp.b} color={C.b} arrows={chase} solid marker={!main} />
      <Follow main={main} />
    </Canvas>
  );
}
