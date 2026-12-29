import type { Ways } from "./turn.ts";
import { grip, type Rubber } from "./tyre.ts";

/** 最简单的车：四个数，加一种轮胎 */
export interface SimpleCar {
  mass: number;
  /** 前轴的重量占几成 */
  frontWeight: number;
  cgHeight: number;
  track: number;
  tyre: Rubber;
}
const g = 9.81;

/** 小模型只有这五项。n 是横向加速度有几个 g。以后哪个零件把其中一项讲细了，就只换那一项 */
export interface Terms {
  /** 一根轴压着多少 N */
  weight: (axle: "f" | "r", n: number) => number;
  /** 一根轴要出多少侧向力 N */
  demand: (axle: "f" | "r", n: number) => number;
  /** 两根轴一共搬多少载荷 N */
  moved: (n: number) => number;
  /** 前轴分走几成 */
  share: (n: number) => number;
  /** 压着 N 牛的一个轮子，最多能出多少侧向力。side 是内侧还是外侧。W 是整根轴此刻压着多少，不写就是停着时的重量：压得更重，弹簧缩得更多，外倾也跟着变 */
  grip: (axle: "f" | "r", side: "in" | "out", N: number, n: number, W?: number) => number;
  /**
   * 同一个轮子最多能往前推、往后刹多少，不写就等于 grip。
   * 轮子朝弯内倒，往侧面多抓一点，往前却少抓一点；朝弯外倒，两样都少，侧面少得更多。两个数就不一样了。往前的那一半没有测量过，实验室用的是假设
   */
  along?: Terms["grip"];
  /** 轮子斜着以后，后面的章（差速器、束角）要在同一组方程里再加一样东西：斜着以前的小模型，和已经加了哪几样。见 turn.ts */
  turn?: { base: Terms; ways: Ways };
}

/** 最简单的写法，一项一句话。share 是假设的 λ */
export function plain(car: SimpleCar, share: number): Terms {
  const W = { f: car.mass * g * car.frontWeight, r: car.mass * g * (1 - car.frontWeight) };
  return {
    weight: (axle) => W[axle],
    demand: (axle, n) => W[axle] * n, // [whole/demand]
    moved: (n) => (car.mass * g * n * car.cgHeight) / car.track, // [whole/transfer]
    share: () => share, // [whole/split]
    grip: (_axle, _side, N) => grip(car.tyre, N), // [whole/grip]
  };
}

/**
 * 前轴的侧向力比按重量分的多 extra 牛（后轴就少这么多）时，一共搬多少载荷 N，前轴搬多少 N。
 * 只有换进了“摆臂”的 moved 和 share 多认这个数，别的不理它：没有摆臂，侧向力怎么分都不改变载荷
 */
export function carried(m: Pick<Terms, "moved" | "share">) {
  const moved: (n: number, extra?: number) => number = m.moved, share: typeof moved = m.share;
  return { moved, front: (n: number, extra = 0) => share(n, extra) * moved(n, extra) };
}

/** 横向加速度是 n 个 g 时，四个轮子各压着多少 N。分法和 used 里的一样 */
export const loads = (m: Terms, n: number) => loadsWith(m, n);
/** 同上，前轴的侧向力再比按重量分的多 extra 牛 */
export function loadsWith(m: Terms, n: number, extra?: number) {
  const at = carried(m), all = at.moved(n, extra), Wf = m.weight("f", n), Wr = m.weight("r", n), Df = Math.min(Math.max(at.front(n, extra), all - Wr / 2), Wf / 2), Dr = all - Df;
  return { fi: Wf / 2 - Df, fo: Wf / 2 + Df, ri: Wr / 2 - Dr, ro: Wr / 2 + Dr };
}

/** 横向加速度是 n 个 g 时，前后轴各用掉了几成抓地。1 就是用满 */
export function used(m: Terms, n: number) {
  const all = m.moved(n), Wf = m.weight("f", n), Wr = m.weight("r", n);
  // 按比例分。内侧轮离了地，这根轴就分不到更多，剩下的归另一根
  const Df = Math.min(Math.max(m.share(n) * all, all - Wr / 2), Wf / 2), Dr = all - Df;
  // 外侧轮多压 D，内侧轮少压 D，两个轮子合起来，就是 [whole/axle]
  const most = (axle: "f" | "r", W: number, D: number) => m.grip(axle, "out", W / 2 + D, n, W) + m.grip(axle, "in", W / 2 - D, n, W);
  return { f: m.demand("f", n) / most("f", Wf, Df), r: m.demand("r", n) / most("r", Wr, Dr) };
}

/** [whole/limit] 每根轴在几个 g 时正好用满：从 0 到整车侧翻之间，先对半找，近了就按直线估，两三步就到 */
export function limits(m: Terms) {
  const tips = (n: number) => m.moved(n) >= (m.weight("f", n) + m.weight("r", n)) / 2;
  const find = (axle: "f" | "r") => {
    let lo = 0, hi = 4, below = -1, above = 1, was = 0;
    for (let i = 0; i < 60 && hi - lo > 1e-12; i++) {
      // 直线估出来的点总落在同一头时，把另一头的分量减半，免得一头不动
      const n = i < 7 ? (lo + hi) / 2 : Math.min(Math.max(lo + ((hi - lo) * below) / (below - above), lo + 1e-13), hi - 1e-13), over = tips(n) ? 1 : used(m, n)[axle] - 1;
      if (over < 0) { lo = n; below = over; if (was < 0) above /= 2; } else { hi = n; above = over; if (was > 0) below /= 2; }
      was = over;
      if (Math.abs(over) < 1e-10) return n;
    }
    return lo;
  };
  return { f: find("f"), r: find("r") };
}

/** [whole/balance] 平衡。正：前轴先用满，转向不足；负：后轴先用满，转向过度 */
export const balance = ({ f, r }: { f: number; r: number }) => r / f - 1;
