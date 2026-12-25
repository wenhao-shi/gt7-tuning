import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 零件·制动平衡：固定的比例遇上会变的理想比例，哪一头先锁，锁了以后车往哪里去 */
export default chapter({
  id: "brake", section: "零件", short: "制动平衡", title: "制动平衡：哪一头先锁，差别是直着走还是掉头",
  symbols, equations, numbers, checks, start,
  figures: {
    bench: fig("一根杆，把一脚分成两份", "踏板推在杆的哪一处，决定前后各分到多少制动力。"),
    cross: fig("实验：70% 在什么时候正好", "从侧面看刹车：重量往前搬，前后制动力的比例不变。"),
    rain: fig("实验：干地调好的比例，带到雨天", "干地和雨天各刹到有一头锁死，看另一头还剩多少没用上。"),
    spin: fig("锁后轮和锁前轮", "从上面看两辆车。都直着刹过了头，车头都先歪 1°，一辆后轮锁死，一辆前轮锁死。"),
    corner: fig("实验：带着刹车入弯", "三个弯入弯时的平衡，随前轴出几成怎么变。"),
  },
  page: () => import("./page.tsx"),
});
export { hardest, loadAt } from "./straight.ts";
export { bestShare, crossing, entry, idealShare, safeShare, WET } from "./model.ts";
