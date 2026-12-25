import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 零件·束角：左右两个轮子不平行。补上最后那一点力臂，再说清楚稳态为什么看不见它 */
export default chapter({
  id: "toe", section: "零件", short: "束角", title: "束角：差零点几度，凭什么有感觉",
  symbols, equations, numbers, checks, start, model: term,
  figures: {
    rod: fig("束角在哪里调", "从上面看后悬挂。红色的拉杆变长变短，车轮就转过一点。"),
    fight: fig("左右两个轮子互相顶着", "直着开时两个力抵消；整根轴歪过去以后，一边多出的正好是另一边少出的。"),
    pair: fig("实验：束角在什么时候帮忙", "两条曲线是外侧和内侧后轮，圆圈是没有束角时，红点是现在。另一张是两个轮子合起来多出多少。"),
    back: fig("实验：被推歪以后，回不回得来", "车头歪了 1°，两根轴的侧向力一个把车头转回来，一个把它推得更歪。"),
  },
  page: () => import("./page.tsx"),
});
export { arm } from "./model.ts";
export { bite, each, gain, most, moved } from "./pair.ts";
export { back, turnIn } from "./back.ts";
