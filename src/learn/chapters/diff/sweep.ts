import { causes, drive, sampleAt } from "../../../engine/index.ts";
import { solve } from "../../../assembly/index.ts";
import { CORNERS, DEFAULT_SETUP, type Setup } from "../../../library/index.ts";
import { once } from "../../kit/format.ts";
import { balance, limits } from "../../model/car.ts";
import { at, carOf, engine } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { REF, WHEELBASE } from "../../model/reference.ts";
import arb from "../arb/index.ts";
import tyre, { sideLeft } from "../tyre/index.ts";
import { edge, OPEN, state, term, type Case } from "./model.ts";

/* 整车上的结果：小模型、完整的引擎、实验室的三个弯 */
const PHASES = ["entry", "mid", "exit"] as const;
type Phase = (typeof PHASES)[number];
/** 平衡表：弯（慢、中、快）→ 这个阶段的平衡 */
export const cells = (phase: Phase, setup: Partial<Setup> = {}) => tableOf(setup).map((r) => r.cells[phase].balance);
/** 同一套设定，正文、图和那几句话都要问，只算一次 */
const tables = new Map<string, ReturnType<typeof solve>["table"]>();
function tableOf(setup: Partial<Setup>) { const key = JSON.stringify(setup); let t = tables.get(key); if (!t) tables.set(key, (t = solve({ ...DEFAULT_SETUP, ...setup }).table)); return t; }
/** 原始设定，和把离合片拿掉以后 */
export const lab = once(() => { const car = carOf(at()); return Object.fromEntries(PHASES.map((p) => { const now = cells(p); return [p, { now, open: now.map((b, i) => b - causes(car, CORNERS[i]!, p).diff) }]; })) as Record<Phase, { now: number[]; open: number[] }>; });
/** 出弯那一刻，前轴和后轴各要到多快才用满：车速的平方 */
export function room(setup: Partial<Setup>, corner: number) {
  const { margin, speed } = sampleAt(drive(carOf(at(setup)), CORNERS[corner]!), solve({ ...DEFAULT_SETUP, ...setup }).table[corner]!.cells.exit.at);
  return { f: speed ** 2 * margin.f.factor, r: speed ** 2 * margin.r.factor };
}

const smallAt = (R: number, on = [arb.model, ...tyre.model, term]) => balance(limits(grow(on, at({}, REF, R))));
export const small = (R: number) => smallAt(R);
/** 推着车的小模型再加上差速器，平衡动了多少；引擎也算一次 */
export const effect = (R: number) => smallAt(R) - smallAt(R, [arb.model, ...tyre.model]);
export const engineEffect = (R: number) => engine(at({}, REF, R), ["push", "slant", "diff"]).balance - engine(at({}, REF, R), ["push", "slant"]).balance;
/** 哪个半径上正好不动 */
export const turnsOver = once(() => { let lo = 40, hi = 130; for (let i = 0; i < 16; i++) { const R = (lo + hi) / 2; if (effect(R) > 0) lo = R; else hi = R; } return lo; });

/** 开放式的后轴正好用满时，假如改成按各自的抓地去分推力：两个轮子能省下多少侧向力，后轴又要为车头多出多少 */
export function outward({ R, a = 0 }: Omit<Case, "n">) {
  const n = edge("r", { R, a }, OPEN), { P, most: { in: i, out: o } } = state({ n, R, a }, OPEN, undefined, "r"), F = i + o;
  return { P, saved: Math.sqrt(F ** 2 - P ** 2) - sideLeft(i, P / 2) - sideLeft(o, P / 2), owed: ((P * (o - i)) / F) * (REF.track / (2 * WHEELBASE)) };
}
