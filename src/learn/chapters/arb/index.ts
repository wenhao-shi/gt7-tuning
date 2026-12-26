import { chapter, fig } from "../../chapter.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 零件·防倾杆：从钢的变形一步步算到 λ */
export default chapter({
  id: "arb", section: "零件", short: "防倾杆", title: "防倾杆：一根拧得动的钢管，决定谁多分",
  symbols, equations, numbers, checks: {}, trials, start, model: term,
  figures: {
    mechanism: fig("防倾杆什么时候出力", "坐在车身上看一根轴。两轮一起抬时杆跟着转，一高一低时杆才变形。"),
    twist: fig("拧和弯，都从形变算起", "管子被拧、胳膊被扳弯、胳膊转过角度，三种情况各自的形状。"),
    bench: fig("实验：转胳膊，杆变硬多少", "同一根防倾杆的一头，两种档位叠在一起，受一样大的力。看管子和胳膊各让了多少。"),
    share: fig("实验：两根杆决定 λ", "前后两根轴抵抗侧倾的本事从哪里来，载荷因此怎么分，哪一头先滑，车身歪多少。"),
  },
  page: () => import("./page.tsx"),
});
export { barK, EVERY, nameOf, sameBars, shareOf, simple, STEPS, STOCK, SWING, withBars, type Bars } from "./model.ts";
