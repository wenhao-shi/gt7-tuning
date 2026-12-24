import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import type { Axle } from "../engine/index.ts";
import { GT3 } from "../library/index.ts";
import { M } from "../parts/shape.ts";
import { Bar } from "../parts/view.ts";
import { linkParts } from "./drop-link.ts";
import { AXLE_Z, BAR, newFrames, solveBar, solveFrames } from "./linkage.ts";
import { Sprung } from "./suspension.tsx";
import { CORNERS } from "./wheel.tsx";

type Roll = { current: number };

function DropLink({ side, axle, roll }: { side: number; axle: Axle; roll: Roll }) {
  const m = M();
  const frames = useMemo(newFrames, []);
  useFrame(() => { solveFrames(axle, side * roll.current, 0, frames); });
  return (
    <group scale={[side, 1, 1]} position={[0, 0, AXLE_Z[axle]]}>
      {linkParts.map((p) => (
        <mesh key={p.name} name={p.name} geometry={p.geo()} material={m[p.mat]}
          ref={(o) => { if (o) o.matrix = frames[p.frame]; }} matrixAutoUpdate={false} castShadow receiveShadow />
      ))}
    </group>
  );
}

/** 原始设定的参照杆抬高这么多，与装在车上的杆错开 */
const REFERENCE_LIFT = 0.1;

/** 装在车上的防倾杆。reference 是半透明的原始设定参照，不是车上的零件 */
export function AntiRollBar({ axle, step, roll, color, reference = false }: {
  axle: Axle; step: number; roll: Roll; color: string; reference?: boolean;
}) {
  return (
    <>
      <Sprung roll={roll}>
        <group position={[0, BAR.y + (reference ? REFERENCE_LIFT : 0), AXLE_Z[axle] + BAR.z]}>
          <Bar spec={GT3.arb[axle].value} step={step} color={color} ghost={reference}
            angles={() => [solveBar(-roll.current), solveBar(roll.current)]} />
        </group>
      </Sprung>
      {!reference && CORNERS.filter((c) => c.axle === axle).map((c) => (
        <DropLink key={c.side} side={c.side} axle={axle} roll={roll} />
      ))}
    </>
  );
}
