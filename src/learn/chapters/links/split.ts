/** 一根轴：弹簧和杆的侧倾刚度，串上轮胎以后剩多少，压着的重量 N，侧倾中心高 m */
export interface Axle { K: number; Kx: number; W: number; hc: number }

/** [links/roll] 每 1 g 车身歪多少 rad。h 是重心高 */
export function rollPerG(f: Axle, r: Axle, h: number) {
  const lift = (f.W + r.W) * h, arms = (x: Axle) => x.W * x.hc;
  // 弹簧和杆要扳的，是总的减去摆臂传走的。摆臂那一份也压扁轮胎，所以只算 K'/K 倍
  const push = lift - (f.Kx / f.K) * arms(f) - (r.Kx / r.K) * arms(r);
  // 重心绕着侧倾中心歪出去，力臂是 h 减去侧倾中心的高度
  return push / (f.Kx + r.Kx - (lift - arms(f) - arms(r)));
}

/** [links/tyre] 每 1 g，这根轴的载荷转移乘轮距 N·m */
export const moment = (x: Axle, roll: number) => x.Kx * roll + (x.Kx / x.K) * x.W * x.hc;

/** [links/share] 前轴分走几成 */
export function shareWithArms(f: Axle, r: Axle, h: number) {
  const roll = rollPerG(f, r, h), front = moment(f, roll);
  return front / (front + moment(r, roll));
}
