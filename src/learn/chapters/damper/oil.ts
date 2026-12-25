import { GT3 } from "../../../library/index.ts";
import { criticalAt, VALVE } from "./model.ts";

/** 油的密度 kg/m³、黏度 Pa·s；活塞的半径和活塞杆的半径 m，取自三维零件。前两个是常见的数，假设 */
export const OIL = { density: 850, thick: 0.015 }, BORE = 0.0205, ROD = 0.0085;
/** 压缩时推油的面积；回弹时活塞杆占掉一块 */
export const FACE = { bump: Math.PI * BORE ** 2, rebound: Math.PI * (BORE ** 2 - ROD ** 2) };
const { knee, fast } = GT3.damper.value;
export const KNEE = knee;
/** 前减振器压缩时，阀门刚要打开那一刻的力 N */
export const AT_KNEE = (criticalAt("f") * VALVE.bump * knee) / 100;
/** [damper/jet] 只有一个孔，要多大才能在那一刻给出这个力 m² */
export const HOLE = FACE.bump * knee * Math.sqrt((OIL.density * FACE.bump) / (2 * AT_KNEE));
/** [damper/jet] 只有孔时的力 N */
export const holeOnly = (v: number) => FACE.bump * 0.5 * OIL.density * ((FACE.bump * v) / HOLE) ** 2;
/** [damper/pipe] 同样大的孔做成一根细长的管，长多少时给出同样的力 m */
export const PIPE = ((AT_KNEE / FACE.bump) * HOLE ** 2) / (8 * Math.PI * OIL.thick * FACE.bump * knee);
/** 有阀片时的力 N：过了分界，多出来的力让阀片多抬起一点，力按速度的三分之二次方涨 */
export const withValve = (v: number) => (v < knee ? holeOnly(v) : AT_KNEE * (v / knee) ** (2 / 3));
/** 实验室用的两段直线 N，前减振器压缩 */
export const twoLines = (v: number) => (AT_KNEE / knee) * (Math.min(v, knee) + fast * Math.max(v - knee, 0));
/** 活塞这么快时，力和一直按原来的斜率涨比，剩几成 */
export const leftAt = (v: number) => twoLines(v) / ((AT_KNEE / knee) * v);
