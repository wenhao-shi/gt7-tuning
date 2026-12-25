import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 零件·摆臂：从两根臂的几何找到车轮绕着转的点，由虚功算出侧向力有多少绕过弹簧，再放回整车 */
export default chapter({
  id: "links", section: "零件", short: "摆臂与侧倾中心", title: "摆臂：有一份力，弹簧从来没见过",
  symbols, equations, numbers, checks, start, model: term,
  figures: {
    arms: fig("两根摆臂", "右前轮的悬挂。车轮抬起时，两个球头各沿一段圆弧走；从上面看，每根摆臂是一个 A 字。"),
    point: fig("车轮绕着哪一点转", "怎么动：两根摆臂的延长线交于 O，接地点绕着它走。怎么受力：地面的两个力对 O 各有一个力臂。"),
    pivot: fig("实验：摆臂往哪边斜，侧倾中心就去哪里", "从车后面看一根轴。上摆臂的车身端可以上下挪。"),
    height: fig("实验：侧倾中心放多高，谁来扛", "上：从侧面看两个侧倾中心和重心。下：每根轴的载荷转移里，摆臂传走多少，弹簧和杆扛多少。"),
    high: fig("抬得越高，防倾杆越没有用", "前后侧倾中心一起抬高时，两根防倾杆能调出的 λ 的范围。"),
  },
  page: () => import("./page.tsx"),
});
export { centreOf, rollCentre, type Arm, type Centre } from "./arms.ts";
export { armsAt, centreAt, drawnHeight, full, heightsOf, jackOf, pushRolled, raisedBy, rollAngle, shareOf, sidesOf, simple, splitOf, STOCK, tiltAt, type Heights } from "./model.ts";
export { moment, rollPerG, shareWithArms } from "./split.ts";
