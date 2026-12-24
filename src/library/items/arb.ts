import { GT3 } from "../car.ts";
import type { TuningItem } from "./types.ts";

const steps = { f: GT3.arb.f.value.steps, r: GT3.arb.r.value.steps };
const common = { min: 1, step: 1, unit: "", format: (v: number) => `D${v}` };

export const arb: TuningItem = {
  id: "arb", name: "防倾杆", partName: "防倾杆", part: "arb",
  controls: [
    { ...common, key: "arb.f", name: "前防倾杆", axle: "f", max: steps.f },
    { ...common, key: "arb.r", name: "后防倾杆", axle: "r", max: steps.r },
  ],
  presets: [
    { name: "前硬后软", b: { "arb.f": 6, "arb.r": 1 } }, { name: "前软后硬", b: { "arb.f": 1, "arb.r": 7 } },
    { name: "都硬", b: { "arb.f": 6, "arb.r": 7 } }, { name: "都软", b: { "arb.f": 1, "arb.r": 1 } },
  ],
  text: {
    why: "车身侧倾时，左右车轮一高一低，带着两片刀片反向摆动，把扭力管拧紧。刀片立得越直，杆越硬，侧倾就越小：",
    together: "前后两根杆",
    stage: "半透明蓝杆是原始设定的参照，没有装在车上",
    bench: {
      manual: "两根杆的两端移动同样的距离，看谁更费力",
      follow: "两根杆各按自己的整车侧倾受力",
      followDetail: "两根杆各自按整车侧倾受力，和主画面过弯同步。",
      note: "刀片平放时像跳板一样容易弯，力传不到扭力管上，杆就软；立起来几乎不弯，变形全靠扭力管，杆就硬。中间几档每转一格变化最大，两头变化很小。",
    },
    game: "GT7 用级数表示防倾杆硬度。",
  },
};
