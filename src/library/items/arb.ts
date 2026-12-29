import { GT3 } from "../car.ts";
import type { TuningItem } from "./types.ts";

const steps = { f: GT3.arb.f.value.steps, r: GT3.arb.r.value.steps };
const common = { min: 1, step: 1, unit: "", format: (v: number) => `D${v}` };

export const arb: TuningItem = {
  id: "arb", name: "防倾杆", gt7: "防倾杆 Anti-Roll Bar", group: "main", part: "arb", glow: ["arb"],
  controls: [
    { ...common, key: "arb.f", name: "前防倾杆", axle: "f", max: steps.f, real: "bar.f" },
    { ...common, key: "arb.r", name: "后防倾杆", axle: "r", max: steps.r, real: "bar.r" },
  ],
  presets: [
    { name: "前硬后软", b: { "arb.f": 6, "arb.r": 1 }, lesson: "前轴分担更多，每个弯都更容易转向不足，也更慢" },
    { name: "前软后硬", b: { "arb.f": 1, "arb.r": 7 }, lesson: "后轴分担更多，每个弯都更容易转向过度，却更快：弯中先滑的前轮省力了" },
    { name: "都硬", b: { "arb.f": 6, "arb.r": 7 }, lesson: "侧倾变小，前后平衡只变一点点" },
    { name: "都软", b: { "arb.f": 1, "arb.r": 1 }, lesson: "侧倾稍微变大，前后平衡只变一点点" },
  ],
  start: { corner: "medium", phase: "mid" }, measures: ["roll", "rollShare"],
  text: {
    change: "哪根轴的防倾杆加硬，哪根轴就更容易先滑。两根一起加硬，主要是侧倾变小。",
    why: "车身侧倾时，左右车轮一高一低，把扭力管拧紧。杆越硬，这根轴左右轮的载荷差越大，合计抓地越少。",
    cost: "单边压上路肩时，两侧车轮被连在一起。杆越硬，被压的那个前轮越不容易贴住路面，车身受的冲击也稍大。",
    turn: "弯中转向不足：前面调软或后面调硬。原始设定弯中先滑的是前轮，所以按这辆车的数，这样也更快；代价是出弯时车尾更容易先滑。弯中转向过度：反过来，车尾更稳，但更慢。",
    bench: "刀片平放时像跳板一样容易弯，杆就软；立起来几乎不弯，变形全靠扭力管，杆就硬。中间几档每转一格变化最大，两头变化很小。",
    game: "GT7 用级数表示硬度，没有公布每级是多少。这里用真车的刀片档位。",
  },
};
