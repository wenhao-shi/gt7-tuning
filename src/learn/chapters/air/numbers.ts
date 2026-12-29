import { AIR_DENSITY, assess } from "../../../engine/index.ts";
import { GT3 } from "../../../library/index.ts";
import { num, once, pct, pts, share } from "../../kit/format.ts";
import { limits } from "../../model/car.ts";
import { at, carOf, engine, ladder } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { G, RADIUS, REF, TYRE } from "../../model/reference.ts";
import { axleGrip } from "../../model/tyre.ts";
import arb from "../arb/index.ts";
import { bestGap, nearness } from "./floor.ts";
import { around, foilLines, OVER, UNDER } from "./flow.ts";
import { ceiling, FAST, full, pressed, relative, SLOW, simple, STOCK, top, WEIGHT, type Wings } from "./model.ts";

const { dragCost, best, fade } = GT3.wing.value, all = REF.mass * G, Z = pressed(STOCK, 200), A = (Z.f + Z.r) / (0.5 * AIR_DENSITY * (200 / 3.6) ** 2), Ar = Z.r / (0.5 * AIR_DENSITY * (200 / 3.6) ** 2);
const step = once(() => ladder(at())), air = () => { const { steps } = step(), i = steps.findIndex((s) => s.id === "air"); return { by: steps[i]!.by, before: steps[i - 1]!.limit, after: steps[i]!.limit }; };
const EVEN: Wings = { f: Math.round(relative(STOCK) * 100), r: 100 }, OFF: Wings = { f: 100, r: 80 }, MORE: Wings = { f: 100, r: 140 }, BOTH: Wings = { f: 140, r: 140 }, NOSE: Wings = { f: 140, r: 100 };
const B = (w: Wings, R?: number, off?: ("down" | "drag")[]) => pct(full(w, R, off).balance), lim = (w: Wings, R?: number, off?: ("down" | "drag")[]) => num(full(w, R, off).limit, 2), fastest = (w: Wings) => num(top(w), 0, "km/h");
/** 尾翼下面、上面紧挨着的那条流线，空气最快、最慢是远处的几倍 */
const beside = (k: number, pick: (...x: number[]) => number) => { const v = around(100); return pick(...foilLines(100)[k]!.at.map(([z, y]) => Math.hypot(...v(z, y)))); };
/** 只有下压力、没有阻力时，下压力让平衡动多少 */
const lift = (w: Wings, R: number) => full(w, R, ["drag"]).balance - full(w, R, ["down", "drag"]).balance;
/** 空气都在，只把差速器拆掉：左右后轮各转各的 */
const open = (R: number) => { const c = carOf(at({}, REF, R)); return assess({ ...c, drive: { ...c.drive, diff: { preload: 0, power: 0, coast: 0 } } }, 1, R).balance; };
const flat = (Zf: number, Zr: number) => axleGrip(TYRE, WEIGHT.f + Zf, 0) + axleGrip(TYRE, WEIGHT.r + Zr, 0);

/** 不靠空气，真的加这么多质量，小模型的极限是几个 g */
const heavier = () => { const ends = limits(grow([arb.model], at({}, { ...REF, mass: REF.mass * (1 + (Z.f + Z.r) / all) }))); return Math.min(ends.f, ends.r); };

export const numbers = {
  mass: () => num(simple(STOCK, RADIUS, false).limit, 2), more: () => num(heavier(), 2),
  mach250: () => "250 km/h", mach: () => share(0.5 * (250 / 3.6 / 340) ** 2), under: () => share(beside(UNDER, Math.max) - 1), over: () => share(1 - beside(OVER, Math.min)),
  gap: () => num(bestGap() * 1000, 0, "mm"), gapLow: () => num(bestGap({ exit: 0.08, long: 1, rub: 0.003 }) * 100, 0), gapHigh: () => num(bestGap({ exit: 0.15, long: 3, rub: 0.006 }) * 100, 0, "cm"),
  bestF: () => num(best.f * 1000, 0, "mm"), bestR: () => num(best.r * 1000, 0, "mm"), halfF: () => num(1000 / Math.sqrt(fade.f), 0, "mm"), stand: () => share(nearness(0.06, 0.09)),
  A: () => num(A, 1, "m²"), Ad: () => num(GT3.wing.value.dragArea, 2, "m²"), Zf: () => num(Z.f, 0, "N"), Zr: () => num(Z.r, 0, "N"), part: () => share((Z.f + Z.r) / all), grip: () => share(flat(Z.f, Z.r) / flat(0, 0) - 1), ceiling: () => num(ceiling(), 0, "km/h"), top: () => fastest(STOCK),
  ratio: () => num(relative(STOCK), 2),
  endless: () => num((2 * all) / (AIR_DENSITY * A * G * TYRE.mu0), 0, "m"), limSlow: () => lim(STOCK, SLOW), limMid: () => lim(STOCK), limFast: () => lim(STOCK, FAST), bareSlow: () => lim(STOCK, SLOW, ["down"]), bareMid: () => lim(STOCK, RADIUS, ["down"]), bareFast: () => lim(STOCK, FAST, ["down"]),
  frontPart: () => share(Z.f / (Z.f + Z.r)), frontWeight: () => share(REF.frontWeight), even: () => `${EVEN.f}%`, smallBy: () => pts(simple(STOCK).balance - simple(STOCK, RADIUS, false).balance), realBy: () => pts(engine(at(), ["air"]).balance - engine(at(), []).balance), ladderBy: () => pts(air().by), 
  evenFast: () => pts(lift(EVEN, FAST)), stockFast: () => pts(lift(STOCK, FAST)),
  spread: () => num(Ar / (2 * dragCost.r), 1, "m²"), dragR: () => `${dragCost.r}`, dragN: () => num(0.5 * AIR_DENSITY * carOf(at()).aero.areas(0.06, 0.09).drag * full(STOCK, FAST).limit * G * FAST, 0, "N"),
  downMid: () => pts(lift(STOCK, RADIUS)), dragMid: () => pts(full(STOCK).balance - full(STOCK, RADIUS, ["drag"]).balance), dragFast: () => pts(full(STOCK, FAST).balance - full(STOCK, FAST, ["drag"]).balance),
  BSlow: () => B(STOCK, SLOW), BFast: () => B(STOCK, FAST), evenB: () => B(EVEN, FAST), evenLim: () => lim(EVEN, FAST), evenTop: () => fastest(EVEN), noneSlow: () => B(STOCK, SLOW, ["down", "drag"]), noneFast: () => B(STOCK, FAST, ["down", "drag"]), openApart: () => { const b = [SLOW, RADIUS, FAST].map(open); return `${((Math.max(...b) - Math.min(...b)) * 100).toFixed(1)} 个点`; },
  noseLim: () => lim(NOSE, FAST), noseB: () => B(NOSE, FAST), noseTop: () => fastest(NOSE), offB: () => B(OFF, FAST), offLim: () => lim(OFF, FAST), offTop: () => fastest(OFF), bothB: () => B(BOTH, FAST), rearLim: () => lim(MORE, FAST), rearTop: () => fastest(MORE), rearB: () => B(MORE, FAST),
  bothLim: () => lim(BOTH, FAST), bothTop: () => fastest(BOTH),
};
