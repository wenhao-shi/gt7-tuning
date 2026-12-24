import { create } from "zustand";
import { compare, type Axle, type CarModel, type Comparison } from "../engine/index.ts";
import { DEFAULT_SETUP, ITEM_IDS, ITEMS, TRACKS, type Corner, type ItemId, type Setup, type SetupKey } from "../library/index.ts";
import { buildCar, PARTS } from "../assembly/index.ts";

export type View = "part" | "motion" | "track";
export type Focus = "front" | "rear" | "corner" | "car" | "bench";
export interface BenchState { axle: Axle; follow: boolean; load: Record<ItemId, number> }

interface State {
  a: Setup;
  b: Setup;
  /** 由 a、b 装成的车，和设定同步更新 */
  cars: { a: CarModel; b: CarModel };
  cmp: Comparison;
  view: View;
  /** 当前讲解的调校项 */
  item: ItemId;
  focus: Focus;
  bench: BenchState;
  camera: "chase" | "top";
  exaggerate: boolean;
  trackIndex: number;
  cornerIndex: number;
  setValue: (key: SetupKey, value: number) => void;
  setItem: (item: ItemId) => void;
  setBench: (p: Partial<BenchState>) => void;
  setBoth: (b: Setup) => void;
  adoptB: () => void;
  selectTrack: (i: number) => void;
  selectCorner: (i: number) => void;
  set: (p: Partial<Pick<State, "view" | "focus" | "camera" | "exaggerate">>) => void;
}

const START_TRACK = 0;
const START_CORNER = 5;
const START_LOAD = Object.fromEntries(ITEM_IDS.map((i) => [i, PARTS[ITEMS[i].part].bench.load.start])) as Record<ItemId, number>;
const cornerOf = (t: number, c: number): Corner => TRACKS[t].corners[c];

export const useLab = create<State>((set, get) => {
  const rerun = (p: Partial<State>) => {
    const s = { ...get(), ...p };
    // 没改的那辆车沿用，引擎才能沿用它已经算过的过弯结果
    const cars = p.a || p.b ? { a: p.a ? buildCar(s.a) : s.cars.a, b: p.b ? buildCar(s.b) : s.cars.b } : s.cars;
    set({ ...p, cars, cmp: compare(cars.a, cars.b, cornerOf(s.trackIndex, s.cornerIndex)) });
  };
  const b: Setup = { ...DEFAULT_SETUP, "arb.f": 6 }, cars = { a: buildCar(DEFAULT_SETUP), b: buildCar(b) };
  return {
    a: DEFAULT_SETUP,
    b,
    cars,
    cmp: compare(cars.a, cars.b, cornerOf(START_TRACK, START_CORNER)),
    view: "part",
    item: "arb",
    focus: "car",
    bench: { axle: "f", follow: false, load: START_LOAD },
    camera: "chase",
    exaggerate: true,
    trackIndex: START_TRACK,
    cornerIndex: START_CORNER,
    setValue: (key, value) => {
      const axle: Axle = key.endsWith(".f") ? "f" : "r", s = get();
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

export const duration = (c: Comparison) => (c.a.frames.length - 1) * c.a.dt;

/** 某一里程对应的时刻，以 A 车为准 */
export const timeAt = (c: Comparison, s: number) => {
  const i = c.a.frames.findIndex((f) => f.s >= s);
  return (i < 0 ? c.a.frames.length - 1 : i) * c.a.dt;
};

// 减少动态效果时，直接停在载荷转移最明显的弯心
if (reduced) {
  const c = useLab.getState().cmp;
  clock.t = timeAt(c, (c.path.marks.mid + c.path.marks.exit) / 2);
}

export const EXAGGERATION = 10;
