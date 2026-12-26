import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start, tidy } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 零件·动力：同一个车速只有功率说了算；低速被后轮拦住，高速被空气拦住 */
export default chapter({
  id: "power", section: "零件", short: "动力", title: "动力：功率推车，三样东西拦着它",
  symbols, equations, numbers, trials, drawn, start, tidy,
  figures: {
    cylinder: fig("空气换成扭矩，再换成功率", "一个气缸走完一个循环，曲轴转两圈。扭矩看一口吸多少空气，功率看一秒吸多少。"),
    curve: fig("扭矩和功率随转速怎么变", "左边的刻度是扭矩，右边的是功率。功率的最高点在扭矩最高点的后面。"),
    gears: fig("从曲轴到地面", "齿轮把扭矩放大几倍，转速就降到几分之一；后轮再把它变成地面的推力。"),
    pull: fig("实验：同一个车速，扭矩最大还是功率最大", "车速固定，只换挡。扭矩、齿轮放大和地面推力各变成几成。"),
    twogears: fig("一个挡里，和一个车速下", "两个挡的推力随车速怎么变，各自的最高点在哪里，同一个车速下谁更高。"),
    drag: fig("空气往后拖", "从侧面和前面看车：阻力往哪边，阻力面积有多大；车速加倍以后各是几倍。"),
    top: fig("实验：功率花到哪里去", "到达地面的功率是一条天花板，空气收走的随车速越来越多。"),
    six: fig("真的只有六个挡", "实验室里六个挡的车，每个车速真能送到地面多少功率。"),
    left: fig("剩下的，才拿来加速", "到达地面的功率分成两份：空气收走的，和拿来加速的。"),
    time: fig("加速要几秒", "车速每多一点要几秒，下面的面积就是时间；功率减到七成以后，哪一段慢得最多。"),
    rear: fig("加速时，后轴压得更重", "从侧面看：推力在地面，重心在上面，所以重量往后搬。后轮最多推多少。"),
    meet: fig("从哪里起，发动机才说了算", "发动机能推的和后轮能接的，在一个车速上相等。"),
    triangle: fig("拐着弯，还能推多少", "从上面看后轴：侧向力和推力共用一份抓地。"),
    edge: fig("实验：后轮接得住吗", "同一刻，发动机能推多少，两个后轮还能接住多少。"),
    map: fig("方向回正，就过了线", "每个横向加速度对应一个分界的车速，弯里出来的车怎么从一边走到另一边。"),
    ways: fig("减功率的两种办法", "进气管的剖面：把油门关小，或者在进气口盖一块有孔的板。"),
    bench: fig("实验：两种办法都减到七成", "两台发动机装在测功台上，转得一样快。功率曲线各变成什么形状。"),
    hole: fig("一个孔，最多过多少空气", "空气穿过小孔，气流越快过得越多，到声速为止。"),
    race: fig("跑起来差多少", "限制器的功率曲线有一长段是平的；同样减到七成，两种办法的加速和最高车速。"),
    fair: fig("每千瓦推得一样重，空气不一样", "减功率和加配重，加速度随车速怎么变。"),
    leg: fig("拿来算的这一段路", "一个弯加一条直道，从上面看；弯里两种办法各能开多快。"),
    trade: fig("实验：减功率还是加配重", "一个中速弯加一条直道，两种办法差多少时间，在哪里一样。"),
    even: fig("分界在哪里，1% 功率值几公斤", "三种弯后面一样亏的直道有多长；直道越长，功率越值钱。"),
    zones: fig("一根车速轴，三段", "从零到最高车速，先后是后轮、发动机和空气说了算。"),
  },
  page: () => import("./page.tsx"),
});
/* 变速箱那一章接着用的：每个转速有多少功率，好用的一段有多宽，同一车速的上限，后轮从哪里开始接得住 */
export { band, FULL, OMEGA, PEAK_TORQUE, peakRpm, powerAt, REDLINE, torqueAt, type Tune } from "./engine.ts";
/* 收尾那一章用的：分界车速，一段路上两种办法各亏多少，1% 功率值多少公斤 */
export { costOf, EFF, edgeAt, evenLength, gain, hookAt, K, kgPerPercent, legTime, POWER, pushAt, topOf, WHEEL, type Leg, type Racer } from "./model.ts";
