import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { VIEWS } from "../../../assembly/view.ts";
import { GT3 } from "../../../library/index.ts";
import { buildSpring, C, lathe, M, once } from "../../../parts/shape.ts";
import { ForceArrow } from "../../../parts/view.ts";
import { Scene } from "../../three/Scene.tsx";
import { Section } from "./Section.tsx";
import { LONG, LOW, moment, PERCH, SEAT, SETTING, STILL, viewOf, type Act } from "./inside.ts";

const { Rig } = VIEWS.damper;
/** 1 N 画多长 m。比试验台上长一些：这里的速度慢，力小 */
const PER_N = 1.7 / 26000;
const seat = once(() => lathe([[0, 0.0255], [0, 0.052], [0.006, 0.0535], [0.006, 0.0255]], 48));

function Moving({ act }: { act: Act }) {
  const { invalidate, gl } = useThree(), now = useRef(moment(act, STILL)), spring = useMemo(() => buildSpring(GT3.spring.value, 310e3), []), top = useRef<THREE.Group>(null), seen = useRef(false);
  useEffect(() => () => spring.g.dispose(), [spring]);
  // 不在屏幕里就停下来，不花力气；系统要求减少动态效果时一直停着
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, o = new IntersectionObserver(([e]) => { seen.current = !!e?.isIntersecting && !calm; invalidate(); });
    o.observe(gl.domElement); return () => o.disconnect();
  }, [gl, invalidate]);
  useEffect(() => invalidate(), [act, invalidate]);
  useFrame(() => {
    const n = (now.current = moment(act, seen.current ? performance.now() / 1000 : STILL)), high = LONG - n.place;
    spring.set(high - PERCH - SEAT); top.current?.position.setY(LOW + high - SEAT);
    if (seen.current) invalidate();
  }, -1);
  const m = M(), tip = useMemo(() => new THREE.Vector3(), []), push = () => now.current.force * PER_N, beam = () => LOW + LONG - now.current.place + 0.034;
  return (
    <>
      <Rig axle="f" setting={SETTING} color={C.b} magnify={1} read={() => ({ x: now.current.x, place: now.current.place, force: 0 })} />
      {/* 力是白的，零件才是红的，所以箭头自己画：压缩往下压，回弹往上拉，都在横梁外侧 */}
      <ForceArrow color={C.text} length={() => -Math.max(push(), 0)} tip={() => tip.set(0, beam(), 0)} />
      <ForceArrow color={C.text} length={() => Math.max(-push(), 0)} tip={() => tip.set(0, beam() + 0.045 + Math.max(-push(), 0), 0)} />
      <group visible={act === "together"}>
        <mesh geometry={seat()} material={m.forged} position={[0, LOW + PERCH - 0.006, 0]} />
        <mesh geometry={spring.g} material={m.spring} position={[0, LOW + PERCH, 0]} />
        <group ref={top}><mesh geometry={seat()} material={m.forged} /></group>
      </group>
    </>
  );
}
/** 实验室的那支前减振器，按真的速度来回 */
export default function Inside({ act, label }: { act: Act; label: string }) {
  return <Scene label={label} view={viewOf(act)}>{act === "oil" ? <Section /> : <Moving act={act} />}</Scene>;
}
