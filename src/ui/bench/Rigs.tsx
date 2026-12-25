import { useEffect, useMemo, useRef, useState, type ComponentRef, type ComponentType } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import type { Axle } from "../../engine/index.ts";
import { settingOf } from "../../assembly/index.ts";
import { VIEWS } from "../../assembly/view.ts";
import type { PartId } from "../../parts/index.ts";
import { C } from "../../parts/shape.ts";
import type { PartView, RigLabel, RigProps } from "../../parts/view.ts";
import { useLab } from "../lab.ts";
import { MAGNIFY, NAME, readNow, useBench, type Which } from "./state.ts";

/** 每个零件的设定类型都不同，这里只负责转交，不认识具体零件 */
type AnyProps = Omit<RigProps<PartId>, "setting" | "other"> & { setting: unknown; other: unknown };
type AnyView = Omit<PartView<PartId>, "Rig" | "labels"> & { Rig: ComponentType<AnyProps>; labels?: RigLabel[] | ((p: Pick<AnyProps, "axle" | "setting" | "item" | "other">) => RigLabel[]) };
const viewOf = (part: PartId) => VIEWS[part] as unknown as AnyView;

const SIDES: Which[] = ["a", "b"];
const V = () => new THREE.Vector3();
/** 字固定挂在画布的父元素上：不指定时它跟着事件目标走，场景首次建好后会变一次，标签会丢 */
function useHome() {
  const canvas = useThree((s) => s.gl.domElement);
  return useMemo(() => ({ current: canvas.parentElement! }), [canvas]);
}

/** 画面比这更扁时，上下排的台架改成左右排 */
const FLAT = 1.15;
/** 两套台架现在各放在哪里 */
const placeOf = ({ place, beside, flat = FLAT }: AnyView, { width, height }: { width: number; height: number }) => (width / height > flat && beside) || place;

/** 台架上的一处小字。会变的内容和位置每帧直接写，不经过 React */
function Mark({ label: { text, at }, read, home }: { label: RigLabel; read: RigProps<PartId>["read"]; home: React.RefObject<HTMLElement> }) {
  const g = useRef<THREE.Group>(null), out = useRef<HTMLSpanElement>(null), half = useRef(0), spot = useMemo(V, []);
  useFrame(() => {
    const now = read();
    if (typeof at === "function") g.current?.position.set(...at(now));
    const el = out.current, t = typeof text === "function" ? text(now) : text;
    if (el && (el.textContent !== t || !half.current)) { el.textContent = t; half.current = el.offsetWidth / 2; }
  });
  /** 字快出画面时往里挪，不让它被切掉 */
  const inside = (o: THREE.Object3D, camera: THREE.Camera, { width, height }: { width: number; height: number }) => {
    spot.setFromMatrixPosition(o.matrixWorld).project(camera);
    const edge = half.current + 6;
    return [THREE.MathUtils.clamp(((spot.x + 1) / 2) * width, edge, Math.max(edge, width - edge)), THREE.MathUtils.clamp(((1 - spot.y) / 2) * height, 12, height - 12)];
  };
  return (
    <group ref={g} position={typeof at === "function" ? undefined : at}>
      <Html portal={home} center calculatePosition={inside} zIndexRange={[4, 0]} className="bench-label" style={{ pointerEvents: "none" }}><span ref={out} /></Html>
    </group>
  );
}

function Stand({ which, part, axle }: { which: Which; part: PartId; axle: Axle }) {
  const size = useThree((s) => s.size);
  const item = useLab((s) => s.item), setup = useLab((s) => (which === "a" ? s.base : s.now).setup), real = useBench((s) => s.real), view = viewOf(part), home = useHome();
  const rival = useLab((s) => (which === "a" ? s.now : s.base).setup), other = useMemo(() => settingOf(part, rival, axle), [part, rival, axle]);
  const setting = useMemo(() => settingOf(part, setup, axle), [part, setup, axle]), read = useMemo(() => () => readNow(which, part, axle), [which, part, axle]);
  const labels = useMemo(() => (typeof view.labels === "function" ? view.labels({ axle, setting, item, other }) : view.labels), [view, axle, setting, item, other]);
  return (
    <group position={placeOf(view, size)[which]}>
      <view.Rig item={item} axle={axle} setting={setting} other={other} color={C[which]} read={read} magnify={view.magnified && !real ? MAGNIFY : 1} />
      {/* 这里只写是哪一边。设定值写在画面下方的两栏里，台架挨得再近也不会叠字 */}
      <Html portal={home} position={view.tag[which]} center zIndexRange={[5, 0]} className="bench-tag" style={{ pointerEvents: "none" }}>
        <b data-which={which}>{NAME[which]}</b>
      </Html>
      {labels?.map((l, i) => <Mark key={i} label={l} read={read} home={home} />)}
    </group>
  );
}

