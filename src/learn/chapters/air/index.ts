import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 零件·下压力：从一小团空气的牛顿定律，算到快弯里哪一头先滑 */
export default chapter({
  id: "air", section: "零件", short: "下压力", title: "下压力：不加重量，多压一点",
  symbols, equations, numbers, checks, start, model: term,
  figures: {
    flow: fig("一小团空气，两个方向", "同一条牛顿第二定律，沿着流线用一次，横着流线用一次。"),
    parts: fig("空气从哪里把车往下压", "前唇、底板和尾翼各在哪里，空气怎么从它们旁边流过。"),
    throat: fig("底板离地多高，吸得最紧", "空气挤过底板下面的窄缝。理想空气越低越好，算上摩擦以后有一个最好的高度。"),
    press: fig("实验：车越快，压得越重", "前后两根轴自己的重量，加上空气多压的一份。拖动车速看它们怎么变。"),
    limit: fig("弯越大，极限越高", "横轴是弯的半径，纵轴是最多能到几个 g。没有空气时，弯再大也一样。"),
    both: fig("下压力和阻力，各把平衡往哪边推", "同一辆车，先不算空气，再加上下压力，再加上阻力。"),
    split: fig("实验：前后各要多少下压力", "从慢弯到快弯，平衡怎么变。拖动前后下压力，看红线怎么走。"),
  },
  page: () => import("./page.tsx"),
});
/** 车高那一章接着用：底板离地多高时下压力最大，为什么有这个高度 */
export { downAreas, FLOOR, narrowing, nearness, bestGap } from "./floor.ts";
export { relative, without, simple as simpleAir } from "./model.ts";
