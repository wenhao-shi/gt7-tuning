import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 零件·弹簧：从一角车身的牛顿第二定律说到频率，再从钢丝算到侧倾刚度，串上轮胎，让重心歪出去 */
export default chapter({
  id: "spring", section: "零件", short: "弹簧与自然频率", title: "弹簧：为什么调的是每秒晃几次",
  symbols, equations, numbers, checks, start, model: term,
  figures: {
    cars: fig("同样的弹簧，同样的频率", "三角轻重不同的车身，压一下再放开。左边弹簧一样硬，右边频率一样。"),
    coil: fig("弹簧是盘起来的扭杆", "取出一圈钢丝，再拉直。盘着和拉直，钢丝里面受的都是拧。"),
    hertz: fig("实验：从赫兹到钢丝", "两根前弹簧压着同样重的一角车身。右边那根可以换，看它沉多少、晃多快。"),
    lean: fig("弹簧下面和弹簧上面", "从车后面看：左，轮胎被压扁，车身多歪一份；右，重心跟着歪出去，多一个力矩。"),
    pair: fig("实验：放软前弹簧，再用杆补回来", "前后各有多大的侧倾刚度，串上轮胎以后剩多少，平衡落在哪里。"),
  },
  page: () => import("./page.tsx"),
});
export { cornerMass, extraOf, hertzOf, RATIO, rollAngle, rollStiffness, shareOf, simple, TYRE_RATE, tyreRoll, wheelRateOf } from "./model.ts";
export { coilRate, hertz, toWheel, withTyre } from "./rates.ts";
