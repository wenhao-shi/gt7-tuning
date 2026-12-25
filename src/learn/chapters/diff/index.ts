import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 零件·差速器：两个后轮怎么分推力。补上“差速器” */
export default chapter({
  id: "diff", section: "零件", short: "差速器：左右怎么分", title: "两个后轮，为什么不干脆焊在一起",
  symbols, equations, numbers, checks, start, model: term,
  figures: {
    paths: fig("两个后轮走的路不一样长", "左边俯视一个弯，外侧轮的圆弧长。右边是焊在一起时，两个轮子的毛根各往哪边歪。"),
    gears: fig("一个小齿轮，怎么把扭矩分成两半", "左边看力，右边看转速。小齿轮像一根两头平衡的杠杆。"),
    apart: fig("实验：焊死的后轴，谁推得更多", "左边是两个后轮的摩擦圆，右边是内侧比外侧多推的力由哪两项组成。"),
    yaw: fig("左右推得不一样，车头就被拧", "俯视。推力差乘上半个轮距是一个力矩，前后轴的侧向力要跟着变。"),
    inside: fig("差速器里面", "坐在壳体上看：齿轮、离合片、把扭矩变成压紧力的坡道。"),
    hold: fig("实验：离合片什么时候锁得住", "白线是锁住需要扛的力，蓝线和红线是离合片扛得住的。"),
    where: fig("同一个差速器，在哪些弯里往哪边推", "横轴是弯的半径，纵轴是装上离合片以后平衡变几个百分点。线是小模型，点是引擎。"),
  },
  page: () => import("./page.tsx"),
});
export { clutch, gap, SPIN, STIFFER, welded } from "./axle.ts";
export { edge, halves, holdOf, OPEN, rearAxle, state, termFor, WELDED } from "./model.ts";
