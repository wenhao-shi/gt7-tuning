import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { VIEWS } from "../../../assembly/view.ts";
import { C } from "../../../parts/shape.ts";
import { Scene } from "../../three/Scene.tsx";
import { benchView, PLACE, PUSH } from "./bench.ts";
import { STOCK } from "./model.ts";

const { Rig } = VIEWS.brake;
function Pair({ front, wide }: { front: number; wide: boolean }) {
  const invalidate = useThree((s) => s.invalidate), at = PLACE[wide ? "wide" : "tall"];
  useEffect(() => invalidate(), [front, wide, invalidate]);
  const read = (f: number) => () => ({ x: PUSH, force: (PUSH * f) / 100 });
  return <><group position={at.a}><Rig axle="f" setting={STOCK} color={C.a} read={read(STOCK)} magnify={1} /></group><group position={at.b}><Rig axle="f" setting={front} color={C.b} read={read(front)} magnify={1} /></group></>;
}
/** 两套同样的制动台架：蓝色是默认的 70%，红色是现在的比例。用的就是实验室的零件 */
export default function Bench({ front, wide }: { front: number; wide: boolean }) {
  return <Scene label={`踏板推平衡杆，前轴分到 ${front}%`} view={benchView(wide)}><Pair front={front} wide={wide} /></Scene>;
}
