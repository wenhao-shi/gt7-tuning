import { AIR_DENSITY } from "../../../engine/index.ts";
import { PARTS } from "../../../assembly/index.ts";
import { GT3 } from "../../../library/index.ts";

/* 发动机这一件：空气换来扭矩，扭矩乘转速是功率。曲线就是实验室里那一条 */
export interface Tune { /** 输出调整 % */ output: number; /** 动力限制器 % */ restrictor: number }
export const FULL: Tune = { output: 100, restrictor: 100 };
export const REDLINE = GT3.engine.value.redline, PEAK_TORQUE = GT3.engine.value.torqueRpm, IDLE = 1000;
/** 每分钟几转 → 每秒几弧度 */
export const OMEGA = Math.PI / 30;

/** 踩到底，这个转速有多少功率 W；除以角速度就是扭矩 N·m [power/work] */
export const powerAt = (rpm: number, tune = FULL) => PARTS.engine.model("f", tune).power(rpm);
export const torqueAt = (rpm: number, tune = FULL) => powerAt(rpm, tune) / (rpm * OMEGA);

/** 功率最高的转速 */
export function peakRpm(tune = FULL) {
  let best = IDLE;
  for (let n = IDLE; n <= REDLINE; n += 10) if (powerAt(n, tune) > powerAt(best, tune) * (1 + 1e-9)) best = n;
  return best;
}

/** 功率不低于最高点 share 成的一段转速 [从, 到]。变速箱要做的，就是让发动机一直待在这一段里 */
export function band(share: number, tune = FULL): [number, number] {
  const least = powerAt(peakRpm(tune), tune) * share, good: number[] = [];
  for (let n = IDLE; n <= REDLINE; n += 10) if (powerAt(n, tune) >= least) good.push(n);
  return [good[0]!, good.at(-1)!];
}

/** 限制器从多少转起碍事 */
export function biteRpm(restrictor: number) {
  for (let n = IDLE; n <= REDLINE; n += 10) if (powerAt(n, { output: 100, restrictor }) < powerAt(n) * 0.999) return n;
  return REDLINE;
}

/* 下面的尺寸借自和参考车同级的一台真发动机，只用来核对量级 */
/** 排量 m³，活塞行程 m */
export const SWEPT = 6.208e-3, STROKE = 0.0946;
/** 一个循环最多吸进多少空气 kg：正好装满，不多不少 */
export const MOUTHFUL = SWEPT * AIR_DENSITY;
/** 每公斤空气换来多少功 J：由最大扭矩倒推 [power/cycle] */
export const PER_AIR = (GT3.engine.value.torque * 4 * Math.PI) / MOUTHFUL;
/** 活塞在最高点的加速度 m/s²，连杆当成无限长 */
export const pistonPull = (rpm: number) => (STROKE / 2) * (rpm * OMEGA) ** 2;

/** 15 °C 时的声速 m/s，空气的比热比 */
const SOUND = 340.3, GAMMA = 1.4;
/** 小孔里到了声速时，每平方米每秒过多少 kg [power/choke] */
export const CHOKE_SHARE = (2 / (GAMMA + 1)) ** ((GAMMA + 1) / (2 * (GAMMA - 1)));
export const chokedFlow = (area: number) => CHOKE_SHARE * AIR_DENSITY * SOUND * area;
/** 规则里给这台发动机的两个圆孔，直径 34.5 mm */
export const HOLES = (2 * Math.PI * 0.0345 ** 2) / 4;
