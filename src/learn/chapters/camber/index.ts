import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { term } from "./model.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 零件·外倾角：车轮此刻朝哪边倒，倒着的轮胎为什么能多出力，一个设定怎么照顾里外两个轮子 */
export default chapter({
  id: "camber", section: "零件", short: "外倾角", title: "外倾角：好好的轮子，为什么要装歪",
  symbols, equations, numbers, checks: {}, trials, drawn, start, model: term,
  figures: {
    three: fig("让车轮倒的三件事", "右前轮，从车后面看。灰线竖直，白线跟着车轮，两条线的夹角就是车轮倒了多少。"),
    angles: fig("三个角，各从哪条线量起", "从车后面看前轴，内侧轮和外侧轮：停着时、相对车身、相对路面，各倒多少。"),
    back: fig("侧倾里有多少被扳回来", "车身歪的角度分成两份：轮胎压扁的，和悬挂动的。悬挂动的那一份让外侧轮抬起，绕 O 往回转。"),
    lean: fig("实验：车身一歪，外侧轮就站起来", "从车后面看前轴，下面是两个前轮的倾斜随横向加速度怎么变。"),
    arc: fig("倒着滚，胎面走的是弧", "斜着的圆踩在地上，毛根走弧线，毛尖走直线。每一处，刷毛出的力和压力是同一个形状。"),
    across: fig("压力往哪一边偏", "从车后面看外侧轮。侧向力让外边压得重，朝弯内倒让里边压得重，两样可以抵消。"),
    hill: fig("倒了以后，还能出多少力", "横轴是倾斜，纵轴是立直时的几倍。侧向力在倒一点的地方最大，往前往后的力在立直时最大。"),
    both: fig("两个轮子，要的正好相反", "先看极限时里外两个前轮离最好的倾斜各差多少；再看外倾变大时，各亏多少牛。"),
    axle: fig("实验：整根前轴装多少最好", "最大的一张是整根前轴在弯里最多能抓多少。下面两张是原因和代价：里外两个轮子各在哪里，直着刹车少多少。"),
    car: fig("前轴和后轴，得到的不一样", "从车后面看前后两根轴：四个轮子立直时各能出多少，倒了以后各多出、少出多少。"),
    other: fig("实验：假如轮胎喜欢别的角度", "改掉两个假设的数，看最好的外倾跟到哪里，还装原来的外倾会少抓多少。"),
    laws: fig("假设错了，哪些话还站得住", "六种假设的轮胎，用完整计算各找一遍最好的外倾，再看不装和装原始设定各少多少。"),
    design: fig("让摆臂自己扳，扳多少合适", "瞬心离得越近，侧倾带走的越少，车轮跳动时却倒得越多。"),
    laps: fig("只动一头，车会怎样", "中速弯的三个阶段，平衡比原始设定往哪边挪、挪多少。最后是往哪边改最好外倾的三件事。"),
  },
  page: () => import("./page.tsx"),
});
export { bestSet, leans, lost, times, timesLong, type Lean } from "./lean.ts";
export { axleMost, bestOf, leanAt, rollOf, simple, termWith } from "./model.ts";
