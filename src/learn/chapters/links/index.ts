import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 零件·摆臂：从两根臂的几何找到车轮绕着转的点，由虚功算出侧向力有多少绕过弹簧，再放回整车 */
export default chapter({
  id: "links", section: "零件", short: "摆臂与侧倾中心", title: "摆臂：有一份力，弹簧从来没见过",
  symbols, equations, numbers, trials, drawn, start, model: term,
  figures: {
    arms: fig("两根摆臂", "右前轮的悬挂。车轮抬起时，两个球头各沿一段圆弧走；从上面看，每根摆臂是一个 A 字。"),
    point: fig("车轮绕着哪一点转", "从车后面看：两根摆臂的延长线交于 O；从接地点量 O 有多远、多高；接地点往外挪多少。"),
    work: fig("侧向力走过的那一点路", "从车后面看一根轴：两个车轮各受哪几个力，接地点往哪边挪；再看外侧车轮的两个力，对 O 各有多长的力臂。"),
    centre: fig("侧倾中心在哪里", "从车后面看一根轴：载荷转移分成两份；接地点到 O 的连线走到车的中线时有多高；这个高度把重心高分成两截。"),
    pivot: fig("实验：摆臂往哪边斜，侧倾中心就去哪里", "从车后面看一根轴。上摆臂的车身端可以上下挪，看 O 和侧倾中心跟着去哪里。"),
    used: fig("画出来的高度，和实验室用的高度", "同一把尺子上，这套摆臂画出来的侧倾中心，和前后轴计算时用的；再看车身歪了以后它降多少。"),
    own: fig("车轮自己也往外甩", "从车后面看一根轴：两个车轮的重心有多高，离心力往哪边，比侧倾中心高多少。"),
    carry: fig("几份载荷，都压在轮胎上", "外侧车轮的几条路：一份顺着摆臂，一份经过弹簧和杆，一份是车轮自己的，最后都压扁轮胎。再看不经过弹簧的留住几成。"),
    parts: fig("侧倾角和 λ，重新算一遍", "车身绕着侧倾中心歪过去，重心的力臂短了一截；两根轴的载荷转移各由哪几份拼成。"),
    height: fig("实验：侧倾中心放多高，谁来扛", "从侧面看两个侧倾中心和重心；每根轴的载荷转移里，摆臂传走多少，车轮自己多少，弹簧和杆扛多少；前轴因此分走几成。"),
    even: fig("三种弯里，摆臂把平衡推到哪里", "完整计算给出的弯中平衡：摆臂不传、这辆车、前轴的侧倾中心抬到算出来的高度。"),
    high: fig("一起抬高，换来什么，丢掉什么", "前后侧倾中心一起抬高时，1 g 车身歪多少；两根防倾杆能调出的 λ 的范围。"),
    lift: fig("抬升和横着蹭", "从车后面看：两侧摆臂推车身的力不一样大，把车身往上抬；车轮跳起时，接地点横着挪多少。"),
    design: fig("摆臂为什么长成这样", "一样长又平行的摆臂和这辆车的比；车身高低变了，侧倾中心跑多远；下摆臂受多大的力。"),
    ride: fig("车身降低，力臂变了吗", "从侧面看：前后一起降低，重心和侧倾中心各低了多少，中间的力臂还剩多长。"),
  },
  page: () => import("./page.tsx"),
});
export { centreOf, rollCentre, type Arm, type Centre } from "./arms.ts";
export { armsAt, centreAt, drawnHeight, full, heightsOf, jackOf, pushRolled, raisedBy, rollAngle, shareOf, sidesOf, simple, splitOf, STOCK, tiltAt, weight, type Heights } from "./model.ts";
export { moment, rollPerG, shareWithArms } from "./split.ts";
