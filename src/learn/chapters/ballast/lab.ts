import { assess, balanceTable, causes, straight, type CarModel } from "../../../engine/index.ts";
import { buildCar, PARTS } from "../../../assembly/index.ts";
import { CORNERS, DEFAULT_SETUP, GT3 } from "../../../library/index.ts";
import { once } from "../../kit/format.ts";
import { balance, limits, plain, type SimpleCar } from "../../model/car.ts";
import { at, engine, type CauseId } from "../../model/gap.ts";
import { REF, WHEELBASE } from "../../model/reference.ts";
import { EVERY, shareOf, STOCK, withBars } from "../arb/index.ts";
import { ARM, evenHeight, laden, loss } from "./model.ts";

/* 把配重放进小模型和完整计算里，两边比。全部用到才算，算过就记住 */

/** 正文里一直用的那 100 kg，和它放的高度 */
export const KG = 100, HEIGHT = evenHeight(REF, KG);
/** 前轴分走几成：弹簧和防倾杆没有动，所以一直是上一章的 λ */
export const LAM = shareOf(STOCK);
export const YAW = GT3.body.value.yawInertia;
/** 横摆惯量是“两团质量”那个估计的几倍 */
export const LUMP = YAW / (REF.mass * ARM.f * ARM.r);

/** GT7 的位置 −50…50，换成在原来的重心后面多远 m */
export const backOf = (position: number) => PARTS.ballast.model("f", { mass: 1, position }).at + WHEELBASE / 2 - ARM.f;
export const put = (position: number, kg = KG, height = HEIGHT) => laden(REF, { kg, back: backOf(position), height });

export const small = (car: SimpleCar) => { const l = limits(plain(car, LAM)); return { ...l, limit: Math.min(l.f, l.r), balance: balance(l) }; };
/** 完整计算。on 是只打开哪几件事 */
export const full = (car: SimpleCar, radius = CORNERS[1]!.radius, on?: readonly CauseId[]) => engine(at({}, car, radius), on);
/** 配重从最后推到最前，平衡走多少 */
export const smallSwing = (kg = KG) => small(put(-50, kg)).balance - small(put(50, kg)).balance;
export const fullSwing = (radius: number, on?: readonly CauseId[], kg = KG) => full(put(-50, kg), radius, on).balance - full(put(50, kg), radius, on).balance;

/** 100 kg 放在重心正上方或正下方这么高，前轴比不加时多扣几个 g，分成两份。两边都开到不加时的极限那么快，比的才是同一件事；n 是装上以后自己的极限 */
const bare = once(() => { const n = small(REF).f; return { n, ...loss(REF, "f", LAM, n) }; });
export function extra(height: number) {
  const car = laden(REF, { kg: KG, back: 0, height }), was = bare(), now = loss(car, "f", LAM, was.n), own = now.own - was.own, uneven = now.uneven - was.uneven;
  return { own, uneven, all: own + uneven, n: small(car).f };
}
/** 配重从正中挪到 position：前轴多压几公斤，两根轴的极限、平衡各变多少。都按小模型 */
export function moved(position: number) {
  const mid = put(0), car = put(position), was = small(mid), now = small(car);
  return { kg: car.mass * (car.frontWeight - mid.frontWeight), f: now.f - was.f, r: now.r - was.r, balance: now.balance - was.balance };
}
/** 100 kg 拆成一样重的两块，一前一后，各离重心 apart：重心不动，横摆惯量变成多少 */
export const split = (apart: number) => YAW + KG * apart ** 2;

/** [ballast/shift] 照公式手算的那一个数 */
export const byHand = once(() => {
  const mid = put(0), now = small(mid), f = loss(mid, "f", LAM, now.f), r = loss(mid, "r", LAM, now.r), b = (REF.tyre.mu0 * REF.tyre.s) / REF.tyre.N0;
  const dW = (KG * 9.81 * (backOf(50) - backOf(-50))) / WHEELBASE, by = (f: number, r: number) => ((b * dW) / (2 * now.limit)) * (f + r);
  return { dW, n: now.limit, f: f.moved, r: r.moved, shift: by(1 - f.moved ** 2, 1 - r.moved ** 2), flat: by(1, 1), rearOnly: by(0, 1 - r.moved ** 2) };
});

/** 从小模型到完整计算，“推到最前”值多少平衡，一组一组打开 */
export const GROUPS: { name: string; on: CauseId[] }[] = [
  { name: "载荷细算和外倾角", on: ["links", "squash", "lean", "camber"] },
  { name: "后轮推车和差速器", on: ["push", "slant", "diff"] },
  { name: "下压力", on: ["air", "toe"] },
];
export function steps(radius: number) {
  const on: CauseId[] = [], from = fullSwing(radius, []);
  let last = from;
  return { from, rows: GROUPS.map((g) => { on.push(...g.on); const now = fullSwing(radius, on), row = { name: g.name, from: last, to: now }; last = now; return row; }), to: last };
}

/** 只动两根防倾杆，中速弯的平衡最靠近零的那一档 */
export const bars = once(() => EVERY.map((b) => ({ b, ...engine(withBars(b)) })).reduce((a, x) => (Math.abs(x.balance) < Math.abs(a.balance) ? x : a)));

/* 实验室里的那辆车：滑块就是 GT7 的两个，配重在重心的高度 */
export const labCar = (kg: number, position = 0) => buildCar({ ...DEFAULT_SETUP, "ballast.mass": kg, "ballast.position": position });
/** 平衡表：第几个弯，入弯、弯中、出弯 */
export const table = (car: CarModel) => balanceTable(car, CORNERS).map((r) => ({ entry: r.cells.entry.balance, mid: r.cells.mid.balance, exit: r.cells.exit.balance }));
/** 刹车分配也跟着前轴的重量挪同样多 */
export const brakeFollows = (car: CarModel): CarModel => ({ ...car, body: { ...car.body, brakeFront: car.body.brakeFront + car.body.frontWeight - labCar(KG).body.frontWeight } });
export const withYaw = (car: CarModel, yawInertia: number): CarModel => ({ ...car, body: { ...car.body, yawInertia } });
export const pull = (kg: number) => straight(labCar(kg)).time(100 / 3.6, 200 / 3.6);
export const yawPart = (corner: number, phase: "entry" | "mid" | "exit") => causes(labCar(0), CORNERS[corner]!, phase).yaw;

/** 给后面的章：实验室里加 kg 公斤、放在 position，这个半径的弯里极限（g）和平衡各变多少。配重算在重心的高度 */
export function effect(kg: number, position: number, radius: number) {
  const now = assess(labCar(kg, position), 1, radius), was = assess(labCar(0), 1, radius);
  return { limit: now.limit - was.limit, balance: now.balance - was.balance };
}
