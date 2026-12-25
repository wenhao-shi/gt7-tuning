import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { useSeen } from "../kit/controls.tsx";
import type { P3 } from "../../parts/shape.ts";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** 朝目标走一步；没走完就要下一帧。返回新的值 */
export function useEase() {
  const more = useThree((s) => s.invalidate);
  return (now: number, goal: number, dt: number) => {
    if (still() || Math.abs(goal - now) < 1e-4) return goal;
    more();
    return goal + (now - goal) * Math.exp(-Math.min(dt, 0.05) * 7);
  };
}

/** 从 from 的方向看 at，远近刚好装下 half（半宽、半高） */
export interface View { from: P3; at: P3; half: [number, number] }
/** 换了 view 就平滑地移过去。turn 是读者转过的角度 */
function Shot({ view, turn }: { view: View; turn: React.RefObject<number> }) {
  const { camera, size, invalidate } = useThree(), ease = useEase(), now = useRef<number[] | null>(null);
  useEffect(() => invalidate(), [view, invalidate]);
  useFrame((_, dt) => {
    const goal = [...view.from, ...view.at, ...view.half], n = (now.current = now.current ? now.current.map((x, i) => ease(x, goal[i]!, dt)) : goal), at = new THREE.Vector3(n[3], n[4], n[5]);
    const tan = Math.tan(((camera as THREE.PerspectiveCamera).fov * Math.PI) / 360), far = Math.max(n[7]! / tan, n[6]! / (tan * (size.width / size.height)));
    camera.position.set(n[0]!, n[1]!, n[2]!).normalize().multiplyScalar(far).applyAxisAngle(THREE.Object3D.DEFAULT_UP, turn.current).add(at);
    camera.lookAt(at);
  });
  return null;
}

/** 三维的图。只在屏幕里时画，而且只在有变化时才画下一帧；左右拖或左右方向键转动 */
export function Scene({ label, view, children }: { label: string; view: View; children: ReactNode }) {
  const [box, seen] = useSeen(), turn = useRef(0), grab = useRef<number | null>(null), wake = useRef(() => {});
  const spin = (by: number) => { turn.current = THREE.MathUtils.clamp(turn.current + by, -1.4, 1.4); wake.current(); };
  const move = (e: PointerEvent) => { if (grab.current === null) return; spin((grab.current - e.clientX) * 0.007); grab.current = e.clientX; };
  useEffect(() => { if (seen) wake.current(); }, [seen]);
  return (
    <div ref={box} className="scene" role="img" aria-label={`${label}。左右方向键转动视角`} tabIndex={0}
      onKeyDown={(e) => { const by = { ArrowLeft: -0.15, ArrowRight: 0.15 }[e.key]; if (by) { e.preventDefault(); spin(by); } }}
      onPointerDown={(e) => { grab.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={move} onPointerUp={() => { grab.current = null; }} onPointerCancel={() => { grab.current = null; }}>
      <Canvas flat dpr={[1, 1.75]} frameloop={seen ? "demand" : "never"} camera={{ fov: 26, near: 0.1, far: 30 }} onCreated={({ invalidate }) => { wake.current = invalidate; }}>
        <color attach="background" args={["#000000"]} />
        <Environment frames={1} resolution={256} environmentIntensity={0.7}>
          <Lightformer intensity={3} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[7, 3, 1]} />
          <Lightformer intensity={2} position={[-5, 2, -2]} rotation-y={Math.PI / 2} scale={[6, 1.2, 1]} />
          <Lightformer intensity={2} position={[5, 2, 2]} rotation-y={-Math.PI / 2} scale={[6, 1.2, 1]} />
          <Lightformer intensity={1.6} position={[0, 1.5, -6]} scale={[8, 1, 1]} />
        </Environment>
        <directionalLight position={[2.5, 6, -4]} intensity={1.2} />
        {children}
        <Shot view={view} turn={turn} />
      </Canvas>
    </div>
  );
}
