import { DEFAULT_SETUP } from "../../../library/index.ts";
import { degree, num, once, pct, pts, share } from "../../kit/format.ts";
import { at, carOf } from "../../model/gap.ts";
import { RADIUS, REF, WHEELBASE } from "../../model/reference.ts";
import { STIFFER } from "./axle.ts";
import { RUB, SLOPE } from "./inside.ts";
import { edge, halves, holdOf, OPEN, state, WELDED } from "./model.ts";
import { MOMENT } from "./start.ts";
import { cells, effect, lab, outward, small, turnsOver } from "./sweep.ts";
import { PART, rolls } from "./turn.ts";

export const N = MOMENT, STOCK = holdOf(at());
/** 加速灵敏度每一级，β 多多少 */
export const PER_STEP = carOf(at()).drive.diff.power / DEFAULT_SETUP["diff.accel"];
export const weld = once(() => { const w = state({ n: N, R: RADIUS }, WELDED); return { ...w, ...halves(w) }; });
/** 初始扭矩不动，加速灵敏度几级时正好锁住 */
export const need = once(() => { const { drive: { diff, wheelRadius } } = carOf(at()); return (weld().Pd - diff.preload / wheelRadius) / (weld().P * PER_STEP); });
const T2L = REF.track / (2 * WHEELBASE), steady = once(() => outward({ R: RADIUS })), hard = once(() => outward({ R: RADIUS, a: 0.5 }));
const edges = (axle: "f" | "r", a: number) => [OPEN, STOCK].map((h) => edge(axle, { R: RADIUS, a }, h)) as [number, number];
const low = { "diff.accel": 5 };
const table = <K extends string>(name: K, of: () => number[]) => Object.fromEntries(["20", "55", "130"].map((r, i) => [name + r, () => pct(of()[i]!)])) as Record<`${K}${"20" | "55" | "130"}`, () => string>;

export const numbers = {
  rollsIn: () => num(rolls(-1), 1, "圈"), rollsOut: () => num(rolls(1), 1, "圈"), goIn: () => num(1 - PART, 2, "m"), goOut: () => num(1 + PART, 2, "m"),
  slip20: () => share(REF.track / 20, 1), slip55: () => share(REF.track / RADIUS, 1), slip130: () => share(REF.track / 130, 1), stiffer: () => num(STIFFER, 1),
  path: () => num(weld().path, 0, "N"), weight: () => num(-weld().weight, 0, "N"), need: () => num(weld().Pd, 0, "N"),
  lever: () => num(T2L, 2), saved: () => num(steady().saved, 0, "N"), owed: () => num(steady().owed, 0, "N"), savedHard: () => num(hard().saved, 0, "N"), owedHard: () => num(hard().owed, 0, "N"),
  rub: () => num(RUB, 1), coastSlope: () => `${degree(Math.atan(SLOPE.coast)).toFixed(0)}°`, perStep: () => num(PER_STEP, 4), beta: () => num(carOf(at()).drive.diff.power, 2),
  held: () => num(STOCK(0), 0, "N"), steps: () => num(Math.ceil(need()), 0, "级"), over: () => num(turnsOver(), 0, "m"), small55: () => pct(small(RADIUS)), by20: () => pts(effect(20)), by130: () => pts(effect(130)),
  ...table("entryOpen", () => lab().entry.open), ...table("entryNow", () => lab().entry.now), ...table("midOpen", () => lab().mid.open), ...table("midNow", () => lab().mid.now), ...table("exitOpen", () => lab().exit.open), ...table("exitNow", () => lab().exit.now),
  f0: () => num(edges("f", 0)[0], 2), f0s: () => num(edges("f", 0)[1], 2), r0: () => num(edges("r", 0)[0], 2), r0s: () => num(edges("r", 0)[1], 2),
  f5: () => num(edges("f", 0.5)[0], 2), f5s: () => num(edges("f", 0.5)[1], 2), r5: () => num(edges("r", 0.5)[0], 2), r5s: () => num(edges("r", 0.5)[1], 2),
  brakeLow: () => pct(cells("entry", { "diff.brake": 5 })[0]!), brakeLow130: () => pct(cells("entry", { "diff.brake": 5 })[2]!), brakeNow: () => pct(cells("entry")[0]!), brakeHigh: () => pct(cells("entry", { "diff.brake": 60 })[0]!),
  accelLow: () => pct(cells("exit", low)[1]!), accelMidLow: () => pct(cells("mid", low)[0]!),
  initLow: () => pct(cells("entry", { "diff.initial": 5 })[0]!), initHigh: () => pct(cells("entry", { "diff.initial": 60 })[0]!),
};
