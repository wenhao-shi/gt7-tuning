import { balanceTable, buildPath, drive, G, PACE, straight, tyresOf, type CarModel, type Phase } from "../../../engine/index.ts";
import { CORNERS, type CornerId } from "../../../library/index.ts";
import { cornerOf, hook } from "./lap.ts";
import { carOf } from "./model.ts";

/** 车手在某一格的那一刻做的事。more 是比原来多加速几个 g（负的是多刹车），按开到极限时算 */
export function habit(corner: CornerId, phase: Phase, more: number, car: CarModel = carOf()): number {
  const path = buildPath(cornerOf(corner)), s = path.read[phase], { speed, ax } = drive(car, cornerOf(corner)).find("s", s), tyres = tyresOf(car);
  const i = Math.floor(s / path.step), along = (a: Float64Array) => a[i]! + (a[i + 1]! - a[i]!) * (s / path.step - i), road = { curvature: along(path.curvature), curvatureRate: along(path.curvatureRate) };
  // 实验室读平衡的办法：两个方向的加速度一起放大，看哪根轴先用满，差几成
  const full = (axle: "f" | "r", ax: number) => {
    const over = (k: number) => tyres({ ...road, v2: k * speed ** 2, ax: k * ax }).use(axle) >= 0.999;
    let hi = 0.6; while (!over(hi) && hi < 100) hi *= 1.03;
    let lo = hi / 1.03; for (let n = 0; n < 18; n++) { const k = (lo + hi) / 2; if (over(k)) hi = k; else lo = k; }
    return lo;
  };
  const at = ax + more * G * PACE;
  return (full("r", at) / full("f", at) - 1) * 100;
}
/** 方向打得急：同一个弯，从回正打到最急只用原来几成的路。九格各变几点 */
export function abrupt(times: number, car: CarModel = carOf()): number[] {
  const cells = (ease: number) => balanceTable(car, CORNERS.map((c) => ({ ...c, ease: c.ease * ease }))).flatMap((r) => [r.cells.entry, r.cells.mid, r.cells.exit].map((c) => c.balance * 100));
  const was = cells(1);
  return cells(times).map((b, i) => b - was[i]!);
}
/** 出弯这段路走了 done 的那一刻，0 是刚开始出弯，1 是走直了：实验室的车手想加多快，轮胎、差速器和发动机最多接得住多快，m/s² */
export function throttle(corner: CornerId, done: number, car: CarModel = carOf()) {
  const shape = cornerOf(corner), { marks, curvature, curvatureRate, step } = buildPath(shape), s = marks.exit + done * (marks.end - marks.exit), i = Math.round(s / step), v = drive(car, shape, 1).find("s", s).speed;
  const { frames } = straight(car), full = frames.find((f) => f.speed >= v)!.ax;
  return { asks: (1 - curvature[i]! * shape.radius) * full, most: hook(car, { curvature: curvature[i]!, curvatureRate: curvatureRate[i]!, v2: v * v }) };
}
