import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 零件·制动平衡：固定的比例遇上会变的理想比例，哪一头先锁，锁了以后车往哪里去 */
export default chapter({
  id: "brake", section: "零件", short: "制动平衡", title: "制动平衡：哪一头先锁，差别是直着走还是掉头",
  symbols, equations, numbers, checks: {}, trials, drawn, start,
  figures: {
    pedal: fig("平衡杆", "踏板推在杆的哪一处，两个主缸就各分到多少。"),
    bench: fig("一根杆，把一脚分成两份", "踏板推在杆的哪一处，决定前后各分到多少制动力。"),
    disc: fig("从油压到地面", "刹车片夹住盘，得到力矩；力矩换来地面的力；地面给到头，轮子就锁死。"),
    side: fig("从左边看刹车", "制动力前后按固定的比例分，重量往前搬；两个比例一样时，两根轴一样吃力。"),
    lines: fig("会变的比例，遇上不变的比例", "理想的比例随减速度往上走，装在车上的是一条横线。"),
    cross: fig("实验：70% 在什么时候正好", "从侧面看刹车：重量往前搬，前后制动力的比例不变。"),
    road: fig("能刹到哪里", "每种路面能刹到的地方是一块尖角，尖在理想的那条线上。"),
    rain: fig("实验：干地调好的比例，带到雨天", "干地和雨天各刹到有一头锁死，看另一头还剩多少没用上。"),
    lab: fig("和完整计算比", "最大减速度差多少；最好的比例跟着路面走，还是跟着车速走。"),
    lock: fig("锁死的轮子和还在滚的轮子", "锁死的轮子只会往后拖；还在滚的，歪一点就有一大份侧向力。"),
    yaw: fig("车头会不会越转越快", "两辆车各锁死一根轴，看还在滚的那根轴把车头往哪边转。"),
    spin: fig("锁后轮和锁前轮", "从上面看两辆车。都直着刹过了头，车头都先歪 1°，一辆后轮锁死，一辆前轮锁死。"),
    law: fig("法规管的那一段", "减速 0.15 到 0.8 g 之间，后轴不许比前轴更吃力。"),
    turn: fig("一边刹车一边拐弯", "后轴两个轮子各有一个圆；两根轴各要多少侧向、多少制动，各压着多少。"),
    corner: fig("实验：带着刹车入弯", "三个弯入弯时的平衡，随前轴出几成怎么变。"),
    gap: fig("高速弯为什么低一截", "默认比例下三个弯的平衡和减速度，再把原因一件件拿掉。"),
    heat: fig("盘和油路为什么做成这样", "刹车每秒吃掉多少，盘的形状，前后两条油路。"),
    dial: fig("往哪边挪", "往前挪、往后挪各得到什么，过头了会怎样。"),
    engine: fig("发动机也在刹后轮", "后轮的制动力里有发动机的一份，踩得越轻，这一份越显得大。"),
  },
  page: () => import("./page.tsx"),
});
export { hardest, loadAt } from "./straight.ts";
export { bestShare, crossing, entry, idealShare, safeShare, WET } from "./model.ts";
