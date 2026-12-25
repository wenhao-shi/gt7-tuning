import { create } from "zustand";
import { compare, sampleAt, type Axle, type CarModel, type Comparison } from "../engine/index.ts";
import { CORNERS, DEFAULT_SETUP, type Setup, type SetupKey } from "../library/index.ts";
import { benchOf, buildCar } from "../assembly/index.ts";
import { OLD_IDS, type OldId as ItemId } from "./old.ts";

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
  /** 正在看三个代表弯里的哪一个 */
  cornerIndex: number;
  setValue: (key: SetupKey, value: number) => void;
  setItem: (item: ItemId) => void;
  setBench: (p: Partial<BenchState>) => void;
  setBoth: (b: Setup) => void;
  adoptB: () => void;
  selectCorner: (i: number) => void;
  set: (p: Partial<Pick<State, "view" | "focus" | "camera" | "exaggerate">>) => void;
}

const START_CORNER = 1;
const START_LOAD = Object.fromEntries(OLD_IDS.map((i) => [i, benchOf(i, DEFAULT_SETUP, "f").load.start])) as Record<ItemId, number>;

export const useLab = create<State>((set, get) => {
  const rerun = (p: Partial<State>) => {
    const s = { ...get(), ...p };
    // 没改的那辆车沿用，引擎才能沿用它已经算过的过弯结果
    const cars = p.a || p.b ? { a: p.a ? buildCar(s.a) : s.cars.a, b: p.b ? buildCar(s.b) : s.cars.b } : s.cars;
    set({ ...p, cars, cmp: compare(cars.a, cars.b, CORNERS[s.cornerIndex]) });
  };
  const b: Setup = { ...DEFAULT_SETUP, "arb.f": 6 }, cars = { a: buildCar(DEFAULT_SETUP), b: buildCar(b) };
  return {
    a: DEFAULT_SETUP,
    b,
    cars,
    cmp: compare(cars.a, cars.b, CORNERS[START_CORNER]),
    view: "part",
    item: "arb",
    focus: "car",
    bench: { axle: "f", follow: false, load: START_LOAD },
    camera: "chase",
    exaggerate: true,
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
    selectCorner: (cornerIndex) => rerun({ cornerIndex }),
    set,
  };
});

export const useCorner = () => useLab((s) => CORNERS[s.cornerIndex]);

/** 播放时钟放在 React 之外，避免每帧触发重渲染 */
const reduced =
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const clock = { t: 0, playing: !reduced, rate: 0.5 };

/** 两车都过完为止，先到的停在终点等 */
export const duration = (c: Comparison) => Math.max(c.a.frames.at(-1)!.t, c.b.frames.at(-1)!.t);

/** 某一里程对应的时刻，以 A 车为准 */
export const timeAt = (c: Comparison, s: number) => sampleAt(c.a, s).t;

// 减少动态效果时，直接停在载荷转移最明显的弯心
if (reduced) {
  const c = useLab.getState().cmp;
  clock.t = timeAt(c, (c.path.marks.mid + c.path.marks.exit) / 2);
}

/** 整车侧倾在画面上放大几倍。再大，最软的设定过高速弯时后减振器会碰到半轴，见 assembly.test.ts */
export const ROLL_SCALE = 9;
/** 试验台上零件的变形放大几倍 */
export const BENCH_SCALE = 10;
