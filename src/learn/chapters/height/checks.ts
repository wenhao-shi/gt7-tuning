import type { Sum } from "../../chapter.ts";
import { AT, BEST, FOUND, left, parkFor, perNewton, running, STOCK } from "./model.ts";
import type { Hands } from "./start.ts";
import { TYRE_RATE, wheelRateOf } from "../spring/index.ts";

const { Z } = running(STOCK, AT), sink = (k: number) => BEST.f + Z.f * k * 1000;
const level: Sum = {
  answer: parkFor(), within: 0.035, unit: "mm",
  slips: [
    { value: sink(2 * perNewton("f")), say: "下压力是整根轴的，左右两侧各扛一半。" },
    { value: BEST.f - Z.f * perNewton("f") * 1000, say: "方向反了。跑起来会沉下去，所以停着时要留得更高。" },
    { value: sink(1 / (2 * (wheelRateOf("f") + TYRE_RATE))), say: "弹簧和轮胎是串联，加起来的是柔度，不是刚度。" },
  ],
  hint: "把车速拖到 200 km/h，读出前轴多压多少，用[sink]算出要沉多少，再加上最好的高度。",
  then: () => ({ park: FOUND, speed: AT, ride: { f: FOUND, r: STOCK.r } }),
};
export const checks = { level, pair: ({ ride }: Hands) => left(ride) };
