import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AXLE_Z, newFrames, ROLL_AXIS_Y, solveFrames, springLength } from "../physics/linkage.ts";
import type { Setup } from "../physics/car.ts";
import { M } from "./materials.ts";
import { bodyParts, cornerParts, DRIVETRAIN } from "./parts.ts";
import { buildSpring } from "./spring-geometry.ts";
import { CORNERS, Wheel, type Pose } from "./wheel.tsx";

type Roll = { current: number };

/** 随车身侧倾的一组零件 */
export function Sprung({ roll, children }: { roll: Roll; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => { if (g.current) g.current.rotation.z = -roll.current; });
  return (
    <group ref={g} position={[0, ROLL_AXIS_Y, 0]}>
      <group position={[0, -ROLL_AXIS_Y, 0]}>{children}</group>
    </group>
  );
}

const PARTS = { f: cornerParts("f"), r: cornerParts("r") };

/** 一个车轮和它的悬挂。每帧求解一次，把结果直接写进各零件的矩阵 */
function Corner({ index, pose, roll, setup, paint }: { index: number; pose: Pose; roll: Roll; setup: Setup; paint?: string }) {
  const { side, axle } = CORNERS[index];
  const frames = useMemo(newFrames, []);
  const m = M(), rate = (axle === "f" ? setup.springF : setup.springR) * 1000;
  const spring = useMemo(() => buildSpring(rate), [rate]);
  useEffect(() => () => spring.g.dispose(), [spring]);
  useFrame(() => {
    solveFrames(axle, side * roll.current, axle === "f" ? side * pose.current.steer : 0, frames);
    spring.set(springLength(axle, frames));
  });
  return (
    <>
      <Wheel pose={pose} index={index} knuckle={frames.knuckle} />
      <group scale={[side, 1, 1]} position={[0, 0, AXLE_Z[axle]]}>
        {PARTS[axle].map((p) => (
          // 直接共用求解结果的矩阵对象，零件之间不会各算各的
          <mesh key={p.name} name={p.name} geometry={p.geo()} material={m[p.mat]}
            ref={(o) => { if (o) o.matrix = frames[p.frame]; }} matrixAutoUpdate={false} castShadow receiveShadow />
        ))}
        <mesh geometry={spring.g} ref={(o) => { if (o) o.matrix = frames.spring; }} matrixAutoUpdate={false} castShadow receiveShadow>
          {paint ? <meshStandardMaterial color={paint} roughness={0.45} metalness={0.15} /> : <primitive object={m.spring} attach="material" />}
        </mesh>
      </group>
    </>
  );
}

/** 完整底盘：四个车轮、前后双叉臂悬挂、副车架和动力总成 */
/** paint 给弹簧上色，讲解弹簧时用 */
export function Chassis({ pose, roll, setup, paint, engine = true }: { pose: Pose; roll: Roll; setup: Setup; paint?: string; engine?: boolean }) {
  const m = M();
  return (
    <>
      {CORNERS.map((_, i) => <Corner key={i} index={i} pose={pose} roll={roll} setup={setup} paint={paint} />)}
      <Sprung roll={roll}>
        {bodyParts.filter((p) => engine || !DRIVETRAIN.has(p.name)).map((p) => (
          <mesh key={p.name} name={p.name} geometry={p.geo()} material={m[p.mat]} position={[0, 0, p.z]} castShadow receiveShadow />
        ))}
      </Sprung>
    </>
  );
}
