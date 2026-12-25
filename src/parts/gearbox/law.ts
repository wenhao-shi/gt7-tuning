import type { Gearing, Setting } from "../types.ts";

export interface GearboxSpec { /** 功率传到后轮还剩多少 0–1 */ efficiency: number; /** 后轮半径 m */ wheelRadius: number }
/** 终传比由“最高车速”定：最高挡转到最高转速时，正好是这个车速 */
export const finalDrive = ({ wheelRadius }: GearboxSpec, { top, ratios, engine }: Setting<"gearbox">) =>
  ((engine.redline * Math.PI) / 30) * wheelRadius / ((top / 3.6) * ratios.at(-1)!);
/** 目前推力只看功率，好像变速箱永远在最合适的挡位；挡位和转速只用来显示 */
export function gearing(spec: GearboxSpec, setting: Setting<"gearbox">): Gearing {
  const { ratios, engine } = setting, final = finalDrive(spec, setting);
  const rpm = (speed: number, i: number) => ((speed / spec.wheelRadius) * ratios[i] * final * 30) / Math.PI;
  return {
    push: (speed) => (engine.power(engine.redline) * spec.efficiency) / speed,
    gearAt(speed) {
      const i = ratios.findIndex((_, k) => rpm(speed, k) <= engine.redline), k = i < 0 ? ratios.length - 1 : i;
      return { gear: k + 1, rpm: Math.min(rpm(speed, k), engine.redline) };
    },
  };
}