/** 发光的零件晕开一圈。和主画面一样用一半的分辨率算辉光 */
function Post() {
  const { gl, scene, camera, size, viewport: { dpr } } = useThree();
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })), bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0, 0.45), full = bloom.setSize.bind(bloom);
    bloom.setSize = (w, h) => full(w / 2, h / 2);
    // 只留贴着零件的三层小光晕。大的两层会把整块黑底染上颜色
    bloom.compositeMaterial.uniforms.bloomFactors.value = [1, 0.8, 0.45, 0, 0];
    // 按颜色有多鲜艳来挑，不按亮度：灯照在金属上的高光再亮也不晕开，只有正在讲的零件发光
    bloom.materialHighPassFilter.fragmentShader = "uniform sampler2D tDiffuse; uniform float luminosityThreshold, smoothWidth; varying vec2 vUv; void main() { vec4 c = texture2D(tDiffuse, vUv); float k = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)); gl_FragColor = vec4(min(c.rgb, 1.5), 1.0) * smoothstep(luminosityThreshold, luminosityThreshold + smoothWidth, k); }";
    c.addPass(new RenderPass(scene, camera)); c.addPass(bloom); c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera]);
  useEffect(() => { composer.setPixelRatio(dpr); composer.setSize(size.width, size.height); }, [composer, size, dpr]);
  useEffect(() => () => { composer.passes.forEach((p) => p.dispose()); composer.dispose(); }, [composer]);
  useFrame(() => composer.render(), 1);
  return null;
}

/** 台架表面的点，取景用。每个零件最多取两千个：比包围盒贴得紧，斜着看时画面才放得满 */
function surface(root: THREE.Object3D): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  root.updateWorldMatrix(true, true);
  root.traverseVisible((o) => {
    // 成批画的小东西（油滴、钢板）都在台架里面，不用量
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh) return;
    const p = o.geometry.attributes.position as THREE.BufferAttribute, step = Math.ceil(p.count / 2000);
    for (let i = 0; i < p.count; i += step) out.push(V().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
  });
  return out;
}
/** 镜头的方向由零件给出，远近由这里定：两套台架和标签在任何窗口形状下都正好装得下 */
function Shot({ part, axle, stands, turn }: { part: PartId; axle: Axle; stands: React.RefObject<THREE.Group | null>; turn: React.RefObject<(x: number, y: number) => void> }) {
  const { camera, size } = useThree(), controls = useRef<ComponentRef<typeof OrbitControls>>(null), wait = useRef(0);
  useEffect(() => { wait.current = 2; }, [part, axle, size.width, size.height]);
  useFrame(() => {
    // 等台架第一次摆好位置再量
    if (!wait.current || --wait.current || !controls.current || !stands.current) return;
    const { camera: shot, tag, room = [] } = viewOf(part), place = placeOf(viewOf(part), size), corners = surface(stands.current);
    for (const w of SIDES) for (const p of [tag[w], ...room]) corners.push(V().set(...place[w]).add(V().set(...p)));
    const dir = V().set(...shot.from).sub(V().set(...shot.at)).normalize(), right = V().crossVectors(V().set(0, 1, 0), dir).normalize(), up = V().crossVectors(dir, right);
    const tanY = Math.tan(((camera as THREE.PerspectiveCamera).fov * Math.PI) / 360), tanX = (tanY * size.width) / size.height, middle = new THREE.Box3().setFromPoints(corners).getCenter(V()), p = V();
    let far = 0;
    // 试四遍：先按中心摆，再把画面里的上下、左右余量调匀
    for (let k = 0; k < 4; k++) {
      far = 0;
      for (const c of corners) { p.copy(c).sub(middle); far = Math.max(far, p.dot(dir) + Math.max(Math.abs(p.dot(right)) / (tanX * 0.94), Math.abs(p.dot(up)) / (tanY * 0.9))); }
      if (k === 3) break;
      let l = Infinity, r = -Infinity, b = Infinity, t = -Infinity;
      for (const c of corners) { p.copy(c).sub(middle); const z = far - p.dot(dir), x = p.dot(right) / z, y = p.dot(up) / z; l = Math.min(l, x); r = Math.max(r, x); b = Math.min(b, y); t = Math.max(t, y); }
      middle.addScaledVector(right, ((l + r) / 2) * far).addScaledVector(up, ((b + t) / 2) * far);
    }
    controls.current.target.copy(middle);
    camera.position.copy(middle).addScaledVector(dir, far);
    controls.current.update();
  });
  turn.current = (x, y) => {
    const c = controls.current;
    if (!c) return;
    c.setAzimuthalAngle(c.getAzimuthalAngle() + x); c.setPolarAngle(THREE.MathUtils.clamp(c.getPolarAngle() + y, 0.1, 1.55)); c.update();
  };
  return <OrbitControls ref={controls} enablePan={false} enableZoom minDistance={0.5} maxDistance={8} maxPolarAngle={1.55} />;
}

