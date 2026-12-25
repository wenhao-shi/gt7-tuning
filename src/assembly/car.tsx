import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DEG, type Axle } from "../engine/index.ts";
import { GT3, type GlowId, type Setup } from "../library/index.ts";
import { barShape, box, buildSpring, C, once, splitterReach, wingShape, wingTilt } from "../parts/shape.ts";
import { PARTS, settingOf } from "./assemble.ts";
import { AERO_AT, cabin, floorLine, hull, mirrors, sillLines } from "./body-shape.ts";
import { bodyParts, cornerParts, hubAxle } from "./chassis-parts.ts";
import { linkParts } from "./drop-link.ts";
import { glow, glowOf, join, lit, outline, plain, type Piece } from "./finish.ts";
import { GLASS_LAYER, glasses } from "./glass.ts";
import { AXLE_Z, BAR, HALF, newFrames, ROLL_AXIS_Y, springLength, WHEEL_R, type FrameId, type Frames } from "./linkage.ts";
import { alignmentOf, carMatrix, cornerMatrix, poseWheels, WHEELS, type Stance } from "./stance.ts";
import { wheelParts as W } from "./wheel-geometry.ts";

/** 每帧要知道的：车怎么摆、方向打多少、走了多远 */
export interface CarPose { stance: Stance; steer: number; s: number }
/** hidden 时不画车身，但正在讲的前唇和尾翼留着。simple 给手机用：玻璃不折射 */
interface Props { setup: Setup; glows: readonly GlowId[]; hidden: boolean; simple: boolean; read: () => CarPose }

type Group = { part?: GlowId; geo: THREE.BufferGeometry };
/** 按“属于哪个零件”分开合并：讲到它时，只有它换成发光的材料 */
function grouped(pieces: (Piece & { part?: GlowId })[]): Group[] {
  const by = new Map<GlowId | undefined, Piece[]>();
  for (const p of pieces) by.set(p.part, [...(by.get(p.part) ?? []), p]);
  return [...by].map(([part, list]) => ({ part, geo: join(list) }));
}
const corner = (axle: Axle) => once(() => {
  const all = [...cornerParts(axle), ...linkParts.map((p) => ({ ...p, part: undefined }))], frames = [...new Set(all.map((p) => p.frame))];
  return frames.flatMap((frame) => grouped(all.filter((p) => p.frame === frame).map((p) => ({ geo: p.geo(), mat: p.mat, part: p.part }))).map((g) => ({ ...g, frame: frame as FrameId })));
});
const CORNER = { f: corner("f"), r: corner("r") };
const sprung = once(() => grouped(bodyParts.map((p) => ({ geo: p.geo(), mat: p.mat, part: p.part, at: new THREE.Matrix4().makeTranslation(0, 0, p.z) }))));
const wheel = once(() => {
  const back = new THREE.Matrix4().makeTranslation(-HALF, -WHEEL_R, 0);
  return {
    turning: grouped([
      { geo: W.tire(), mat: "rubber", part: "tyre" }, { geo: W.mark(), mat: "mark" },
      { geo: W.disc(), mat: "disc", part: "brake" }, { geo: W.bell(), mat: "cast" }, { geo: hubAxle(), mat: "steel", at: back },
    ]),
    rim: join([{ geo: W.rim(), mat: "steel" }, { geo: W.lug(), mat: "zinc" }]), ghost: W.rim(),
    still: grouped([{ geo: W.caliper(), mat: "caliper", part: "brake" }]),
  };
});

/** 和求解结果共用同一个矩阵对象，零件之间不会各算各的 */
const share = (m: THREE.Matrix4) => (o: THREE.Object3D | null) => { if (o) o.matrix = m; };
/** 直接写矩阵，摆法和测试用的是同一份 */
const move = (o: THREE.Object3D, write: (m: THREE.Matrix4) => void) => { write(o.matrix); o.matrixWorldNeedsUpdate = true; };
const glass = (o: THREE.Object3D | null) => { o?.layers.set(GLASS_LAYER); };

function Groups({ list, lit: on }: { list: Group[]; lit: (part?: GlowId) => boolean }) {
  return list.map((g, i) => <mesh key={i} geometry={g.geo} material={on(g.part) ? glowOf(g.part) : plain()} />);
}

