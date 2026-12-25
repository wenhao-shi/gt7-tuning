import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { VIEWS } from "../../../assembly/view.ts";
import { C } from "../../../parts/shape.ts";
import { REF, WHEELBASE } from "../../model/reference.ts";
import { Scene } from "../../three/Scene.tsx";
import { ARM, laden } from "./model.ts";
import { KG, put } from "./lab.ts";
import { SCALES_VIEW } from "./scales.ts";

const { Rig } = VIEWS.ballast;
/** 压在秤上的就是这一页的车 */
const car = { mass: REF.mass, wheelbase: WHEELBASE, frontShare: ({ mass, at }: { mass: number; at: number }) => laden(REF, { kg: mass, back: at + WHEELBASE / 2 - ARM.f, height: REF.cgHeight }).frontWeight };
function Loaded({ position }: { position: number }) {
  const invalidate = useThree((s) => s.invalidate), front = put(position).frontWeight;
  useEffect(() => invalidate(), [position, invalidate]);
  return <Rig axle="f" setting={{ mass: KG, position, car }} color={C.b} force={C.text} read={() => ({ x: KG, force: front })} magnify={1} />;
}
/** 整车停在前后两个秤上，用的就是实验室的配重试验台 */
export default function Scales({ position }: { position: number }) {
  return <Scene label={`整车停在两个秤上，100 公斤配重在 ${position}，左边是车头`} view={SCALES_VIEW}><Loaded position={position} /></Scene>;
}
