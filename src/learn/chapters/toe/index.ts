import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 零件·束角：左右两个轮子不平行。左右抵消以后还剩什么：力臂歪了一点，锁住的差速器把推力换了一边；再看车被推歪以后 */
export default chapter({
  id: "toe", section: "零件", short: "束角", title: "束角：差零点几度，凭什么有感觉",
  symbols, equations, numbers, trials, drawn, start, model: term,
  figures: {
    rod: fig("束角在哪里调", "从上面看后悬挂。红色的拉杆变长变短，车轮就转过一点。"),
    ruler: fig("拉杆的长度和车轮的角度", "从上面看右后轮：束角 ε、拉杆缩短的 x_t、拉杆离转动轴线的 r_t 各是怎么量的；再看地面的力怎么把拉杆拉长。"),
    fight: fig("左右两个轮子互相顶着", "从上面看后轴。直着开时两个力抵消；弯里外侧轮压得重，多出的比内侧轮少出的多。"),
    curve: fig("两条曲线上，一个往前走，一个往后退", "外侧和内侧后轮的侧向力曲线。束角让外侧轮多斜、内侧轮少斜，旁边是各多出多少。"),
    peak: fig("一个越来越大，一个越来越小", "载荷转移随横向加速度变大，曲线剩下的坡度变小，乘起来在后轴极限的六成处最大。"),
    pair: fig("实验：束角在什么时候帮忙", "横向加速度从零到车的极限，两个后轮合起来多出多少。直着开时接近零，中间最多，前轴用满时还剩一截。"),
    lever: fig("力歪了，等于力臂变了", "从上面看整辆车，四个轮子都内束。左右两个力的延长线，交在车轴后面一点。"),
    lock: fig("锁住的差速器，推力换了一边", "从上面看两个后轮：内束让外侧轮推得少、内侧轮推得多。再看三个弯里，内侧比外侧多推多少。"),
    limit: fig("同一个弯里，束角推到两头", "慢弯、中速弯、快弯弯中的平衡，后束角从外束 0.5° 到内束 0.5°；再看弯中的极限各高多少、低多少。"),
    knock: fig("车头被推歪了 1°", "从上面看：前轴的侧向力把车头往外推，后轴的把它转回来，两个力矩几乎一样大。再过一会儿，车头和车走的方向，都不在原来的方向上了。"),
    back: fig("实验：被推歪以后，车最后朝哪边", "一幅从上面看，载荷搬完时车头先往哪边转。另一幅是后来：车头和车走的方向慢慢对齐，停在离原来的方向多远的地方。"),
    terms: fig("后轴多出的力，一份一份加起来", "后轮内束 0.2° 和 0.5°，三件事各值多少牛。"),
    steer: fig("前轮刚打过去的那一下", "前轴出多少侧向力，随前束角怎么变；载荷还没搬和搬完，是两条不同的线。"),
    price: fig("直着开时付出的", "从上面看两个内束的后轮。侧向力左右抵消，朝后的一小份加在一起；轮胎一边滚一边横着蹭。"),
    stop: fig("束角加到哪里停", "被推歪以后车最后偏出去多少，直道上多拖多少，随束角怎么变。"),
  },
  page: () => import("./page.tsx"),
});
export { arm } from "./model.ts";
export { bite, each, gain, most, moved } from "./pair.ts";
export { back, turnIn } from "./back.ts";
