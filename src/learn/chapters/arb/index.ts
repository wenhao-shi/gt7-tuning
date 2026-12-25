import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 零件·防倾杆：从钢的变形一步步算到 λ */
export default chapter({
  id: "arb", section: "零件", short: "防倾杆", title: "防倾杆：一根拧得动的钢管，决定谁多分",
  symbols, equations, numbers, checks, start, model: term,
  figures: {
    mechanism: fig("防倾杆什么时候出力", "坐在车身上看一根轴。两轮一起抬时杆跟着转，一高一低时杆才变形。"),
    twist: fig("拧和弯，都从形变算起", "管子被拧、胳膊被扳弯、胳膊转过角度，三种情况各自的形状。"),
    bench: fig("实验：转胳膊，杆变硬多少", "两根一样的防倾杆，只差胳膊转了多少，两端走得一样远。"),
    share: fig("实验：两根杆决定 λ", "前后弹簧和防倾杆的四个侧倾刚度，以及它们决定的 λ。"),
  },
  page: () => import("./page.tsx"),
});
export { barK, EVERY, nameOf, sameBars, shareOf, simple, STEPS, STOCK, SWING, withBars, type Bars } from "./model.ts";
