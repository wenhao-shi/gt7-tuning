import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { VIEWS } from "../../../assembly/view.ts";
import { C } from "../../../parts/shape.ts";
import { Scene } from "../../three/Scene.tsx";
import { BENCH_VIEW, PULL, TIMES } from "./bench.ts";
import { barRate } from "./model.ts";

const { Rig, place } = VIEWS.arb;
function Pair({ step }: { step: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [step, invalidate]);
  const read = (s: number) => () => ({ x: PULL, force: barRate("f", s) * PULL });
  return <><group position={place.a}><Rig axle="f" setting={1} color={C.a} read={read(1)} magnify={TIMES} /></group><group position={place.b}><Rig axle="f" setting={step} color={C.b} read={read(step)} magnify={TIMES} /></group></>;
}
/** 试验台上的两根前防倾杆：远处蓝色是 D1，近处红色是现在的档位。用的就是实验室的零件 */
export default function Bench({ step }: { step: number }) {
  return <Scene label={`两根防倾杆两端反向各走 ${PULL * 1000} 毫米，近处的胳膊在第 ${step} 档`} view={BENCH_VIEW}><Pair step={step} /></Scene>;
}
