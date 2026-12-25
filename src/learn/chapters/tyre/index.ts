import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 原理·轮胎：一块接地面同时推车和拐弯。补上“后轮还要推车” */
export default chapter({
  id: "tyre", section: "原理", short: "轮胎：推车和拐弯", title: "匀速过弯，为什么也要踩着油门",
  symbols, equations, numbers, checks, start, model: term,
  figures: {
    circle: fig("实验：一块接地面，两个方向", "左边是一根根刷毛往哪里歪、哪里在滑，右边是合起来的力。圆的半径是这个轮子最多能出的力。"),
    scrub: fig("斜着滚的轮子，力有一点朝后", "俯视。左边是一个前轮，右边是整辆车往前和往后的力。角度画大了。"),
    steady: fig("实验：匀速过弯，后轮要推多少", "四个轮子各有一个圆，越重越大。后轮的箭头除了朝弯心，还要朝前。"),
    throttle: fig("实验：回一点方向，换多少油门", "横轴是向前的加速度，纵轴是横向的。两条线以下是两根轴各自做得到的。"),
    exit: fig("出弯那一格为什么偏得这么多", "实验室的中速弯出弯，每次关掉一件事，平衡变几个百分点。"),
  },
  page: () => import("./page.tsx"),
});
export { both, pull } from "./bristle.ts";
export { wheels } from "./drive.ts";
export { airDrag, dragArea, pushNeeded, sideLeft, slipFor, termFor, total, wider } from "./model.ts";
