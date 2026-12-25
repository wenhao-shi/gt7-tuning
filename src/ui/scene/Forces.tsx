import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { downforce } from "../../engine/index.ts";
import { AXLE_Z, HALF, WHEELS } from "../../assembly/index.ts";
import { useLab } from "../lab.ts";
import { live, NEAR } from "./live.ts";
import { flat, INK, paint } from "./paint.ts";

/** 地面上 1 m 代表多少 N：椭圆和力的箭头用同一把尺子，箭头碰到椭圆就是到了极限 */
export const N_PER_M = 10700;
/** 红圈比蓝圈抬高一点，两圈差不多大时也分得清 */
export const LIFT = 0.17;
const HAIR = 0.034;

/** 椭圆圈，线宽不随大小变。顶点只存角度和内外沿，大小在着色器里定 */
function ring(color: THREE.Color, dashes: number) {
  const angle: number[] = [], idx: number[] = [], n = dashes || 1, seg = dashes ? 4 : 128, fill = dashes ? 0.66 : 1;
  for (let d = 0; d < n; d++) for (let j = 0; j < seg; j++) {
    const b = angle.length / 3;
    for (const k of [j, j + 1]) for (const e of [0, 1]) angle.push(((d + (k / seg) * fill) / n) * Math.PI * 2, e, 0);
    idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
  }
  const geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(angle, 3));
  geometry.setIndex(idx);
  const size = { value: new THREE.Vector2(1, 1) };
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, toneMapped: false, uniforms: { size, color: { value: color } },
    vertexShader: `uniform vec2 size; void main() {
      vec2 c = vec2(cos(position.x), sin(position.x)), n = normalize(c / max(size, .001)), p = c * size - n * position.y * ${HAIR};
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, 0., p.y, 1.); }`,
    fragmentShader: "uniform vec3 color; void main() { gl_FragColor = vec4(color, 1.);\n#include <colorspace_fragment>\n}",
  });
  return { geometry, material, size: size.value };
}
/** 圈里淡淡的蓝，越靠近极限越亮 */
const disc = new THREE.CircleGeometry(1, 96).rotateX(-Math.PI / 2);
const fill = new THREE.ShaderMaterial({
  depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, toneMapped: false,
  vertexShader: "varying vec2 u; void main() { u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: "varying vec2 u; void main() { gl_FragColor = vec4(vec3(.004, .13, 1.) * (.04 + .5 * pow(length(u), 5.)), 1.);\n#include <colorspace_fragment>\n}",
});

/** 平面箭头，沿 +y，头的大小不随长度变 */
function arrow() {
  const g = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(21), 3)), p = g.attributes.position;
  g.setIndex([0, 1, 2, 1, 3, 2, 4, 5, 6]);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
  /** down 时箭头朝下，尖在原点 */
  return { g, set(len: number, wide = 0.022, down = false) {
    const head = Math.min(wide * 6, len * 0.6), at = (y: number) => (down ? len - y : y);
    [[-wide, 0], [wide, 0], [-wide, len - head], [wide, len - head], [-wide * 3.4, len - head], [wide * 3.4, len - head], [0, len]].forEach(([x, y], i) => p.setXYZ(i, x, at(y), 0));
    p.needsUpdate = true;
  } };
}

/** 过弯：每个车轮脚下的抓地椭圆，和轮胎此刻出的力 */
function Grip({ index }: { index: number }) {
  const { side, axle } = WHEELS[index], group = useRef<THREE.Group>(null), inner = useRef<THREE.Mesh>(null), arms = useRef<(THREE.Group | null)[]>([]);
  const o = useMemo(() => ({ a: ring(INK.a, 28), b: ring(INK.b, 0), arrows: [arrow(), arrow()], hot: flat(INK.b.clone()) }), []);
  useFrame(() => {
    const { now } = live;
    group.current!.visible = now.mode === "corner";
    if (now.mode !== "corner") return;
    const a = now.a.wheels[index], b = now.b.wheels[index];
    // x 是左右方向（侧向力），z 是前后方向（纵向力）
    o.a.size.set(a.gripY / N_PER_M, a.gripX / N_PER_M); o.b.size.set(b.gripY / N_PER_M, b.gripX / N_PER_M);
    inner.current!.scale.set(o.a.size.x || 1e-3, 1, o.a.size.y || 1e-3);
    o.hot.color.copy(INK.b).lerp(INK.warn, THREE.MathUtils.smoothstep(b.use, NEAR.from, NEAR.to));
    [a, b].forEach((w, i) => {
      const len = Math.hypot(w.fx, w.fy) / N_PER_M, g = arms.current[i]!;
      g.visible = len > 0.02; g.rotation.y = Math.atan2(w.fy, w.fx); o.arrows[i].set(len);
    });
  });
  return (
    <group ref={group} position={[side * HALF, 0.02, AXLE_Z[axle]]}>
      <mesh ref={inner} geometry={disc} material={fill} />
      <mesh geometry={o.a.geometry} material={o.a.material} position-y={0.004} frustumCulled={false} />
      <mesh geometry={o.b.geometry} material={o.b.material} position-y={LIFT} frustumCulled={false} />
      {o.arrows.map((x, i) => (
        <group key={i} ref={(g) => { arms.current[i] = g; }} position-y={i ? LIFT : 0.006}>
          <mesh geometry={x.g} material={i ? o.hot : paint.a} rotation-x={-Math.PI / 2} />
        </group>
      ))}
    </group>
  );
}

