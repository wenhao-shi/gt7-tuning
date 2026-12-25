import { GT3 } from "../../../library/index.ts";
import { G, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { axleGrip, slipUse } from "../../model/tyre.ts";
import { hardest, loadAt } from "./straight.ts";

const lf = WHEELBASE * (1 - REF.frontWeight), lr = WHEELBASE * REF.frontWeight, turn = GT3.body.value.yawInertia;

export interface Spot { t: number; x: number; y: number; /** 车头转过多少 rad */ psi: number; /** 前后轴的力，写在车身坐标里 N：朝前、朝左 */ f: [number, number]; r: [number, number] }

/**
 * 直着刹车，踩过了头，一根轴锁死。从车头歪了 tilt 开始，车接下来怎么走。
 * 还在滚的轴：朝前的力不变，侧向力按 [whole/brush] 随侧偏角长，上限按 [brake/circle] 扣掉刹车用的。
 * 锁死的轴：力的大小不变，方向永远和它自己的运动相反 [brake/slide]
 */
export function skid(beta: number, tilt: number, speed: number, seconds: number, dt = 0.002) {
  const { d, first } = hardest(beta), N = loadAt(d), X = { f: beta * REF.mass * G * d, r: (1 - beta) * REF.mass * G * d };
  const most = { f: axleGrip(TYRE, N.f, 0), r: axleGrip(TYRE, N.r, 0) };
  const force = (axle: "f" | "r", ahead: number, left: number): [number, number] => {
    const v = Math.max(Math.hypot(ahead, left), 1e-6);
    if (axle === first) return [(-most[axle] * ahead) / v, (-most[axle] * left) / v];
    const angle = Math.atan2(left, Math.abs(ahead)), side = Math.sqrt(Math.max(most[axle] ** 2 - X[axle] ** 2, 0));
    return [-X[axle] * Math.sign(ahead), -Math.sign(angle) * side * slipUse(TYRE, Math.abs(angle))];
  };
  let x = 0, y = 0, psi = tilt, vx = speed, vy = 0, spin = 0;
  const path: Spot[] = [];
  for (let t = 0; t <= seconds + 1e-9; t += dt) {
    const c = Math.cos(psi), s = Math.sin(psi), ahead = vx * c + vy * s, left = -vx * s + vy * c;
    const f = force("f", ahead, left + lf * spin), r = force("r", ahead, left - lr * spin);
    path.push({ t, x, y, psi, f, r });
    const X = f[0] + r[0], Y = f[1] + r[1];
    vx += ((X * c - Y * s) / REF.mass) * dt; vy += ((X * s + Y * c) / REF.mass) * dt;
    spin += ((lf * f[1] - lr * r[1]) / turn) * dt;
    x += vx * dt; y += vy * dt; psi += spin * dt;
  }
  return { first, d, path };
}
