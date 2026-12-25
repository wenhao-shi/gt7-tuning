import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { VIEWS } from "../../../assembly/view.ts";
import { C } from "../../../parts/shape.ts";
import { Scene } from "../../three/Scene.tsx";
import type { P3 } from "../../three/camera.ts";
import { Label } from "../../three/Label.tsx";
import { benchView, PLACE } from "./bench.ts";
import { FULL, powerAt, type Tune } from "./engine.ts";

const { Rig } = VIEWS.engine;
function Pair({ rpm, tune, wide }: { rpm: number; tune: Tune; wide: boolean }) {
  const invalidate = useThree((s) => s.invalidate), at = PLACE[wide ? "wide" : "tall"];
  useEffect(() => invalidate(), [rpm, tune, wide, invalidate]);
  const read = (t: Tune) => () => ({ x: rpm, force: powerAt(rpm, t) });
  const by = (p: P3, x: number, y: number, z: number): P3 => [p[0] + x, p[1] + y, p[2] + z], ring = (p: P3) => by(p, -0.2, 0.0, -0.52), cap = (p: P3) => by(p, 0, 0.76, 0), held = tune.restrictor < 100;
  return <><Label at={ring(at.a)}>进气孔 100%</Label><Label at={ring(at.b)} lit={held}>{`进气孔 ${tune.restrictor}%`}</Label><Label at={cap(at.b)} lit={!held}>{held ? "油门照旧" : `油门关小，扭矩剩 ${tune.output}%`}</Label><group position={at.a}><Rig axle="f" setting={FULL} color={C.a} read={read(FULL)} magnify={1} /></group><group position={at.b}><Rig axle="f" setting={tune} color={C.b} read={read(tune)} magnify={1} /></group></>;
}
/** 两台同样的发动机转得一样快：蓝色没动过，红色减过。用的就是实验室的零件 */
export default function Bench({ rpm, tune, wide }: { rpm: number; tune: Tune; wide: boolean }) {
  return <Scene label={`两台发动机都转到每分钟 ${rpm} 转，比较扭矩`} view={benchView(wide)}><Pair rpm={rpm} tune={tune} wide={wide} /></Scene>;
}
