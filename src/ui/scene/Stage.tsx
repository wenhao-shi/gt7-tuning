import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { addEffect, Canvas, useFrame, useThree } from "@react-three/fiber";
import { Car, type CarPose } from "../../assembly/view.ts";
import { ITEMS } from "../../library/index.ts";
import { useLab } from "../lab.ts";
import { clock } from "../playback.ts";
import { Forces } from "./Forces.tsx";
import { Gauges } from "./Gauges.tsx";
import { Labels, LabelSync } from "./Labels.tsx";
import { live, refresh } from "./live.ts";
import { pace, SHARP, step } from "./pace.ts";
import { Render } from "./Render.tsx";
import { Road } from "./Road.tsx";
import { CAMERA, View } from "./View.tsx";

const pose: CarPose = { stance: undefined as never, steer: 0, s: 0 };
const readPose = () => { pose.stance = live.b; pose.steer = live.now.b.steer; pose.s = live.now.b.s; return pose; };

function Scene({ simple, narrow, host, layer }: { simple: boolean; narrow: boolean; host: HTMLElement | null; layer: React.RefObject<HTMLDivElement | null> }) {
  const item = useLab((s) => s.item), setup = useLab((s) => s.now.setup), hidden = useLab((s) => s.hideBody);
  const [tall, setTall] = useState(1);
  useFrame(() => { refresh(); if (live.by.bounce !== tall) setTall(live.by.bounce); }, -3);
  return (
    <>
      <View host={host} narrow={narrow} />
      <Car setup={setup} glows={ITEMS[item].glow} hidden={hidden} simple={simple} read={readPose} />
      <Road tall={tall} /><Forces /><Gauges />
      <LabelSync layer={layer} host={host} />
      <Render simple={simple} />
      {!simple && <Pace />}
    </>
  );
}

/** 播放时太慢就降低清晰度，保住流畅；怎么决定见 pace.ts。停下来的画面总是最清楚的一档 */
function Pace() {
  const get = useThree((s) => s.get), state = useRef({ pace: pace(), at: 0, setup: undefined as unknown, now: undefined as unknown });
  // 浏览器给这一帧的时刻，useFrame 里拿不到
  useEffect(() => addEffect((at) => { state.current.at = at; }), []);
  // 赶在画之前：换清晰度会清空画布，画完再换就会黑一帧
  useFrame(() => {
    const p = state.current, { setup, now } = useLab.getState(), moved = setup !== p.setup || now !== p.now;
    p.setup = setup; p.now = now;
    const want = Math.min(devicePixelRatio, SHARP[clock.playing ? step(p.pace, p.at, moved) : 0]), { viewport, setDpr } = get();
    if (viewport.dpr !== want) setDpr(want);
  }, -4);
  return null;
}

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="status" className="absolute inset-0 grid place-content-center justify-items-center gap-3 p-6 text-center">
      <p className="text-lg font-semibold">{title}</p>{children}
    </div>
  );
}
/** three 建不起画布时会抛错。只丢掉三维画面，不影响别的面板 */
class Guard extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
const supported = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } };

/** 主画面中间的三维场景：玻璃车身、发光的零件、路面和路肩、四个轮子的抓地椭圆。从 lab.ts 和 playback.ts 读一切，不收参数 */
export function Stage() {
  const [ok] = useState(supported), [host, setHost] = useState<HTMLElement | null>(null), [lost, setLost] = useState(false), [round, setRound] = useState(0);
  const [narrow, setNarrow] = useState(false), layer = useRef<HTMLDivElement>(null), bench = useLab((s) => s.bench);
  // 画多细在打开时定一次：手机和窄屏用简单画法
  const mount = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    setNarrow(el.clientWidth < 700 || matchMedia("(pointer: coarse)").matches); setHost(el.parentElement);
  }, []);
  const again = () => { setLost(false); setRound((n) => n + 1); };
  const none = <Notice title="这个浏览器画不出三维画面"><p className="max-w-[40ch] text-dim">需要 WebGL 2。左右两边的设定、表格和曲线都能照常使用。</p></Notice>;
  return (
    <div ref={mount} className="absolute inset-0 bg-black">
      {!ok ? none : host && (
        <Guard fallback={none}>
          <Canvas key={round} flat frameloop={bench || lost ? "never" : "demand"} dpr={narrow ? [1, 2] : [1, SHARP[0]]} camera={CAMERA}
            gl={{ antialias: narrow, stencil: false, depth: narrow, powerPreference: "high-performance" }}
            onCreated={({ gl }) => { gl.setClearColor("#000", 1); gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); setLost(true); }); }}>
            <Scene simple={narrow} narrow={narrow} host={host} layer={layer} />
          </Canvas>
          <Labels layer={layer} />
        </Guard>
      )}
      {lost && <div className="absolute inset-0 bg-black"><Notice title="三维画面中断了">
        <p className="max-w-[40ch] text-dim">显卡收回了这块画布。其他面板照常使用。</p>
        <button type="button" className="pill bg-white/15" onClick={again}>重新画</button>
      </Notice></div>}
    </div>
  );
}
