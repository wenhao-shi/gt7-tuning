/**
 * 离合片式限滑差速器（LSD）的三项设定。三项都是 0 就是开放式差速器：左右扭矩永远相同。
 * 离合片压紧后，左右半轴之间要克服摩擦才能转得不一样快。它能扛住的左右扭矩差 = 预紧 + 比例 × 输入扭矩
 */
export interface DiffModel {
  /** 预紧 N·m：没有油门、没有发动机制动时也一直在 */
  preload: number;
  /** 给油时，每 1 N·m 输入扭矩能多扛住多少 N·m 的左右扭矩差 */
  power: number;
  /** 松油门、靠发动机减速时的同一个比例 */
  coast: number;
}

/** 差速器此刻面对的情况 */
interface RearAxle {
  /** 左右扭矩相同时，每个后轮的纵向力 N，驱动为正。包含刹车 */
  each: number;
  /** 内侧、外侧后轮的摩擦圆半径 N */
  inner: number;
  outer: number;
  /**
   * 两个后轮锁在一起转时，内侧轮比外侧轮多打滑多少，占完全打滑的几倍。
   * 外侧轮走的路更长，同样的转速下就转得不够快，被拖着往后拉；内侧轮转得太快，往前推
   */
  gap: number;
  /** 内侧、外侧轮的 打滑 = soft × 纵向力 ÷ 剩余侧向力，各看自己的侧偏角：斜得越多，同样的打滑换来的纵向力越小 */
  softIn?: number;
  softOut?: number;
  /** 离合片能扛住的左右纵向力之差 N */
  hold: number;
}

/** 纵向力占摩擦圆的比例 → 纵向力 ÷ 剩余侧向力。到圈边是无穷大，也就是空转或抱死，这里换成很陡的直线 */
const EDGE = 1 - 1e-6, STEEP = 1e6, AT_EDGE = EDGE / Math.sqrt(1 - EDGE ** 2);
function lean(share: number): number {
  const x = Math.abs(share), y = x < EDGE ? x / Math.sqrt(1 - x * x) : AT_EDGE + (x - EDGE) * STEEP;
  return share < 0 ? -y : y;
}

/**
 * 内侧后轮比外侧后轮多出多少纵向力 N。
 *
 * 1. 先算锁死：两个后轮转速相同，各自的打滑由弯的缓急决定，合力不变，由此得到左右力差
 * 2. 离合片扛得住，就保持锁死；扛不住，离合片打滑，左右力差停在扛得住的最大值
 *
 * 方向会反过来：弯急、力小时外侧轮被拖住，正数，阻碍转弯；内侧轮压得轻、力大时内侧轮先打滑，负数，帮助转弯。
 *
 * 打滑和力的关系：轮胎的合力正对着滑动的方向，所以 打滑 ÷ 侧偏 = 纵向力 ÷ 侧向力。这是假设，两个方向的力都先除以各自的最大值。
 * 换一种同样说得通的写法，平衡会差约 1 个百分点。侧偏角和完全滑动时的侧偏角、滑移率由轮胎给出，见 wheels.ts
 */
export function lockedShift({ each, inner, outer, gap, softIn = 1, softOut = 1, hold }: RearAxle): number {
  if (!(hold > 0)) return 0;
  const most = hold / 2, a = Math.max(inner, 1e-9), b = Math.max(outer, 1e-9);
  if (softIn * lean((each + most) / a) - softOut * lean((each - most) / b) <= gap) return hold;
  if (softIn * lean((each - most) / a) - softOut * lean((each + most) / b) >= gap) return -hold;
  // 锁死：找外侧轮的 lean，使两轮合力等于 2 × each。函数单调，牛顿法加区间保护
  const total = Math.min(Math.max((2 * each) / (a + b), -EDGE), EDGE);
  // 外侧轮的 lean 是 y 时，内侧轮的是 (gap + softOut × y) ÷ softIn。两轮一样时就是 even，所以 y 在 even 和 even 减去差距之间
  const k = softOut / softIn, g = gap / softIn, even = lean(total), other = (even - g) / k;
  let hi = Math.max(even, other), lo = Math.min(even, other), y = even + ((other - even) * a * k) / (a * k + b);
  let far = 0;
  for (let i = 0; i < 50; i++) {
    // lean 是 y 时，纵向力占圆的比例 = y ÷ √(1 + y²)，它对 y 的变化率 = (1 + y²) 的 −3/2 次方
    const x = g + k * y, p = 1 / Math.sqrt(1 + x * x), q = 1 / Math.sqrt(1 + y * y);
    far = b * y * q;
    const off = a * x * p + far - 2 * each;
    if (Math.abs(off) < 1e-3) break;
    if (off > 0) hi = y; else lo = y;
    y -= off / (a * k * p * p * p + b * q * q * q);
    if (!(y > lo && y < hi)) y = (lo + hi) / 2;
  }
  return Math.min(Math.max(2 * (each - far), -hold), hold);
}
