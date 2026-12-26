import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 零件·下压力：从一小团空气的牛顿定律，算到快弯里哪一头先滑 */
export default chapter({
  id: "air", section: "零件", short: "下压力", title: "下压力：不加重量，多压一点",
  symbols, equations, numbers, checks: {}, trials, drawn, start, model: term,
  figures: {
    load: fig("空气压的，和自己的重量", "从车侧面看：每根轴自己压着多少，空气多压多少。再比一比多压同样多时，加铁块和加空气各要多出多少、能多出多少。"),
    flow: fig("一小团空气，两个方向", "压强怎么推一块板。再对一小团空气用同一条牛顿第二定律：沿着流线一次，横着流线一次。"),
    parts: fig("空气从哪里把车往下压", "前唇、底板和尾翼各在哪里，空气怎么从它们旁边流过。"),
    slot: fig("车底是一条窄缝", "从侧面看车底：缝有多高、多长，出口有多高，摩擦拖住空气多少，最后两样合起来在哪里最小。"),
    throat: fig("实验：底板离地多高，吸得最紧", "空气挤过底板下面的窄缝。曲线是每一种高度吸得多紧，白竖线是最紧的高度，左右两边松下来的原因不同。"),
    measure: fig("下压力面积和车高，怎么量", "风洞里称出每根轴多压多少，除以风的那一份；再看底板前后各离地多高时，一共压多少、前轴占几成。"),
    press: fig("实验：车越快，压得越重", "前后两根轴自己的重量，加上空气多压的一份；下面再把同一份换算成自己重量的几成。"),
    limit: fig("弯越大，极限越高", "同样 1 g，慢弯和快弯的车速差多少，空气各多压多少；再看弯从小到大，最多能到几个 g。"),
    even: fig("两个前后比，放在一起比", "一条是重量怎么分给前后轴，一条是下压力怎么分。前轴在哪一条里占得多，决定了车越快越往哪边走。"),
    price: fig("尾翼往上推空气，要付阻力", "尾翼每秒把一股空气往上推，车得到往下的力，也被往后拖。"),
    both: fig("下压力和阻力，各把平衡往哪边推", "先看阻力由谁来付，再看同一辆车先不算空气，再加上下压力，再加上阻力。"),
    split: fig("实验：前后各要多少下压力", "从慢弯到快弯，平衡怎么变；下面是快弯的极限和最高车速。拖动前后下压力，看红线怎么走。"),
    use: fig("动哪一头，换来什么", "五种调法放在一起：快弯的平衡、快弯最多几个 g、最高车速。蓝虚线是原始。"),
  },
  page: () => import("./page.tsx"),
});
/** 车高那一章接着用：底板离地多高时下压力最大，为什么有这个高度 */
export { downAreas, FLOOR, narrowing, nearness, bestGap } from "./floor.ts";
export { relative, without, simple as simpleAir } from "./model.ts";
