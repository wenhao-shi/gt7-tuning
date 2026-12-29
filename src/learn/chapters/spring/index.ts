import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 零件·弹簧：从一角车身的牛顿第二定律说到频率，再从钢丝算到侧倾刚度，串上轮胎，让重心歪出去 */
export default chapter({
  id: "spring", section: "零件", short: "弹簧与自然频率", title: "弹簧：为什么调的是每秒晃几次",
  symbols, equations, numbers, trials, drawn, start, model: term,
  figures: {
    corner: fig("一角车身怎么晃", "一块车身压在一根弹簧上：离开平衡位置多远，弹簧往回拉多少，一秒里几个来回。"),
    sag: fig("每 1 g，车身移动多远", "先看上下方向，再看刹车：弹簧多压多少，车身低多少。"),
    cars: fig("同样的弹簧，同样的频率", "三角轻重不同的车身，压一下再放开。一组弹簧一样硬，一组频率一样。再看一辆车的两头各晃多快。"),
    coil: fig("弹簧是盘起来的扭杆", "取出一圈钢丝，再拉直。盘着和拉直，钢丝里面受的都是拧。"),
    wire: fig("从拧过的角度到缩短的长度", "拉直的钢丝量拧过多少，盘起来量缩短多少：每个尺寸从哪里量到哪里。"),
    turns: fig("一样硬的弹簧，绕几圈", "三根同样刚度的后弹簧，绕四圈、八圈、十二圈：钢丝多粗，应力多大，一根多重。"),
    wheel: fig("弹簧走得比车轮少", "弹簧装在摆臂中间：车轮走 i 份，它走 1 份，两处的力也差同样的倍数。"),
    hertz: fig("实验：换前弹簧，看它沉多少、晃多快", "两根前弹簧压着同样重的一角车身。红的那根可以换，看它沉多少、晃多快。"),
    split: fig("用重量和频率比两头", "每根轴画一块：宽是压着的重量，高是频率的平方，面积之比就是 λ。"),
    tyre: fig("轮胎也让一份", "从车后面看。轮胎被压扁，车身多歪一份；前后两根轴串上轮胎以后各剩多少。"),
    lean: fig("重心跟着歪出去", "从车后面看：重心移出去多远，重力多出多大的力臂，什么样的车才要紧。"),
    pair: fig("实验：放软前弹簧，再用杆补回来", "前后各有多大的侧倾刚度，串上轮胎以后剩多少，平衡落在哪里。"),
    agree: fig("三种弯里，补回来了没有", "完整计算给出的平衡：原始、只放软前弹簧、再拧硬前杆。"),
    jobs: fig("弹簧还管着什么", "换前弹簧，车头沉多少，轮子压得多不稳；弹簧和杆各能把平衡拉多远。"),
    use: fig("两种改法，三种弯", "前后一起改，和只改一头，各改了什么；同一个改动在哪种弯里变快。"),
  },
  page: () => import("./page.tsx"),
});
export { cornerMass, extraOf, hertzOf, RATIO, rollAngle, rollStiffness, shareOf, simple, stiffnessOn, TYRE_RATE, tyreRoll, wheelRateOf } from "./model.ts";
export { coilRate, hertz, toWheel, withTyre } from "./rates.ts";
