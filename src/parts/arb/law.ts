/*
 * 防倾杆：一根扭力管，两端各装一片可旋转的刀片当力臂。
 * 刀片平放时容易弯，整根杆就软；立起来时几乎不弯，刚度由扭力管决定。
 * 管的扭转和刀片的弯曲是两根串联的弹簧，柔度相加。
 */
/** 钢的剪切模量、弹性模量 Pa。assumed：工程上常用的数，没有单独的出处 */
const G_STEEL = 79.3e9, E_STEEL = 205e9;

export interface ArbSpec {
  /** 扭力管外径、壁厚、两刀片之间的长度 m */
  od: number; wall: number; length: number;
  /** 支座到中线的距离 m */
  mount: number;
  /** 刀片：杆轴到连杆球头的距离、宽、厚 m */
  arm: number; width: number; thick: number;
  /** 档位数。D1 最软，最后一档最硬 */
  steps: number;
}

/** 刀片从平放转起的角度 rad：D1 = 0°，最硬档 = 90° */
export const bladeAngle = (s: ArbSpec, step: number) => ((step - 1) / (s.steps - 1)) * (Math.PI / 2);

/** 扭力管极惯性矩 m⁴ */
const polar = (s: ArbSpec) => (Math.PI / 32) * (s.od ** 4 - (s.od - 2 * s.wall) ** 4);

/** 每端的柔度 m/N：两端受大小相等、方向相反的力 */
function arbCompliance(s: ArbSpec, step: number) {
  const q = bladeAngle(s, step);
  // 扭矩 F·arm 使两端相对转过 F·arm·L/GJ，每端分到一半，再乘力臂得到位移
  const tube = (s.arm ** 2 * s.length) / (2 * G_STEEL * polar(s));
  // 斜放的矩形截面：把力分解到两个主轴上，各自按悬臂梁弯曲，再投影回受力方向
  const flat = (s.width * s.thick ** 3) / 12, upright = (s.thick * s.width ** 3) / 12;
  const blade = (s.arm ** 3 / (3 * E_STEEL)) * (Math.cos(q) ** 2 / flat + Math.sin(q) ** 2 / upright);
  return { tube, blade };
}
/** 杆端刚度 N/m */
export const arbRate = (s: ArbSpec, step: number) => {
  const c = arbCompliance(s, step);
  return 1 / (c.tube + c.blade);
};

interface ArbState {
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
export function arbState(s: ArbSpec, step: number, travel: number): ArbState {
  const c = arbCompliance(s, step);
  const force = travel / (c.tube + c.blade), tubeShare = c.tube / (c.tube + c.blade);
  return {
    force, tubeShare,
    twist: (2 * travel * tubeShare) / s.arm,
    bend: travel * (1 - tubeShare),
    shear: (Math.abs(force) * s.arm * (s.od / 2)) / polar(s),
  };
}

/**
 * 左右两端的胳膊各转过 left、right（rad）时，管端各转多少、刀片各弯多少。
 * 两边一样的那部分，整根杆在支座里跟着转，不变形；只有相差的部分才由扭力管和刀片分担：软档主要是刀片在弯，硬档主要是管在扭。
 */
export function arbPair(s: ArbSpec, step: number, left: number, right: number): { root: [number, number]; bend: [number, number] } {
  const both = (left + right) / 2, half = (right - left) / 2, tube = half * arbState(s, step, 1e-3).tubeShare;
  return { root: [both - tube, both + tube], bend: [tube - half, half - tube] };
}
