import type { TuningItem } from "./types.ts";

const common = { step: 10, unit: "N/mm", format: String };

export const spring: TuningItem = {
  id: "spring", name: "自然频率", partName: "弹簧", part: "spring",
  controls: [
    // 范围取自 iracing-ford-gt3：前 158–385，后 158–280，取整
    { ...common, key: "spring.f", name: "前弹簧", axle: "f", min: 160, max: 380 },
    { ...common, key: "spring.r", name: "后弹簧", axle: "r", min: 160, max: 280 },
  ],
  presets: [
    { name: "前硬后软", b: { "spring.f": 280, "spring.r": 160 } }, { name: "前软后硬", b: { "spring.f": 160, "spring.r": 240 } },
    { name: "都硬", b: { "spring.f": 300, "spring.r": 270 } }, { name: "都软", b: { "spring.f": 160, "spring.r": 160 } },
  ],
  derived: "rideFrequency",
  text: {
    why: "车身侧倾时，外侧弹簧压短、内侧伸长。弹簧越硬，同样的力压得越少，侧倾就越小：",
    together: "前后弹簧和防倾杆",
    stage: "红色为改后的弹簧，和原始的粗细对比请看单件试验台",
    bench: {
      manual: "两根弹簧压同样的力，看谁缩得多",
      follow: "外侧车轮的弹簧，各按自己的侧倾受力",
      followDetail: "按弯外侧车轮的压缩量受力，和主画面过弯同步。",
      note: "内径相同，钢丝越粗弹簧越硬：刚度大约随钢丝直径的四次方增长，所以粗一点点就硬很多。",
    },
    game: "GT7 用自然频率表示弹簧软硬。",
  },
};
