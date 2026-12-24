import type { AxleId } from "../physics/linkage.ts";

/*
 * 防倾杆：一根扭力管，两端各装一片可旋转的刀片当力臂。
 * 刀片平放时容易弯，整根杆就软；立起来时几乎不弯，刚度由扭力管决定。
 * 管的扭转和刀片的弯曲是两根串联的弹簧，柔度相加。
 */
const G_STEEL = 79.3e9, E_STEEL = 205e9;

export interface ArbSpec {
  /** 扭力管外径、壁厚、两刀片之间的长度 m */
  od: number; wall: number; length: number;
  /** 刀片：杆轴到连杆球头的距离、宽、厚 m */
  arm: number; width: number; thick: number;
  /** 档位数。D1 最软，最后一档最硬 */
  steps: number;
}
/** 档位数取自 iRacing 的 AMG GT3 2020 手册；尺寸是为了落在合理侧倾刚度范围而假设的 */
export const ARB: Record<AxleId, ArbSpec> = {
  f: { od: 0.035, wall: 0.0035, length: 1.19, arm: 0.21, width: 0.032, thick: 0.0095, steps: 6 },
  r: { od: 0.03, wall: 0.003, length: 1.19, arm: 0.21, width: 0.03, thick: 0.009, steps: 7 },
};

/** 刀片从平放转起的角度 rad：D1 = 0°，最硬档 = 90° */
export const bladeAngle = (axle: AxleId, step: number) =>
  ((step - 1) / (ARB[axle].steps - 1)) * (Math.PI / 2);

/** 扭力管极惯性矩 m⁴ */
const polar = (s: ArbSpec) => (Math.PI / 32) * (s.od ** 4 - (s.od - 2 * s.wall) ** 4);

/** 每端的柔度 m/N：两端受大小相等、方向相反的力 */
export function arbCompliance(axle: AxleId, step: number) {
  const s = ARB[axle], q = bladeAngle(axle, step);
  // 扭矩 F·arm 使两端相对转过 F·arm·L/GJ，每端分到一半，再乘力臂得到位移
  const tube = (s.arm ** 2 * s.length) / (2 * G_STEEL * polar(s));
  // 斜放的矩形截面：把力分解到两个主轴上，各自按悬臂梁弯曲，再投影回受力方向
  const flat = (s.width * s.thick ** 3) / 12, upright = (s.thick * s.width ** 3) / 12;
  const blade = (s.arm ** 3 / (3 * E_STEEL)) * (Math.cos(q) ** 2 / flat + Math.sin(q) ** 2 / upright);
  return { tube, blade };
}
/** 杆端刚度 N/m */
export const arbRate = (axle: AxleId, step: number) => {
  const c = arbCompliance(axle, step);
  return 1 / (c.tube + c.blade);
};

export interface ArbState {
  /** 杆端受力 N */
  force: number;
  /** 总变形里由扭力管贡献的比例，其余是刀片弯曲 */
  tubeShare: number;
  /** 扭力管两端相对转角 rad */
  twist: number;
  /** 刀片尖端弯曲量 m */
  bend: number;
  /** 扭力管最大剪应力 Pa */
  shear: number;
}
/** 两端反向各移动 travel 米时的状态 */
export function arbState(axle: AxleId, step: number, travel: number): ArbState {
  const s = ARB[axle], c = arbCompliance(axle, step);
  const force = travel / (c.tube + c.blade), tubeShare = c.tube / (c.tube + c.blade);
  return {
    force, tubeShare,
    twist: (2 * travel * tubeShare) / s.arm,
    bend: travel * (1 - tubeShare),
    shear: (Math.abs(force) * s.arm * (s.od / 2)) / polar(s),
  };
}
