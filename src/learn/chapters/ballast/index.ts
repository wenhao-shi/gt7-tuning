import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 零件·配重：同样的公斤数，放在哪里差很多 */
export default chapter({
  id: "ballast", section: "零件", short: "配重", title: "配重：加了一定亏，放在哪里可以挑",
  symbols, equations, numbers, checks: {}, trials, drawn, start,
  figures: {
    four: fig("一块钢板，改了四个数", "同一辆车，上面从侧面看，下面从上往下看。配重的 m_b、x_b、h_b 各从哪里量，重心往哪边挪，两根轴各多压多少。"),
    loss: fig("抓地扣在哪两份上", "从车后面看前轴：内侧轮被搬走几成；从 a 里扣掉自己太重和左右不匀两份，剩下的就是极限。"),
    cost: fig("加 100 kg，各亏多少", "三个弯里极限低几成，直道上加速的时间长几成。"),
    even: fig("放在多高，左右不匀的那一份不变", "配重离地的高度和右面那条线用同一把尺子。"),
    low: fig("实验：放低能找回多少", "从车后面看，100 kg 放在重心正下方或正上方的不同高度。"),
    back: fig("亏掉的，放低能要回几成", "从重心的高度放到离地 0.1 m，小模型和完整计算各要回来多少。"),
    slope: fig("压得更重的那根轴，为什么变差", "一根轴压得更重：一份扣得多了，一份扣得少了。前后两根轴合起来，就是平衡变了多少。"),
    move: fig("实验：推到前面，哪一头先滑", "同一块钢板在侧面和上面两张图里一起前后挪，看两根轴的极限各往哪边走。"),
    rest: fig("推到最前值多少平衡，一项一项加起来", "从小模型到完整计算，每一格是多算一组事以后，“推到最前”的作用变了多少。"),
    forces: fig("不跟着重量走的力", "一轻一重两根轴，压着同样大的下压力，或者推着同样重的车。分到每公斤上各是多少。"),
    bends: fig("三个弯，三份作用怎么合起来", "慢弯、中速弯、快弯：橡胶、推车、下压力三份，一份接一份，最后一条是合起来的。"),
    lumps: fig("横摆惯量从哪里来", "从上往下看：先把整车换成两团质量，再装上配重，两边都绕新的重心转。"),
    spin: fig("让车头转起来的那一对力", "从上往下看：前轴多出、后轴少出同样大的侧向力。入弯、弯中、出弯各是多少。"),
    ease: fig("这一份力有多大", "重心到前轴的距离，和方向打到底要走的路，按同一把尺子画；再看三个弯里平衡各挪多少。"),
    turn: fig("实验：一前一后，车头要多出多少力", "两块钢板往前后分开，每一块多出来的惯量跟着距离的平方走；下面是同一段弯里前轴要多出的侧向力。"),
    entry: fig("弯中和入弯，为什么反过来", "配重放在最前和最后，弯中、入弯的平衡各在哪里；再让刹车的比例跟着配重挪。"),
    plates: fig("一摞小钢板", "一块钢板多大多厚，100 kg 叠起来多高，和分界的高度比。换成钨再比一次。"),
    use: fig("配重往哪边挪", "车尾先滑往前放，车头推往后放；再比一比用配重和用防倾杆调到中性，各要付多少。"),
  },
  page: () => import("./page.tsx"),
});
/* 过渡过程那一章接着用的：横摆惯量怎么来、装了配重变多少、要轮胎多出多少力 */
export { ARM, evenHeight, laden, turnForce, yawOf, type Block } from "./model.ts";
export { backOf, effect, LUMP, YAW } from "./lab.ts";
