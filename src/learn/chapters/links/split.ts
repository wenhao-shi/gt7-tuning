/** 一根轴：弹簧和杆的侧倾刚度，串上轮胎以后剩多少，压着的重量 N，侧倾中心高 m；own：每 1 g，车轮那一头自己的离心力另外搬过去的 N·m，不写就是车轮没有质量 */
export interface Axle { K: number; Kx: number; W: number; hc: number; own?: number }
/** [links/own] 每 1 g，不经过弹簧和杆就搬过去的 N·m：摆臂的，加上车轮自己的 */
const direct = (x: Axle) => x.W * x.hc + (x.own ?? 0);

/** [links/roll] 每 1 g 车身歪多少 rad。h 是重心高 */
export function rollPerG(f: Axle, r: Axle, h: number) {
  const lift = (f.W + r.W) * h, arms = (x: Axle) => x.W * x.hc;
  // 弹簧和杆要扳的，是总的减去摆臂传走的和车轮自己搬走的。那两份也压扁轮胎，所以只算 K'/K 倍
  const push = lift - (f.Kx / f.K) * direct(f) - (r.Kx / r.K) * direct(r);
  // 重心绕着侧倾中心歪出去，力臂是 h 减去侧倾中心的高度
  return push / (f.Kx + r.Kx - (lift - arms(f) - arms(r)));
}

/** [links/tyre] 每 1 g，这根轴的载荷转移乘轮距 N·m */
export const moment = (x: Axle, roll: number) => x.Kx * roll + (x.Kx / x.K) * direct(x);

/** [links/share] 前轴分走几成 */
export function shareWithArms(f: Axle, r: Axle, h: number) {
  const roll = rollPerG(f, r, h), front = moment(f, roll);
  return front / (front + moment(r, roll));
}

/** 前轴的侧向力比按重量分的每多 1 N、后轴少 1 N，两根轴各多搬多少载荷 N。T 是轮距；多传走的那一份，弹簧和杆就少扳一点，车身也少歪一点 */
export function movedPerNewton(f: Axle, r: Axle, h: number, T: number) {
  const arm = (x: Axle) => (x.Kx / x.K) * x.hc, roll = (arm(r) - arm(f)) / (f.Kx + r.Kx - ((f.W + r.W) * h - f.W * f.hc - r.W * r.hc));
  return { f: (f.Kx * roll + arm(f)) / T, r: (r.Kx * roll - arm(r)) / T };
}
