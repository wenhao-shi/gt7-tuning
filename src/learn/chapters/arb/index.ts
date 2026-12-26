import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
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
    roll: fig("一根轴怎么抵抗侧倾", "从车后面看：侧倾角 φ、侧倾刚度 K、载荷转移 Δ、轮距 T 各是怎么量的，前后两根轴怎么分。"),
    spring: fig("弹簧在车轮处有多硬", "先只抬一个车轮，再让车身歪过去：弹簧各压了多少，怎么把车身扳回来。"),
    mechanism: fig("防倾杆什么时候出力", "坐在车身上看一根轴。两轮一起抬时杆跟着转，一高一低时杆才变形。"),
    twist: fig("拧一根管子", "管子两端相对转过 ψ，每一层钢歪了多少；转过去看断面，每一圈各出多少力。"),
    arm: fig("弯一条胳膊", "一头夹死、尖端受力的扁钢：弯过去多少，截面朝哪边时更难弯。"),
    ends: fig("杆端刚度怎么量", "两端受大小一样、方向相反的力：管子拧一份，胳膊弯一份，加起来是杆端走的路。"),
    bench: fig("实验：转胳膊，杆变硬多少", "同一根防倾杆的一头，两种档位叠在一起，受一样大的力。看管子和胳膊各让了多少。"),
    hollow: fig("为什么做成这个尺寸", "一样硬的管子和实心杆并排；再看管壁里每一层使多大劲；最后看每一档里管子和胳膊各让多少。"),
    lever: fig("从杆端到整车", "车身歪过去时，杆端比车轮走得少；两根轴、四份刚度最后排成一条。"),
    share: fig("实验：两根杆决定 λ", "前后两根轴抵抗侧倾的本事从哪里来，载荷因此怎么分，哪一头先滑，车身歪多少。"),
    back: fig("平衡 B 是什么", "横向加速度慢慢加大，两根轴各在什么时候用满，差几成。"),
  },
  drawn,
  page: () => import("./page.tsx"),
});
export { barK, EVERY, nameOf, sameBars, shareOf, simple, STEPS, STOCK, SWING, withBars, type Bars } from "./model.ts";
