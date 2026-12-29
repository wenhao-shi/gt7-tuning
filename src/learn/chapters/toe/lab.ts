import { solve } from "../../../assembly/index.ts";
import { assess, G, straightDrag, tyresOf } from "../../../engine/index.ts";
import { CORNERS, DEFAULT_SETUP } from "../../../library/index.ts";
import { at, carOf } from "../../model/gap.ts";
import { REF, WHEELBASE } from "../../model/reference.ts";
import { SPEED } from "./back.ts";

/* 直接问实验室的完整计算：平衡，弯中的极限，两个后轮各推多少，直道上的拖拽 */
/** 算过就记住 */
const kept = <T,>(f: (...x: number[]) => T) => { const seen = new Map<string, T>(); return (...x: number[]) => { const key = x.join(" "); if (!seen.has(key)) seen.set(key, f(...x)); return seen.get(key)!; }; };
const whole = kept((rear) => solve({ ...DEFAULT_SETUP, "toe.r": rear! }).table);
/** 后束角 rear 度，慢弯、中速弯、快弯弯中的平衡；出弯的平衡 */
export const table = (rear: number) => whole(rear).map((r) => r.cells.mid.balance), leaving = (rear: number) => whole(rear).map((r) => r.cells.exit.balance);
const inCorner = (rear: number, i: number) => at({ "toe.r": rear }, REF, CORNERS[i]!.radius);
/** 后束角 rear 度，第 i 个弯弯中最多几个 g */
export const limitOf = kept((rear, i) => assess(carOf(inCorner(rear!, i!)), 1, CORNERS[i!]!.radius).limit);
/** 离原始那辆车的极限还差 3%，第 i 个弯：内侧后轮比外侧多推多少 N，后轴斜多少 rad，两个后轮各推多少、各出多少侧向力 */
export const NEAR = 0.97;
export const rears = kept((rear, i) => {
  const { radius } = CORNERS[i!]!, n = NEAR * limitOf(DEFAULT_SETUP["toe.r"], i!), { fx, side, slip } = tyresOf(carOf(inCorner(rear!, i!)))({ curvature: 1 / radius, curvatureRate: 0, v2: n * G * radius, ax: 0 }).now;
  return { n, apart: fx[2] - fx[3], slip: slip.r, push: { in: fx[2], out: fx[3] }, side: { in: side[2], out: side[3] } };
});
/** 直着开到多快，车头歪一点以后就不再自己和走的方向对齐：弯再急一点，本来要多打方向，到了这个车速就不用了。L·g/v² 加上两根轴侧偏角的差，不再随 n 变大。upright 是假设轮胎不理会倾斜 */
export function lostAt(rear: number, upright = false) {
  const car = carOf(at({ "toe.f": 0, "toe.r": rear })), { gripX, gripY } = car.tyre, tyres = tyresOf(upright ? { ...car, tyre: { ...car.tyre, gripX: (N) => gripX(N, 0), gripY: (N) => gripY(N, 0) } } : car);
  const more = (kmh: number) => { const v2 = (kmh / 3.6) ** 2, slip = (n: number) => { const s = tyres({ curvature: (n * G) / v2, curvatureRate: 0, v2, ax: 0 }).now.slip; return s.f - s.r; }; return (WHEELBASE * G) / v2 + (slip(0.03) - slip(0.01)) / 0.02; };
  let lo = 100, hi = 340; for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2; if (more(mid) > 0) lo = mid; else hi = mid; } return lo;
}
const drag = (f: number, r: number) => straightDrag(carOf(at({ "toe.f": f, "toe.r": r })), (SPEED / 3.6) ** 2);
/** 200 km/h 直着开，前后束角各是 f、r 度，轮胎多拖住车多少 N */
export const price = (f: number, r: number) => drag(f, r) - drag(0, 0);
