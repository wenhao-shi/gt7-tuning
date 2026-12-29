import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 原理·瞬态：从直行到稳稳过弯，中间怎么走；停在那里以后，碰一下还回不回得来 */
export default chapter({
  id: "transient", section: "原理", short: "瞬态", title: "瞬态：能停在那里，不等于停得稳",
  symbols, equations, numbers, trials, drawn, start,
  figures: {
    rod: fig("一根杆，两团质量", "从上面看。两头各有自己走的方向，轮子朝着的方向和它差一个侧偏角。"),
    gain: fig("斜多少，出多少力", "侧偏角还小的时候，力和它成正比。斜率就是 c。"),
    relay: fig("方向一下打过去", "车头怎么追上方向；前轮、车头、后轮谁先谁后。"),
    turnin: fig("实验：方向一下打过去", "走了多远车头才转到位，车头转动和后轴的侧向力各到了几成。"),
    pace: fig("什么时候才觉得它慢", "慢慢打方向，和零点几秒从左打到右。"),
    nudge: fig("同样的 g，两个弯，各碰歪 1°", "同一辆车从上面看。碰歪的那一点，一个在消失，一个在变大。"),
    soft: fig("一根轴还有多硬", "倒着读轮胎曲线，再看切线有多陡。"),
    joint: fig("一头多斜，两头都变", "只斜前轴，只斜后轴，车头和车尾的横向加速度各变多少。"),
    tug: fig("车头转进去，路线弯回来", "同样的一点偏差，两种车速，每秒各转多少。"),
    modes: fig("两个特征值，两条曲线", "负的在消失，正的越长越快。"),
    bracket: fig("方括号里的两段长度", "一段随车速缩短，一段不动。一样长的那个车速，就是临界车速。"),
    wheel: fig("想多拐一点，反而要往回收", "车速不变，方向要打多少随横向加速度怎么变。"),
    fade: fig("先用满的那一头，先软到零", "后轴先用满和前轴先用满的两辆车，各还有多硬。"),
    edge: fig("实验：到几个 g，车不再自己回来", "上面是车速和临界车速，下面是前后轴各还有多硬。"),
    poke: fig("实验：同样的 g，换一个快弯", "把车头碰歪一度，看车尾多斜的那一点是消失还是变大。"),
    three: fig("整车在三个弯里", "默认设定。上面是能开到几个 g，下面是碰歪的一点消掉一半要多久。"),
    swap: fig("前弹簧放软", "每个弯两条，蓝的是默认，红的是放软以后。空心的一段不会自己回来。"),
    longer: fig("整车的后轴，软得晚、掉得快", "后轴有多硬是前轴的几倍，小模型和整车各一条。"),
    delay: fig("人动手之前，偏差长了多少", "偏差翻一倍要多久，和人的延迟放在一起。"),
    cloud: fig("42 对弹簧", "横着是弯中的平衡，竖着是极限前面不会自己回来的那一段有多长。"),
    lean: fig("车身歪过去的头半秒", "从车后面看。前轴顶住侧倾的力矩，先是减振器给的，后来是弹簧和防倾杆给的。"),
    late: fig("减振器调到两头，车头感觉得到吗", "同样一下方向：载荷怎么分，车头转多快，一秒以后走了多远。"),
    toe: fig("内束和外束，前轴各要斜多少", "从上面看前轴，左转。再看拐同一个弯要斜多少、多久到位。"),
    knobs: fig("每样东西挪哪一个", "五样各从一头推到另一头，左边是车头到位的时间，右边是从几个 g 起不会自己回来。"),
  },
  page: () => import("./page.tsx"),
});
/* 收尾那一章接着用的：几个 g 开始不再自己回来（小模型和整车）、临界车速、车头反应要多久 */
export { comeback, critical, grips, lag, matrix, need, roots, smallEdge, speedAt, type Pair } from "./model.ts";
export { edgeOf, edgeWith, growth, type Edge } from "./lab.ts";
export { drive, ninety, reachIn, type Moment, type Way } from "./drive.ts";
