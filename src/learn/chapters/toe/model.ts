import { DEG, type Axle } from "../../../engine/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import type { Term } from "../../chapter.ts";
import type { Terms } from "../../model/car.ts";
import type { At } from "../../model/gap.ts";
import { REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { pushNeeded, total } from "../tyre/index.ts";
import { each } from "./pair.ts";

/** [toe/arm] 两个轮子的力都跟着歪，等于力臂变了多少 m */
export const arm = (toe: number, track = REF.track) => (track / 2) * Math.sin(toe);

/** 这套设定的束角 rad，内束为正 */
export const toeOf = ({ setup }: At, axle: Axle) => (setup[`toe.${axle}`] ?? DEFAULT_SETUP[`toe.${axle}`]) * DEG;

/**
 * 有了束角，压得重的轮子和压得轻的轮子斜得不一样，轮胎多拖住车多少 N。
 * 按整根轴快用满时算：后轴的极限就是这时候，前轴也差不多同时用满
 */
const extraDrag = (m: { out: number; in: number }, toe: number) => {
  const drag = (toe: number) => { const f = each(m, TYRE.full, toe); return f.out * Math.sin(TYRE.full + toe) + f.in * Math.sin(TYRE.full - toe); };
  return drag(toe) - drag(0);
};

/** 横向 n 个 g 时，每个轮子还能出多少侧向力 */
function wheelsOf(m: Terms, n: number) {
  const all = m.moved(n), W = { f: m.weight("f", n), r: m.weight("r", n) }, Df = Math.min(Math.max(m.share(n) * all, all - W.r / 2), W.f / 2), D = { f: Df, r: all - Df };
  return (axle: Axle) => ({ out: m.grip(axle, "out", W[axle] / 2 + D[axle], n), in: m.grip(axle, "in", W[axle] / 2 - D[axle], n) });
}

/** 这一章讲细了哪两项：力臂变了，两根轴要出的力就变了；左右斜得不一样，后轮要推的也变一点 */
export const term: Term = {
  covers: ["toe"], needs: ["push"], within: 0.002,
  replace: (before, at) => {
    const l = { f: WHEELBASE * (1 - at.car.frontWeight), r: WHEELBASE * at.car.frontWeight }, toe = { f: toeOf(at, "f"), r: toeOf(at, "r") };
    const Lf = l.f - arm(toe.f, at.car.track), Lr = l.r + arm(toe.r, at.car.track);
    const demand: Terms["demand"] = (axle, n) => {
      const f = before.demand("f", n), r = before.demand("r", n), all = f + r, rest = f * l.f - r * l.r;
      return axle === "f" ? (all * Lr + rest) / (Lf + Lr) : (all * Lf - rest) / (Lf + Lr);
    };
    const need = pushNeeded(before, at), known = new Map<number, number>();
    /** 后轮每个的推力平方，比原来多了多少 */
    const more = (n: number) => {
      let x = known.get(n);
      if (x === undefined) {
        const P = total(need(n)), of = wheelsOf(before, n), extra = extraDrag(of("f"), toe.f) + extraDrag(of("r"), toe.r);
        known.set(n, (x = ((P + extra) ** 2 - P ** 2) / 4));
      }
      return x;
    };
    // 整根轴用满时，斜得少的那个轮子还差一点点
    const last = (axle: Axle, side: "in" | "out") => (side === (toe[axle] > 0 ? "in" : "out") ? slipShort(toe[axle]) : 1);
    return { demand, grip: (axle, side, N, n) => { const g = before.grip(axle, side, N, n); return last(axle, side) * (axle === "r" ? Math.sqrt(Math.max(g ** 2 - more(n), 0)) : g); } };
  },
};
/** 斜得比用满少 toe 的轮子，用掉了几成 */
const slipShort = (toe: number) => 1 - (Math.abs(toe) / TYRE.full) ** 3;
