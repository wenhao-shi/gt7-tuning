import type { TuningItem } from "./types.ts";

const common = { step: 10, unit: "N/mm", format: String };

export const spring: TuningItem = {
  id: "spring", name: "自然频率", gt7: "自然频率 Natural Frequency", group: "main", part: "spring", glow: ["spring"],
  controls: [
    // 范围取自 iracing-ford-gt3：前 158–385，后 158–280，取整
    { ...common, key: "spring.f", name: "前弹簧", axle: "f", min: 160, max: 380, lead: "hz.f" },
    { ...common, key: "spring.r", name: "后弹簧", axle: "r", min: 160, max: 280, lead: "hz.r" },
  ],
  presets: [
    { name: "前更硬", b: { "spring.f": 380, "spring.r": 160 }, lesson: "前轴分担更多，中速弯和高速弯更容易转向不足，低速弯只变一点点" },
    { name: "前软后硬", b: { "spring.f": 160, "spring.r": 240 }, lesson: "后轴分担更多，每个弯的弯中都是转向过度" },
    { name: "都硬", b: { "spring.f": 380, "spring.r": 210 }, lesson: "侧倾变小一些，弯中的平衡几乎不变，压路肩更颠" },
    // 后弹簧默认已接近最软，只能降一点，所以软下来的主要是前面，平衡一定会跟着变
    { name: "都软", b: { "spring.f": 220, "spring.r": 160 }, lesson: "侧倾变大，车轮更贴路面；前面软得更多，也更容易转向过度" },
  ],
  start: { corner: "medium", phase: "mid" }, measures: ["roll", "rollShare"],
  text: {
    change: "哪根轴的弹簧加硬，哪根轴就更容易先滑。两根一起加硬，侧倾变小。",
    why: "车身侧倾时，外侧弹簧压短、内侧伸长。弹簧越硬，这根轴左右轮的载荷差越大，合计抓地越少。",
    cost: "弹簧越硬，过颠簸时接地力波动越大。",
    turn: "弯中转向不足：前面调软或后面调硬。弯中转向过度：前面调硬，但低速弯几乎没用；后弹簧默认已经接近最软，没有多少可降。颠簸的赛道整体调软。",
    bench: "内径相同，钢丝越粗弹簧越硬：刚度大约随钢丝直径的四次方增长，所以粗一点点就硬很多。",
    game: "GT7 用自然频率表示弹簧软硬：把车身压一下再放开，每秒上下晃几次。",
  },
};
