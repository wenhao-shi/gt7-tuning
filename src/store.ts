import { create } from "zustand";
import { TRACKS, type Corner } from "./data/tracks.ts";
import { DEFAULT_SETUP, type Axle, type Setup } from "./physics/car.ts";
import { compare, FRAME_DT, type Comparison, type Frame, type Run } from "./physics/sim.ts";

export type View = "part" | "motion" | "track";
export type Focus = "front" | "rear" | "corner" | "car" | "bench";
/** 当前讲解的调校项 */
export type Item = "arb" | "spring";
export interface BenchState { axle: Axle; follow: boolean; load: Record<Item, number> }

interface State {
  a: Setup;
  b: Setup;
  cmp: Comparison;
  view: View;
  item: Item;
  focus: Focus;
  bench: BenchState;
  camera: "chase" | "top";
  exaggerate: boolean;
  trackIndex: number;
  cornerIndex: number;
  setValue: (key: keyof Setup, value: number) => void;
  setItem: (item: Item) => void;
  setBench: (p: Partial<BenchState>) => void;
  setBoth: (b: Setup) => void;
  adoptB: () => void;
  selectTrack: (i: number) => void;
  selectCorner: (i: number) => void;
  set: (p: Partial<Pick<State, "view" | "focus" | "camera" | "exaggerate">>) => void;
}

const START_TRACK = 0;
const START_CORNER = 5;
const cornerOf = (t: number, c: number): Corner => TRACKS[t].corners[c];

export const useLab = create<State>((set, get) => {
  const rerun = (p: Partial<State>) => {
    const s = { ...get(), ...p };
    set({ ...p, cmp: compare(s.a, s.b, cornerOf(s.trackIndex, s.cornerIndex)) });
  };
  const b = { ...DEFAULT_SETUP, arbF: 6 };
  return {
    a: DEFAULT_SETUP,
    b,
    cmp: compare(DEFAULT_SETUP, b, cornerOf(START_TRACK, START_CORNER)),
    view: "part",
    item: "arb",
    focus: "car",
    bench: { axle: "f", follow: false, load: { arb: 10, spring: 8 } },
    camera: "chase",
    exaggerate: true,
    trackIndex: START_TRACK,
    cornerIndex: START_CORNER,
    setValue: (key, value) => {
      const axle: Axle = key.endsWith("F") ? "f" : "r", s = get();
      // 在试验台上调节时留在试验台，只切换到对应的那根轴
      rerun({
        b: { ...s.b, [key]: value }, bench: { ...s.bench, axle },
        focus: s.focus === "bench" ? "bench" : axle === "f" ? "front" : "rear",
      });
    },
    // 换调校项时，两套设定都保留，画面回到整车
    setItem: (item) => set({ item, focus: get().focus === "bench" ? "bench" : "car" }),
    setBench: (p) => set({ bench: { ...get().bench, ...p } }),
    setBoth: (b) => rerun({ b, focus: get().focus === "bench" ? "bench" : "car" }),
    adoptB: () => rerun({ a: get().b }),
    selectTrack: (trackIndex) => rerun({ trackIndex, cornerIndex: 0 }),
    selectCorner: (cornerIndex) => rerun({ cornerIndex }),
    set,
  };
});

export const useCorner = () => useLab((s) => cornerOf(s.trackIndex, s.cornerIndex));

/** 播放时钟放在 React 之外，避免每帧触发重渲染 */
const reduced =
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const clock = { t: 0, playing: !reduced, rate: 0.5 };

export const duration = (c: Comparison) => (c.a.frames.length - 1) * FRAME_DT;

/** 某一里程对应的时刻，以 A 车为准 */
export const timeAt = (c: Comparison, s: number) => {
  const i = c.a.frames.findIndex((f) => f.s >= s);
  return (i < 0 ? c.a.frames.length - 1 : i) * FRAME_DT;
};

// 减少动态效果时，直接停在载荷转移最明显的弯心
if (reduced) {
  const c = useLab.getState().cmp;
  clock.t = timeAt(c, (c.path.marks.mid + c.path.marks.exit) / 2);
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export function sample(run: Run, t: number): Frame {
  const p = Math.min(Math.max(t / FRAME_DT, 0), run.frames.length - 1);
  const i = Math.floor(p), k = p - i;
  const a = run.frames[i], b = run.frames[Math.min(i + 1, run.frames.length - 1)];
  const out = { ...a };
  for (const key of ["t", "s", "x", "y", "heading", "roll", "steer", "speed", "ay", "usageF", "usageR", "offset"] as const)
    out[key] = mix(a[key], b[key], k);
  out.loads = a.loads.map((v, j) => mix(v, b.loads[j], k)) as Frame["loads"];
  return out;
}

export const EXAGGERATION = 10;
