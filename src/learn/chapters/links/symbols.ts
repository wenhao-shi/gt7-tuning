import { sym } from "../../chapter.ts";
import { GT3 } from "../../../library/index.ts";
import spring from "../spring/index.ts";
import { armsAt, centreAt, HUB, partOf, STOCK } from "./model.ts";

const O = centreAt(), mm = (x: number) => `${(x * 1000).toFixed(0)} × 10⁻³（假设）`, part = (a: "f" | "r") => partOf(a).Q.toFixed(3);
/** 前面几章的字母接着用 */
export const symbols = {
  ...spring.symbols,
  /* 瞬心 */
  O: sym("O", "瞬心：两根摆臂的延长线的交点，车轮此刻正绕着它转"),
  xO: sym("x_O", "瞬心离接地点多远，往车内量", "m", (1 / O.tilt).toFixed(2)), yO: sym("y_O", "瞬心离地多高", "m", (O.push / O.tilt).toFixed(2)),
  yp: sym("y_p", "上摆臂的车身端离地多高，前后两个销轴一样高", "m", armsAt().upper.pivot.up.toFixed(2)),
  eta: sym("\\eta", "车轮相对车身每抬 1 米，接地点往外挪多少米", "没有单位", O.push.toFixed(3)),
  /* 两个车轮。外、内按弯来分 */
  Nout: sym("N_{\\text{外}}", "外侧轮压地面的力", "N"), Nin: sym("N_{\\text{内}}", "内侧轮压地面的力", "N"),
  Fout: sym("F_{\\text{外}}", "外侧轮的侧向力，指向弯心", "N"), Fin: sym("F_{\\text{内}}", "内侧轮的侧向力，指向弯心", "N"),
  Sout: sym("S_{\\text{外}}", "弹簧和防倾杆在外侧车轮处一共出多少力", "N"), Sin: sym("S_{\\text{内}}", "弹簧和防倾杆在内侧车轮处一共出多少力", "N"),
  /* 侧倾中心 */
  hc: sym("h_c", "侧倾中心离地多高", "m"), hcf: sym("h_{c,f}", "前轴的侧倾中心离地多高", "m", mm(STOCK.f)), hcr: sym("h_{c,r}", "后轴的侧倾中心离地多高", "m", mm(STOCK.r)),
  hb: sym("\\bar h_c", "两个侧倾中心的高度，按各自压着的重量平均", "m"),
  mw: sym("m_u", "车轮那一头自己的质量，连同轮毂和刹车，一个车轮的", "kg", `${GT3.body.value.unsprung}（假设）`), hu: sym("h_u", "车轮那一头的重心离地多高", "m", `${HUB}（假设）`), Mu: sym("M_u", "一根轴的两个车轮自己往外甩，每 1 g 另外搬过去的力矩", "N·m"),
  Q: sym("Q", "一根轴上，不经过弹簧和杆的力矩占全部的几成：摆臂传走的，加上车轮自己的。已经扣掉轮胎压扁后弹簧拿回去的", "没有单位"), Qf: sym("Q_f", "前轴的 Q", "没有单位", part("f")), Qr: sym("Q_r", "后轴的 Q", "没有单位", part("r")),
  lamp: sym("\\lambda'", "只按刚度分，前轴分走几成。刚度里已经串上轮胎", "没有单位"),
  U: sym("U", "一根轴的摆臂把车身往上抬的力", "N"),
};
