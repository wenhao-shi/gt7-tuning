import { G, RADIUS } from "../../model/reference.ts";

/** [whole/turn] 车速 kmh 过这个弯，横向加速度有几个 g，也就是四块接地面平均要达到的摩擦系数 */
export const need = (kmh: number) => (kmh / 3.6) ** 2 / RADIUS / G;
