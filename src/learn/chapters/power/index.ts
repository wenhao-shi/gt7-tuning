import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 零件·动力：同一个车速只有功率说了算；低速被后轮拦住，高速被空气拦住 */
export default chapter({
  id: "power", section: "零件", short: "动力", title: "动力：推着车走的是功率，拦住它的有三样",
  symbols, equations, numbers, checks, start,
  figures: {
    pull: fig("实验：同一个车速，扭矩最大还是功率最大", "扭矩随转速怎么变。车速固定，只改变速箱，让发动机转到不同的转速。"),
    top: fig("实验：功率花到哪里去", "到达地面的功率是一条天花板，空气收走的随车速越来越多。"),
    edge: fig("实验：后轮接得住吗", "同一刻，发动机能推多少，两个后轮还能接住多少。"),
    bench: fig("两种办法都减到七成", "两台发动机装在测功台上。箭头是扭矩，立着的圆板是放大的限制器。"),
    trade: fig("实验：减功率还是加配重", "一个中速弯加一条直道，两种办法各多花多少时间。"),
  },
  page: () => import("./page.tsx"),
});
/* 变速箱那一章接着用的：每个转速有多少功率，好用的一段有多宽，同一车速的上限，后轮从哪里开始接得住 */
export { band, FULL, OMEGA, PEAK_TORQUE, peakRpm, powerAt, REDLINE, torqueAt, type Tune } from "./engine.ts";
/* 收尾那一章用的：分界车速，一段路上两种办法各亏多少，1% 功率值多少公斤 */
export { costOf, EFF, edgeAt, evenLength, gain, hookAt, K, kgPerPercent, legTime, POWER, pushAt, topOf, WHEEL, type Leg, type Racer } from "./model.ts";
