import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { terms } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 原理·轮胎：一块接地面同时推车和拐弯。补上“后轮还要推车”和“车头和车轮斜着” */
export default chapter({
  id: "tyre", section: "原理", short: "轮胎：推车和拐弯", title: "匀速过弯，为什么也要踩着油门",
  symbols, equations, numbers, trials, drawn, start, model: terms,
  figures: {
    jobs: fig("后轮有两份活", "从上面看一辆左转的车：前轮只把车往弯心拉，后轮还要往前推。"),
    bristles: fig("刷毛可以往任何方向歪", "从上面看接地面：推着车的时候，刷毛往弯心歪，也往前歪；两个方向各错开多少，合起来朝哪边出力。"),
    round: fig("摩擦圆：一个轮子的力最大到哪里", "从上面看一个轮子的接地面。往前是一根轴，往弯心是一根轴，零在正中，力的箭尖不能出圈。"),
    circle: fig("实验：一块接地面，两个方向", "圆的半径是这个轮子最多能出的力。旁边是一根根刷毛往哪里歪、哪里在滑。"),
    scrub: fig("什么在把车往后拖", "从上面看：斜着滚的前轮，力有一点朝后；空气往后拖；两个后轮一共往前推，把它们抵消。角度画大了。"),
    steady: fig("实验：匀速过弯，后轮要推多少", "空气、前轮的拖拽、后轮自己的拖拽，三段接起来就是要推的。"),
    product: fig("为什么越来越陡", "长方形的宽是前轴的侧向力，高是侧偏角的正弦，面积就是拖拽。"),
    rear: fig("后轴还剩多少", "一根轴有两个轮子，也就有两个大小不同的圆。左右推得一样多，亏得不一样多。"),
    nose: fig("车头往弯里斜着走", "从上面看：后轮固定在车身上，它要斜，整辆车就得斜过去；前轮再比车身多转一点。角度画大了。"),
    tug: fig("外侧前轮把车头往弯外拽", "从上面看：前轮转了一个角度，侧向力就有一份朝后。外侧的大得多，车头被往弯外拽，前轴得多出一份力拉回来。"),
    tip: fig("弯心在正侧面偏前一点", "从车里看：车头斜着，过弯的加速度就有一小份朝着车头，人往弯外甩，也往后靠。"),
    pitch: fig("往前加速时，前轴少压，后轴多压", "从侧面看：推力在地面，重心在高处，相隔轴距的前后轮用压力差顶住它。"),
    slant: fig("实验：弯有多急，轮胎有多硬", "换一个弯、换一种轮胎，车头和前轮各斜多少，平衡一步一步走到哪里。"),
    sum: fig("三个弯，两步加起来", "每个弯先往甩尾走一步，再往推头走一大步，停下来的地方就是平衡。"),
    soft: fig("大小有多准", "轮胎斜多少度才用满，这两步就各让平衡变多少。"),
    throttle: fig("实验：回一点方向，换多少油门", "前轴和后轴各用掉几成，用满的线在哪里，哪一头先滑。"),
    trade: fig("让出一点方向，换多少加速", "横轴是向前的加速度，纵轴是横向的。三次让出同样多的横向，前两次换来的多，第三次少。"),
    exit: fig("出弯那一格为什么偏得这么多", "实验室的中速弯出弯，每次关掉一件事，平衡变几个百分点。"),
    leave: fig("出弯时后轮要推的", "同一套计算：匀速和出弯，后轴都用满时，推力由哪几份组成，侧面各少掉多少。"),
    coast: fig("整脚松开油门", "两根轴的极限各往哪边走。"),
    knobs: fig("入弯、弯中、出弯，一起看", "中速弯三段的平衡。蓝色是原始，红色是调过以后。"),
    other: fig("换轮胎，换驱动轮", "同一个小模型，换掉一样东西，平衡变成多少。"),
  },
  page: () => import("./page.tsx"),
});
export { both, pull } from "./bristle.ts";
export { wheels } from "./drive.ts";
export { reach } from "./reach.ts";
export { airDrag, dragArea, pushNeeded, pushTerm, sideLeft, slantTerm, slipFor, termFor, total, turnWith, wider } from "./model.ts";
