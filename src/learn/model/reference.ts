import { rates, type Axle } from "../../engine/index.ts";
import { buildCar } from "../../assembly/index.ts";
import { DEFAULT_SETUP, GT3 } from "../../library/index.ts";
import type { SimpleCar } from "./car.ts";

/* 正文里的那辆车：全部取自实验室的参考车，不另写一份数 */
const { mu0, sensitivity: s, fz0: N0, slipPeak: full } = GT3.tyre.value, { mass, frontWeight, cgHeight, track, wheelbase } = GT3.body.value;
export const TYRE = { mu0, s, N0, full };
export const REF: SimpleCar = { mass, frontWeight, cgHeight, track, tyre: TYRE };
export const G = 9.81, WHEELBASE = wheelbase;
/** 中速弯的半径 m。三页说的都是这一个弯 */
export const RADIUS = 55;

const stock = buildCar(DEFAULT_SETUP);
/** 弹簧折算到车轮处有多硬 N/m */
export const WHEEL_RATE: Record<Axle, number> = rates(stock).wheel;
/** 车身每侧倾 1 rad，防倾杆端头走多远 m。由连杆几何逐根算出 */
export const BAR_ARM = stock.axle.f.barTravel;