function Corner({ index, frames, setup, simple, on, read }: { index: number; frames: Frames; setup: Setup; simple: boolean; on: (part?: GlowId) => boolean; read: () => CarPose }) {
  const { axle } = WHEELS[index], group = useRef<THREE.Group>(null), spin = useRef<THREE.Group>(null);
  const rate = setup[`spring.${axle}`] * 1000, spring = useMemo(() => buildSpring(GT3.spring.value, rate), [rate]);
  useEffect(() => () => spring.g.dispose(), [spring]);
  useFrame(() => {
    const { stance, s } = read();
    move(group.current!, (m) => cornerMatrix(stance, index, m));
    spin.current!.rotation.x = -s / WHEEL_R;
    spring.set(springLength(axle, frames));
  });
  const parts = CORNER[axle](), w = wheel();
  return (
    <group ref={group} matrixAutoUpdate={false}>
      {parts.map((g, i) => <mesh key={i} geometry={g.geo} material={on(g.part) ? glowOf(g.part) : plain()} ref={share(frames[g.frame])} matrixAutoUpdate={false} frustumCulled={false} />)}
      <mesh geometry={spring.g} ref={share(frames.spring)} matrixAutoUpdate={false} material={on("spring") ? glow() : springMetal()} frustumCulled={false} />
      <group ref={share(frames.knuckle)} matrixAutoUpdate={false}>
        <group position={[HALF, WHEEL_R, 0]}>
          <Groups list={w.still} lit={on} />
          <group ref={spin}>
            <Groups list={w.turning} lit={on} />
            {/* 讲刹车时轮辋换成玻璃，才看得见里面的刹车盘和卡钳 */}
            {on("brake") ? <mesh key="ghost" geometry={w.ghost} material={glasses()[simple ? "simple" : "full"].pane} ref={simple ? undefined : glass} /> : <mesh key="rim" geometry={w.rim} material={plain()} />}
          </group>
        </group>
      </group>
    </group>
  );
}
const springMetal = once(() => new THREE.MeshStandardMaterial({ color: "#C3C9D4", metalness: 0.55, roughness: 0.32 }));
const barMetal = once(() => new THREE.MeshStandardMaterial({ color: C.idle, metalness: 0.7, roughness: 0.4 }));

/** 防倾杆：管身扭转，刀片弯曲。左右两端各转多少，由两侧的连杆决定 */
function Bar({ axle, step, left, right, bright }: { axle: Axle; step: number; left: Frames; right: Frames; bright: boolean }) {
  const spec = GT3.arb[axle].value, bar = barShape(spec);
  const tube = useMemo(() => bar.buildTube("#ffffff"), [bar]), blades = useMemo(() => [bar.buildBlade(step), bar.buildBlade(step)], [bar, step]);
  useEffect(() => () => tube.g.dispose(), [tube]);
  useEffect(() => () => blades.forEach((b) => b.g.dispose()), [blades]);
  const fixed = useMemo(() => join(bar.mounts.map((p) => ({ geo: p.geo(), mat: p.mat }))), [bar]);
  const hub = useMemo(() => join([{ geo: bar.hub(), mat: "forged" }]), [bar]), eye = useMemo(() => join([{ geo: bar.eye(), mat: "forged" }]), [bar]);
  const roots = useRef<(THREE.Group | null)[]>([]), tips = useRef<(THREE.Group | null)[]>([]), last = useRef([NaN, NaN]), shownBlade = useRef<THREE.BufferGeometry>(null);
  useFrame(() => {
    const now = [left.bar, right.bar];
    if (blades[0].g === shownBlade.current && now.every((v, i) => v === last.current[i])) return;
    shownBlade.current = blades[0].g; last.current = now;
    const [l, r] = now.map((a) => bar.split(step, a));
    tube.twist(l.root, r.root);
    [l, r].forEach((p, i) => {
      blades[i].bend(p.bend); roots.current[i]!.rotation.x = p.root;
      bar.tipMatrix(p.bend, tips.current[i]!.matrix);
    });
  });
  const m = bright ? glow() : barMetal();
  return (
    <group position={[0, BAR.y, AXLE_Z[axle] + BAR.z]}>
      <mesh geometry={tube.g} material={m} /><mesh geometry={fixed} material={plain()} />
      {[-1, 1].map((s, i) => (
        <group key={s} scale={[s, 1, 1]}>
          <group ref={(o) => { roots.current[i] = o; }} position={[BAR.reach, 0, 0]}>
            <mesh geometry={blades[i].g} material={m} /><mesh geometry={hub} material={plain()} />
            <group ref={(o) => { tips.current[i] = o; }} matrixAutoUpdate={false}><mesh geometry={eye} material={plain()} /></group>
          </group>
        </group>
      ))}
    </group>
  );
}

