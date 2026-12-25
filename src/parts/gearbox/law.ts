import type { Gearing, Setting } from "../types.ts";

export interface GearboxSpec {
  /** 功率传到后轮还剩多少 0–1 */ efficiency: number;
  /** 后轮半径 m */ wheelRadius: number;
  /** 原装 6 挡的齿比。“最高速度”按它换算成终传比 */ topRatio: number;
  /** 起步时发动机至少转多快 rpm。车太慢、跟不上这个转速时，离合器打滑 */ launch: number;
}
/**
 * 终传比：所有挡位共用的最后一级。由“最高速度”定：用原装的 6 挡转到最高转速时，正好是这个车速。
 * 不用现在的 6 挡来换算，否则调 6 挡时 6 挡自己不动，另外五个挡反而全变了
 */
export const finalDrive = ({ wheelRadius, topRatio }: GearboxSpec, { top, engine }: Setting<"gearbox">) =>
  ((engine.redline * Math.PI) / 30) * wheelRadius / ((top / 3.6) * topRatio);

/** 第 k 挡（从 0 数）：发动机每分钟的转数是车速 m/s 的多少倍 */
export const rpmPerSpeed = (spec: GearboxSpec, setting: Setting<"gearbox">, k: number) =>
  (setting.ratios[k] * finalDrive(spec, setting) * 30) / (Math.PI * spec.wheelRadius);

/** 每个挡各自的推力：车速 m/s → 后轮合计 N。转速超过最高转速就断油，是 0 */
export function gearThrust(spec: GearboxSpec, setting: Setting<"gearbox">): ((speed: number) => number)[] {
  const { ratios, engine } = setting, last = engine.redline * (1 + 1e-12);
  return ratios.map((_, k) => {
    const per = rpmPerSpeed(spec, setting, k);
    return (speed) => {
      const rpm = Math.max(speed * per, spec.launch);
      return rpm > last ? 0 : (engine.power(rpm) * spec.efficiency * per) / rpm;
    };
  });
}

/**
 * 车手总是用此刻推得最狠的那个挡，push 和 gearAt 说的是同一个挡。
 * 推力随车速是一段一段的：同一个挡里先跟着扭矩升一点再降，换进下一个挡后更小。
 * 两个挡一样有力时用高的那个（动力限制器生效以后，转得再快也不会更有力）。
 * 简化：换挡不花时间，发动机和变速箱自己转起来要用掉的力也没有算，所以加速比真车快一些
 */
export function gearing(spec: GearboxSpec, setting: Setting<"gearbox">): Gearing {
  const thrust = gearThrust(spec, setting), { redline } = setting.engine;
  const best = (speed: number) => {
    let gear = 0, push = thrust[0](speed);
    for (let k = 1; k < thrust.length; k++) { const f = thrust[k](speed); if (f >= push * (1 - 1e-9)) { gear = k; push = f; } }
    return { gear, push };
  };
  return {
    push: (speed) => best(speed).push,
    gearAt(speed) {
      const { gear } = best(speed);
      return { gear: gear + 1, rpm: Math.min(Math.max(speed * rpmPerSpeed(spec, setting, gear), spec.launch), redline) };
    },
  };
}
