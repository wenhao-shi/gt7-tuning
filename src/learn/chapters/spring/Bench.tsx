import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { VIEWS } from "../../../assembly/view.ts";
import { C } from "../../../parts/shape.ts";
import { Scene } from "../../three/Scene.tsx";
import { BENCH_VIEW, LAST, rest, SLOW, SWING, TIMES } from "./bench.ts";
import { hertzOf, STOCK } from "./model.ts";

const { Rig, place } = VIEWS.spring, calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function Pair({ rate, push }: { rate: number; push: number }) {
  const invalidate = useThree((s) => s.invalidate), t = useRef(LAST), seen = useRef(push);
  useEffect(() => { if (push !== seen.current && !calm()) t.current = 0; seen.current = push; invalidate(); }, [rate, push, invalidate]);
  useFrame((_, dt) => { if (t.current < LAST) { t.current = Math.min(LAST, t.current + Math.min(dt, 0.05) / SLOW); invalidate(); } }, -1);
  const read = (k: number) => () => {
    // 从压下去的地方放开。最后一小段收住，回到停着的位置
    const left = Math.min(1, (LAST - t.current) / 0.08), x = rest(k) * (1 + SWING * (rest(STOCK.f) / rest(k)) * left * Math.cos(2 * Math.PI * hertzOf("f", { "spring.f": k }) * t.current));
    return { x: x * TIMES, force: k * 1000 * x };
  };
  return <><group position={place.a}><Rig axle="f" setting={STOCK.f} color={C.a} force={C.text} read={read(STOCK.f)} magnify={1} /></group><group position={place.b}><Rig axle="f" setting={rate} color={C.b} force={C.text} read={read(rate)} magnify={1} /></group></>;
}
/** 试验台上的两根前弹簧，压着同样重的一角车身。用的就是实验室的零件。push 每加一，就压一下再放开 */
export default function Bench({ rate, push }: { rate: number; push: number }) {
  return <Scene label={`两根前弹簧压着同样重的车身，左边 ${STOCK.f}，右边 ${rate} N/mm`} view={BENCH_VIEW}><Pair rate={rate} push={push} /></Scene>;
}