const patch = new THREE.RingGeometry(0.2, 0.235, 48).rotateX(-Math.PI / 2);
/** 过颠簸：路面往上顶每个车轮的力。车轮离地时箭头消失，脚下的路面亮起琥珀色的圈 */
export const N_PER_M_UP = 9000;
/** 这对箭头立在离轮心多远的外侧，左右一共占多宽 m。文字要让开它 */
export const UP = { out: (side: number) => HALF + (side > 0 ? 0.58 : 0.42), half: 0.15 };
function Contact({ index }: { index: number }) {
  const { side, axle } = WHEELS[index], group = useRef<THREE.Group>(null), air = useRef<THREE.Mesh>(null), camera = useThree((s) => s.camera), arrows = useMemo(() => [arrow(), arrow()], []);
  useFrame(() => {
    const { now, by } = live, g = group.current!;
    g.visible = now.mode === "bump"; air.current!.visible = false;
    if (now.mode !== "bump") return;
    g.position.y = air.current!.position.y = 0.012 + by.bounce * now.b.wheels[index].road;
    air.current!.visible = now.b.wheels[index].load <= 0;
    g.rotation.y = Math.atan2(camera.position.x - g.position.x, camera.position.z - g.position.z);
    [now.a, now.b].forEach((f, i) => { const { load } = f.wheels[index]; g.children[i].visible = load > 60; arrows[i].set(load / N_PER_M_UP, 0.018); });
  });
  return <>
    <mesh ref={air} geometry={patch} material={paint.warn} position={[side * HALF, 0, AXLE_Z[axle]]} scale-z={1.5} />
    <group ref={group} position={[side * UP.out(side), 0, AXLE_Z[axle]]}>
      {arrows.map((x, i) => <mesh key={i} geometry={x.g} material={i ? paint.b : paint.a} position-x={i ? 0.08 : -0.08} />)}
    </group>
  </>;
}

/** 空力：此刻压在车头和车尾上的下压力，画在前唇和尾翼上方 */
const N_PER_M_DOWN = 5200;
function Downforce() {
  const group = useRef<THREE.Group>(null), camera = useThree((s) => s.camera);
  const list = useMemo(() => (["f", "r"] as const).flatMap((axle) => [0, 1].flatMap((which) => {
    const x = arrow();
    return [-0.6, 0, 0.6].map((at) => ({ axle, which, at, x }));
  })), []);
  useFrame(() => {
    const { base, now } = useLab.getState(), force = [downforce(base.car, live.now.a.speed), downforce(now.car, live.now.b.speed)];
    list.forEach(({ axle, which, x, at }, i) => {
      if (at === 0) x.set(Math.max(0.02, force[which][axle] / N_PER_M_DOWN), 0.016, true);
      const o = group.current!.children[i];
      o.rotation.y = Math.atan2(camera.position.x - o.position.x, camera.position.z - o.position.z);
    });
  });
  return (
    <group ref={group}>
      {list.map(({ axle, which, at, x }, i) => (
        <mesh key={i} geometry={x.g} material={which ? paint.b : paint.a} position={[at + (which ? 0.07 : -0.07), axle === "f" ? 0.1 : 1.34, axle === "f" ? -2.32 + 0.35 * Math.abs(at) : 2.12]} />
      ))}
    </group>
  );
}

export function Forces() {
  const wing = useLab((s) => s.item === "aero");
  return <>{WHEELS.map((_, i) => <Grip key={i} index={i} />)}{WHEELS.map((_, i) => <Contact key={i} index={i} />)}{wing && <Downforce />}</>;
}
