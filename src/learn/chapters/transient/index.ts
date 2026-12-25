import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 原理·瞬态：从直行到稳稳过弯，中间怎么走；停在那里以后，碰一下还回不回得来 */
export default chapter({
  id: "transient", section: "原理", short: "瞬态", title: "瞬态：能停在那里，不等于停得稳",
  symbols, equations, numbers, checks, start,
  figures: {
    rod: fig("一根杆，两团质量", "从上面看。两头各有自己走的方向，轮子朝着的方向和它差一个侧偏角。"),
    turnin: fig("实验：方向一下打过去", "车头转动和后轴的侧向力，各到了最后的几成。拖动车速看快慢。"),
    edge: fig("实验：到几个 g，车不再自己回来", "左边是前后轴各要斜多少，右边是车速和临界车速。"),
    poke: fig("实验：同样的 g，换一个快弯", "把车头碰歪一度，看车尾多斜的那一点是消失还是变大。"),
    late: fig("减振器调到两头，车头感觉得到吗", "左边是载荷怎么分，右边是车头转多快，同样一下方向。"),
  },
  page: () => import("./page.tsx"),
});
/* 收尾那一章接着用的：几个 g 开始不再自己回来（小模型和整车）、临界车速、车头反应要多久 */
export { comeback, critical, grips, lag, matrix, need, roots, smallEdge, speedAt, type Pair } from "./model.ts";
export { edgeOf, edgeWith, growth, type Edge } from "./lab.ts";
export { drive, ninety, reachIn, type Moment, type Way } from "./drive.ts";