/** 摄影棚的灯只用来给金属照出高光，背景保持纯黑 */
const Studio = () => (
  <Environment frames={1} resolution={256} environmentIntensity={0.7}>
    <Lightformer intensity={3} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[7, 3, 1]} />
    <Lightformer intensity={2} position={[-5, 2, -2]} rotation-y={Math.PI / 2} scale={[6, 1.2, 1]} />
    <Lightformer intensity={2} position={[5, 2, 2]} rotation-y={-Math.PI / 2} scale={[6, 1.2, 1]} />
    <Lightformer intensity={1.4} position={[0, 1.5, 6]} rotation-y={Math.PI} scale={[8, 0.8, 1]} />
    <Lightformer intensity={1.4} position={[0, 1.5, -6]} scale={[8, 0.8, 1]} />
  </Environment>
);

let works: boolean | undefined;
/** 只试一次。试完把用掉的画布还回去 */
function canDraw() {
  if (works === undefined) { const gl = document.createElement("canvas").getContext("webgl2"); works = !!gl; gl?.getExtension("WEBGL_lose_context")?.loseContext(); }
  return works;
}

const TURN: Record<string, [number, number]> = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] };
/** 原始与改后两套台架并排。鼠标拖动或方向键转动视角 */
export function Rigs({ part, axle, label }: { part: PartId; axle: Axle; label: string }) {
  const stands = useRef<THREE.Group>(null), turn = useRef<(x: number, y: number) => void>(() => {}), [lost, setLost] = useState(false);
  if (!canDraw()) return <p className="bench-none">这个浏览器画不了三维画面，右边的图表和数字仍然可以看。</p>;
  return (
    <div className="bench-scene" tabIndex={0} role="group" aria-label={`${label}。按方向键转动视角`}
      onKeyDown={(e) => { const d = TURN[e.key]; if (d && e.target === e.currentTarget) { e.preventDefault(); turn.current(...d); } }}>
      <Canvas flat dpr={[1, 1.75]} camera={{ fov: 30, near: 0.05, far: 40, position: [0, 1, 3] }}
        onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", () => { if (gl.domElement.isConnected) setLost(true); })}>
        <color attach="background" args={["#000000"]} />
        <Studio />
        <directionalLight position={[2.5, 6, 3]} intensity={1.1} />
        <group ref={stands} key={part}>{SIDES.map((w) => <Stand key={w} which={w} part={part} axle={axle} />)}</group>
        <Shot part={part} axle={axle} stands={stands} turn={turn} />
        <Post />
      </Canvas>
      {lost && <p className="bench-none">三维画面中断了，关掉试验台再打开就能恢复。</p>}
    </div>
  );
}
