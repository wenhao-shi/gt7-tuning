import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 零件·差速器：两个后轮怎么分推力。补上“差速器” */
export default chapter({
  id: "diff", section: "零件", short: "差速器：左右怎么分", title: "两个后轮，为什么不干脆焊在一起",
  symbols, equations, numbers, checks: {}, trials, drawn, start, model: term,
  figures: {
    paths: fig("两个后轮走的路不一样长", "俯视一个弯，外侧轮的圆弧长。焊在一起时，两个轮子送出的胎面一样多，一个被往前推，一个被往后拖。"),
    gears: fig("一个小齿轮，怎么把扭矩分成两半", "从上面看后轴正中间：先看小齿轮受的力，再看三样东西各走多快。"),
    welded: fig("焊死以后，推力差从哪里来", "胎面往前后比往旁边硬多少；两个后轮的力各朝哪里；推力差由哪两段长度相减得到。"),
    apart: fig("实验：焊死的后轴，谁推得更多", "两段长度相减，剩下的就是内侧比外侧多推的力；它把车头往哪边拧。"),
    yaw: fig("左右推得不一样，车头就被拧", "俯视。推力差乘上半个轮距是一个力矩，前后轴的侧向力要跟着变。"),
    inside: fig("差速器里面", "坐在壳体上看：齿轮、离合片、把扭矩变成压紧力的坡道。"),
    clamp: fig("给油怎么变成夹紧", "十字轴挤在坡道上，坡道把压盘往外推；同一个压紧的力，一片一片传到底。"),
    law: fig("离合片扛得住多少", "横着是送进来的扭矩，竖着是左右最多能差的扭矩；再除以车轮半径，变成地上的力。"),
    hold: fig("实验：离合片什么时候锁得住", "白线是锁住需要扛的力，蓝线和红线是离合片扛得住的。"),
    where: fig("同一个差速器，在哪些弯里往哪边推", "横轴是弯的半径，纵轴是装上离合片以后平衡变几个百分点。线是小模型，点是引擎。"),
    phases: fig("入弯、弯中、出弯，各往哪边变", "实验室的九格。空心是开放式，红点是装上离合片，箭头是变的方向。"),
    ends: fig("更偏转向过度，不等于更滑", "中速弯里两根轴各在横向几个 g 用满，匀速和加速半个 g。"),
    levels: fig("三个滑块，各管哪一段", "横轴是级数，纵轴是平衡。蓝线是原始的级数。"),
  },
  page: () => import("./page.tsx"),
});
export { clutch, gap, SPIN, STIFFER, welded } from "./axle.ts";
export { edge, halves, holdOf, OPEN, rearAxle, state, termFor, WELDED } from "./model.ts";