/** 前唇和尾翼。讲空力时轮廓发光，隐藏车身也留着 */
function Aero({ setup, bright, simple }: { setup: Setup; bright: boolean; simple: boolean }) {
  const { pane, small } = glasses()[simple ? "simple" : "full"], { f, r } = { f: setup["aero.f"], r: setup["aero.r"] }, line = bright ? lit() : outline();
  const draw = (list: (() => THREE.BufferGeometry)[], m = pane) => list.map((g, i) => <mesh key={i} geometry={g()} material={m} ref={simple ? undefined : glass} />);
  return (
    <>
      {/* 前唇伸在车头外面，平时只看得见一条悬空的细线，所以讲空力时才画 */}
      {bright && <group position={AERO_AT.front}><group position={[0, 0, -splitterReach(f)]}>
        {draw(wingShape.front.moving)}<mesh geometry={wingShape.front.edge()} material={line} />
      </group></group>}
      <group position={AERO_AT.rear}>
        {draw(wingShape.rear.fixed, small)}
        <group rotation={[wingTilt(r), 0, 0]}>{draw(wingShape.rear.moving)}<mesh geometry={wingShape.rear.edge()} material={line} /></group>
      </group>
    </>
  );
}

/** 配重：一块钢板，压在底板上、两根纵梁之间，越重越长 */
const PLATE = { w: 0.34, h: 0.055, y: 0.1, density: 7850 };
function Ballast({ setup, bright }: { setup: Setup; bright: boolean }) {
  const { mass, at } = PARTS.ballast.model("f", settingOf("ballast", setup, "f")), long = mass / (PLATE.density * PLATE.w * PLATE.h);
  const geo = useMemo(() => long > 0 ? join([{ geo: box([0, 0, 0], [PLATE.w, PLATE.h, long], 0.006), mat: "steel" }]) : null, [long]);
  useEffect(() => () => geo?.dispose(), [geo]);
  return geo && <mesh geometry={geo} position={[0, PLATE.y, (AXLE_Z.f + AXLE_Z.r) / 2 + at]} material={bright ? glowOf("ballast") : plain()} />;
}

const floorTube = once(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(floorLine(), true), 200, 0.007, 6, true));

/** 整辆车：底盘、车轮、玻璃车身。每帧先求解四个车轮，所有零件都挂在求解结果上 */
export function Car({ setup, glows, hidden, simple, read }: Props) {
  const all = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null);
  const frames = useMemo(() => WHEELS.map(newFrames), []), fit = useMemo(() => ({ f: alignmentOf(setup, "f"), r: alignmentOf(setup, "r") }), [setup]);
  const toe = { f: setup["toe.f"] * DEG, r: setup["toe.r"] * DEG };
  const on = (part?: GlowId) => part !== undefined && glows.includes(part);
  useFrame(() => {
    const { stance, steer } = read();
    move(all.current!, (m) => carMatrix(stance, m)); body.current!.rotation.z = -stance.roll;
    poseWheels(stance, steer, fit, toe, frames);
  }, -1);
  const skin = glasses()[simple ? "simple" : "full"], layer = simple ? undefined : glass;
  return (
    <group ref={all} matrixAutoUpdate={false}>
      {WHEELS.map((_, i) => <Corner key={i} index={i} frames={frames[i]} setup={setup} simple={simple} on={on} read={read} />)}
      <group ref={body} position={[0, ROLL_AXIS_Y, 0]}><group position={[0, -ROLL_AXIS_Y, 0]}>
        <Groups list={sprung()} lit={on} />
        {(["f", "r"] as const).map((a, i) => <Bar key={a} axle={a} step={setup[`arb.${a}`]} left={frames[i * 2]} right={frames[i * 2 + 1]} bright={on("arb")} />)}
        <Ballast setup={setup} bright={on("ballast")} />
        {!hidden && <>
          <mesh geometry={hull()} material={skin.hull} ref={layer} /><mesh geometry={cabin()} material={skin.pane} ref={layer} />
          {mirrors().map((g, i) => <mesh key={i} geometry={g} material={skin.small} ref={layer} />)}
          {/* 门槛的线离玻璃的亮边太远，平时看着像车外的一根线，和前唇一起只在讲空力时画 */}
          {on("wing") && sillLines().map((g, i) => <mesh key={i} geometry={g} material={outline()} ref={layer} />)}
        </>}
        {(!hidden || on("wing")) && <Aero setup={setup} bright={on("wing")} simple={simple} />}
        {on("floor") && <mesh geometry={floorTube()} material={lit()} />}
      </group></group>
    </group>
  );
}
