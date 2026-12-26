import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 原理·整体：从牛顿定律出发，搭一个能算的小模型，剩下一个未知数 λ */
export default chapter({
  id: "whole", section: "原理", short: "整体（简版）", title: "开快了，哪一头先滑",
  symbols, equations, numbers, checks: {}, trials, drawn, start,
  figures: {
    question: fig("车头先滑，还是车尾先滑", "从上面看同一个左转弯：一辆车头往外推，一辆车尾往外甩。"),
    circle: fig("拐弯要多大的力", "从上面看一辆正在左转的车：车速 v、半径 R、横向加速度 a_y 和侧向力 F，再把力和车重放在一起比。"),
    turning: fig("实验：开得越快，要的力越大", "俯视一辆正在左转的车。拖动车速，看四块接地面一共要出多少力。"),
    tread: fig("一个轮子怎么出侧向力", "从上面看一个轮子和它的接地面：侧偏角、刷毛歪了多少、压力怎么分布、哪里开始滑。"),
    slip: fig("实验：侧偏角换侧向力", "一幅是接地面里哪里粘住、哪里在滑，一幅是侧偏角换来多少侧向力。"),
    rubber: fig("压得越重，每一牛换来的越少", "两个轮子在同一个角度用满；摩擦系数随载荷下降；一个轮子最多能出多少侧向力。"),
    shift: fig("外侧多压，内侧少压", "从车后面看一根轴：左右压力怎么变，平方以后多出多少。"),
    load: fig("实验：左右压得不一样，亏多少", "抓地随载荷变化的曲线是弯的。两个轮子压得不一样时，平均下来落在曲线下面。"),
    bodies: fig("整辆车的力矩平衡", "从车后面看，左右压力的差顶住侧向力；从上面看，前后两根轴的侧向力互相平衡；从侧面看，重量怎么分给前后。"),
    limits: fig("每根轴在几个 g 时用满", "先分载荷转移，再看要出的力和能出的力在哪里碰上；前后各有一个极限，差几成就是平衡 B。"),
    ends: fig("实验：哪一头先用满", "给定 λ 和横向加速度，前后两根轴各用掉了几成抓地。"),
    missing: fig("只差一个数", "λ 从 0 到 1，平衡点把它分成两边。"),
  },
  page: () => import("./page.tsx"),
});
export { neutralShare, target } from "./start.ts";
