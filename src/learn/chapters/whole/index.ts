import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 原理·整体：从牛顿定律出发，搭一个能算的小模型，剩下一个未知数 λ */
export default chapter({
  id: "whole", section: "原理", short: "整体（简版）", title: "开快了，哪一头先滑",
  symbols, equations, numbers, checks, start,
  figures: {
    turning: fig("拐弯的力只能来自四块接地面", "俯视一辆正在过弯的车。拖动车速，看四块接地面一共要出多少力。"),
    slip: fig("实验：侧偏角换侧向力", "左边是接地面里哪里粘住、哪里在滑，右边是侧偏角换来多少侧向力。"),
    load: fig("实验：左右压得不一样，亏多少", "抓地随载荷变化的曲线是弯的。两个轮子压得不一样时，平均下来落在曲线下面。"),
    bodies: fig("两次力矩平衡", "从车后面看，左右压力的差顶住侧向力；从上面看，前后两根轴的侧向力互相平衡。"),
    ends: fig("实验：哪一头先用满", "给定 λ 和横向加速度，前后两根轴各用掉了几成抓地。"),
  },
  page: () => import("./page.tsx"),
});
export { neutralShare, shareNow, target } from "./start.ts";
