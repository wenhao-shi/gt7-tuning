import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AXLE_Z, HALF, WHEELS } from "../../assembly/index.ts";
import { DEG, type Axle } from "../../engine/index.ts";
import { useLab } from "../lab.ts";
import { live } from "./live.ts";
import { paint, stroke } from "./paint.ts";

/*
 * 外倾角、束角、车高改的量只有几度、几毫米，在车上看不清，所以旁边画一把放大的尺子。
 * 放大几倍由 Labels 标在画面上。车轮和车身本身按真实角度和高度摆。
 */
export const GAUGE = { ride: 4, camber: 4, toe: 20 };
const solid = stroke(0.022), dashed = stroke(0.022, 9), thin = stroke(0.01);

/** 车头前、车尾后各一根横杆，高度就是底板离地的高度 */
export const BAR_Z: Record<Axle, number> = { f: -2.62, r: 2.5 };
export const BAR_X = 0.95;
function Height({ axle }: { axle: Axle }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    const [a, b, left, right] = g.current!.children, { now } = live;
    a.position.y = Math.max(0.01, now.a.ride[axle] * GAUGE.ride); b.position.y = Math.max(0.01, now.b.ride[axle] * GAUGE.ride);
    left.scale.y = right.scale.y = Math.max(a.position.y, b.position.y) + 0.04;
    (b as THREE.Mesh).material = now.b.ride[axle] <= 0 ? paint.warn : paint.b;
  });
  return (
    <group ref={g} position={[0, 0, BAR_Z[axle]]}>
      {[dashed, solid].map((x, i) => <mesh key={i} geometry={x} material={i ? paint.b : paint.a} rotation-z={-Math.PI / 2} position={[-BAR_X, 0, i * 0.004]} scale={[1, BAR_X * 2, 1]} />)}
      {[-1, 1].map((s) => <mesh key={s} geometry={thin} material={paint.white} position-x={s * BAR_X} />)}
    </group>
  );
}

/** 轮胎前面的量角线：白线竖直，蓝线、红线是车轮此刻相对路面倒了多少 */
function Camber({ index }: { index: number }) {
  const { side, axle } = WHEELS[index], g = useRef<THREE.Group>(null);
  useFrame(() => {
    const { base, now } = useLab.getState(), shown = live.now;
    const lean = (k: "a" | "b") => shown.mode === "corner" ? shown[k].wheels[index].lean : side * (k === "a" ? base : now).car.axle[axle].camber;
    // lean 是顶部朝弯内（左）倒，画面上就是逆着 z 轴看往左
    g.current!.children[1].rotation.z = lean("a") * GAUGE.camber; g.current!.children[2].rotation.z = lean("b") * GAUGE.camber;
  });
  return (
    <group ref={g} position={[side * HALF, 0.02, AXLE_Z[axle] - 0.37]}>
      <mesh geometry={thin} material={paint.white} scale-y={1.02} />
      <mesh geometry={dashed} material={paint.a} position-z={-0.004} scale-y={0.98} /><mesh geometry={solid} material={paint.b} position-z={-0.008} scale-y={0.98} />
    </group>
  );
}
/** 轮胎上方的方向线：白线是正前方，蓝线、红线是车轮装好时朝哪边 */
function Toe({ index }: { index: number }) {
  const { side, axle } = WHEELS[index], g = useRef<THREE.Group>(null), [a, b] = [useLab((s) => s.base.setup[`toe.${axle}`]), useLab((s) => s.now.setup[`toe.${axle}`])];
  useFrame(() => { g.current!.rotation.y = axle === "f" ? live.now.b.steer : 0; });
  const lines = useMemo(() => [{ geo: thin, m: paint.white, deg: 0, y: 0 }, { geo: dashed, m: paint.a, deg: a, y: 0.006 }, { geo: solid, m: paint.b, deg: b, y: 0.012 }], [a, b]);
  return (
    <group ref={g} position={[side * HALF, 0.72, AXLE_Z[axle]]}>
      {/* 内束：前端朝车身中线 */}
      {lines.map(({ geo, m, deg, y }, i) => <group key={i} rotation-y={side * deg * GAUGE.toe * DEG} position-y={y}><mesh geometry={geo} material={m} rotation-x={-Math.PI / 2} position-z={0.35} scale-y={1.25} /></group>)}
    </group>
  );
}

export function Gauges() {
  const item = useLab((s) => s.item);
  if (item === "ride") return <><Height axle="f" /><Height axle="r" /></>;
  if (item === "camber") return WHEELS.map((_, i) => <Camber key={i} index={i} />);
  if (item === "toe") return WHEELS.map((_, i) => <Toe key={i} index={i} />);
  return null;
}
