import { useEffect, useRef, type ComponentRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { clock, EXAGGERATION, sample, useLab, type Focus, type Item } from "../store.ts";
import type { Frame } from "../physics/sim.ts";
import { Bench } from "./Bench.tsx";
import { AntiRollBar } from "./anti-roll-bar.tsx";
import { LoadArrows } from "./arrows.tsx";
import { Chassis, Sprung } from "./suspension.tsx";
import { AXLE_Z } from "../physics/linkage.ts";
import { Shell } from "./shell.tsx";
import { C } from "./palette.ts";

type Shot3 = { from: [number, number, number]; at: [number, number, number] };
const BENCH: Record<Item, Shot3> = {
  arb: { from: [1.15, 1.05, -1.95], at: [0, 0.3, 0.02] },
  spring: { from: [0.35, 0.62, 1.45], at: [0, 0.21, 0] },
};
const SHOTS: Record<Exclude<Focus, "bench">, { from: [number, number, number]; at: [number, number, number] }> = {
  car: { from: [3.1, 2.25, -4.6], at: [0, 0.42, 0.05] },
  front: { from: [1, 1.6, -4.1], at: [0, 0.36, AXLE_Z.f + 0.12] },
  rear: { from: [-1, 1.55, 4.2], at: [0, 0.36, AXLE_Z.r + 0.12] },
  // 从车身内侧看右前轮：连杆、弯头、减振器和转向节都露出来
  corner: { from: [-0.22, 1.12, AXLE_Z.f + 1.24], at: [0.55, 0.38, AXLE_Z.f + 0.1] },
};

function Rig({ main }: { main: boolean }) {
  const { a, b, cmp, exaggerate, focus, item } = useLab();
  const poseA = useRef<Frame>(cmp.a.frames[0]);
  const poseB = useRef<Frame>(cmp.b.frames[0]);
  const rollA = useRef(0), rollB = useRef(0);
  useFrame(() => {
    const k = exaggerate ? EXAGGERATION : 1;
    poseA.current = sample(cmp.a, clock.t);
    poseB.current = sample(cmp.b, clock.t);
    rollA.current = poseA.current.roll * k;
    rollB.current = poseB.current.roll * k;
  }, -1);
  const close = main && focus === "corner";
  const differF = a.arbF !== b.arbF, differR = a.arbR !== b.arbR;
  return (
    <group>
      {/* 看特写时撤掉车身线条，不挡零件 */}
      {(!main || focus === "car") && <Sprung roll={rollB}><Shell lines={0.42} fill={0.035} /></Sprung>}
      <Chassis pose={poseB} roll={rollB} setup={b} paint={item === "spring" ? C.b : undefined} engine={!close} />
      {(["f", "r"] as const).map((x) => (
        <group key={x}>
          <AntiRollBar axle={x} step={x === "f" ? b.arbF : b.arbR} roll={rollB} color={item === "arb" ? C.b : C.idle} />
          {item === "arb" && (x === "f" ? differF : differR) && !close && (
            <AntiRollBar axle={x} step={x === "f" ? a.arbF : a.arbR} roll={rollA} color={C.a} reference />
          )}
        </group>
      ))}
      {main && !close && <LoadArrows pose={poseB} color={C.b} shift={-0.05} thick={0.013} />}
      {main && !close && <LoadArrows pose={poseA} color={C.a} shift={0.05} thick={0.013} />}
    </group>
  );
}

function Shot({ main }: { main: boolean }) {
  const focus = useLab((s) => s.focus), item = useLab((s) => s.item);
  const { camera, size } = useThree();
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const moving = useRef(true);
  const shot = !main ? SHOTS.car : focus === "bench" ? BENCH[item] : SHOTS[focus];
  useEffect(() => { moving.current = true; }, [focus, item, main, size.width, size.height]);
  const from = useRef(new THREE.Vector3()), at = useRef(new THREE.Vector3());
  useFrame((_, dt) => {
    if (!moving.current || !controls.current) return;
    at.current.set(...shot.at);
    // 画面偏窄时把镜头拉远，保证整车入画
    const back = Math.max(1, 1.8 / (size.width / size.height));
    from.current.set(...shot.from).sub(at.current).multiplyScalar(back).add(at.current);
    const k = 1 - Math.exp(-dt * 5);
    camera.position.lerp(from.current, k);
    controls.current.target.lerp(at.current, k);
    controls.current.update();
    if (camera.position.distanceTo(from.current) < 0.01) moving.current = false;
  });
  return (
    <OrbitControls ref={controls} enabled={main} enablePan={false} minDistance={0.6} maxDistance={16}
      maxPolarAngle={1.52} onStart={() => { moving.current = false; }} />
  );
}

/** 摄影棚式柔光箱，只渲染一次作为金属反射，不从网络加载贴图 */
export function Studio() {
  return (
    <Environment frames={1} resolution={256} environmentIntensity={0.85}>
      <color attach="background" args={["#1A1F29"]} />
      <Lightformer intensity={3.2} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[7, 3, 1]} />
      <Lightformer intensity={2} position={[-5, 2, -2]} rotation-y={Math.PI / 2} scale={[6, 1.2, 1]} />
      <Lightformer intensity={2} position={[5, 2, 2]} rotation-y={-Math.PI / 2} scale={[6, 1.2, 1]} />
      <Lightformer intensity={1.4} position={[0, 1.5, 6]} rotation-y={Math.PI} scale={[8, 0.8, 1]} />
      <Lightformer intensity={1.4} position={[0, 1.5, -6]} scale={[8, 0.8, 1]} />
    </Environment>
  );
}

export function PartScene({ main }: { main: boolean }) {
  const bench = useLab((s) => s.focus === "bench") && main;
  return (
    <Canvas flat shadows={main} camera={{ position: SHOTS.car.from, fov: 32, near: 0.05 }} dpr={[1, main ? 2 : 1.5]}>
      <Studio />
      <directionalLight position={[2.5, 6, -2.5]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004} shadow-normalBias={0.012}>
        <orthographicCamera attach="shadow-camera" args={[-2.6, 2.6, 2.6, -2.6, 0.5, 12]} />
      </directionalLight>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <shadowMaterial opacity={0.55} />
      </mesh>
      <gridHelper args={[14, 28, "#232935", "#191D26"]} />
      {bench ? <Bench /> : <Rig main={main} />}
      <Shot main={main} />
    </Canvas>
  );
}
