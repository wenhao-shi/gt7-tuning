import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 零件·外倾角：车轮此刻朝哪边倒，倒着的轮胎为什么能多出力，一个设定怎么照顾里外两个轮子 */
export default chapter({
  id: "camber", section: "零件", short: "外倾角", title: "外倾角：好好的轮子，为什么要装歪",
  symbols, equations, numbers, checks, start, model: term,
  figures: {
    three: fig("让车轮倒的三件事", "右前轮，从车后面看。灰线竖直，白线跟着车轮，两条线的夹角就是车轮倒了多少。"),
    lean: fig("实验：开到极限，外侧前轮还朝里倒多少", "上：从车后面看前轴。下：前后轴各两个轮子，横向加速度变大时各自倒多少。"),
    arc: fig("倒着滚，胎面走的是弧", "从上面看，毛尖留在直线上，毛根跟着弧走。每一处，刷毛出的力和压力是同一个形状。"),
    across: fig("压力往哪一边偏", "从车后面看外侧轮。侧向力让外边压得重，朝弯内倒让里边压得重，两样可以抵消。"),
    axle: fig("实验：整根轴装多少最好", "一张是抓地随倾斜怎么变，两个点是外侧和内侧前轮。另一张是整根前轴加起来，随外倾怎么变。"),
  },
  page: () => import("./page.tsx"),
});
export { bestSet, leans, lost, times, timesLong, type Lean } from "./lean.ts";
export { axleMost, bestOf, leanAt, rollOf, simple, termWith } from "./model.ts";
