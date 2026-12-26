import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { VIEWS } from "../../../assembly/view.ts";
import { C } from "../../../parts/shape.ts";
import type { Scrub } from "../../kit/scrub.ts";
import { Label } from "../../three/Label.tsx";
import { Scene } from "../../three/Scene.tsx";
import { BENCH_VIEW, plate, press, rest, TIMES } from "./bench.ts";
import { STOCK } from "./model.ts";

const { Rig, place } = VIEWS.spring;
function Pair({ rate, clock }: { rate: number; clock: Scrub }) {
  const invalidate = useThree((s) => s.invalidate), was = plate(STOCK.f), now = plate(rate), more = (rest(rate) - rest(STOCK.f)) * 1000;
  useEffect(() => { invalidate(); return clock.on(() => invalidate()); }, [rate, clock, invalidate]);
  const read = (k: number) => () => { const x = press(k, clock.t); return { x: x * TIMES, force: k * 1000 * x }; };
  return (
    <>
      <group position={place.a}><Rig axle="f" setting={STOCK.f} color={C.a} force={C.text} read={read(STOCK.f)} magnify={1} /></group><group position={place.b}><Rig axle="f" setting={rate} color={C.b} force={C.text} read={read(rate)} magnify={1} /></group>
      {/* 停着时上压板在哪里：蓝的是原始，红的是现在 */}
      <Line points={[[-0.3, was, 0.07], [0.3, was, 0.07]]} color={C.a} lineWidth={2} dashed dashSize={0.014} gapSize={0.01} depthTest={false} renderOrder={2} />
      {Math.abs(more) > 0.05 && <><Line points={[[-0.02, now, 0.07], [0.3, now, 0.07]]} color={C.b} lineWidth={2} depthTest={false} renderOrder={2} /><Line points={[[0, was, 0.07], [0, now, 0.07]]} color={C.b} lineWidth={5} depthTest={false} renderOrder={2} />
        <Label lit at={[0, Math.min(was, now) - 0.03, 0.07]}>{`${more > 0 ? "多" : "少"}压 ${Math.abs(more).toFixed(1)} mm`}</Label></>}
    </>
  );
}
/** 试验台上的两根前弹簧，压着同样重的一角车身。用的就是实验室的零件，时间由 clock 说了算 */
export default function Bench({ rate, clock }: { rate: number; clock: Scrub }) {
  return <Scene label={`两根前弹簧压着同样重的车身，左边 ${STOCK.f}，右边 ${rate} N/mm`} view={BENCH_VIEW}><Pair rate={rate} clock={clock} /></Scene>;
}
