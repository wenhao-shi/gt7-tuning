import type { PowerCurve, Setting } from "../types.ts";

export interface EngineSpec {
  /** 最大功率 W */ power: number;
  /** 最大扭矩 N·m，和出现在多少转 rpm */ torque: number; torqueRpm: number;
  /** 最高转速 rpm，再高就断油 */ redline: number;
}
const RAD = Math.PI / 30;

/**
 * 没动过的发动机：转速 rpm → 扭矩 N·m。
 * 扭矩从最高点向两边按抛物线往下掉。掉得多快不用另外假设：要让功率的最高点正好等于最大功率，只有一条抛物线合适。
 * 扭矩 = T − b(n − n₀)²。功率最高的转速 N 满足 2T·N² − 3W·N + W·n₀ = 0（W = 最大功率 ÷ RAD），b = T ÷ ((N − n₀)(3N − n₀))
 */
export function fullTorque({ power, torque, torqueRpm: n0 }: EngineSpec): (rpm: number) => number {
  const w = power / RAD, most = (3 * w + Math.sqrt(9 * w * w - 8 * torque * w * n0)) / (4 * torque);
  const b = torque / ((most - n0) * (3 * most - n0));
  return (rpm) => Math.max(torque - b * (rpm - n0) ** 2, 0);
}

/**
 * 两项设定都减动力，但减的地方不同：
 * - 输出调整：电脑把油门关小，每个转速的扭矩都按同一个比例减小
 * - 动力限制器：进气口变小。转速低时用不了那么多空气，没有影响；转速高到空气过不来以后，再高功率也不增加
 *
 * 两项一起用，取管得更紧的那一个，不是相乘：油门已经关小，用的空气少了，小进气口就可能不再碍事。
 * 简化：空气过不来以后，功率当作不变。真的发动机还会往下掉，因为转得越快自身摩擦越大
 */
export function powerCurve(spec: EngineSpec, { output, restrictor }: Setting<"engine">): PowerCurve {
  const full = fullTorque(spec), throttle = (output / 100) * RAD, air = (restrictor / 100) * spec.power;
  return { redline: spec.redline, power: (rpm) => Math.min(full(rpm) * rpm * throttle, air) };
}
