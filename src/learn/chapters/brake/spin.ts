import { GT3 } from "../../../library/index.ts";
import { G, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { axleGrip, slipUse } from "../../model/tyre.ts";
import { pull } from "../tyre/index.ts";
import { hardest, loadAt } from "./straight.ts";

const lf = WHEELBASE * (1 - REF.frontWeight), lr = WHEELBASE * REF.frontWeight, turn = GT3.body.value.yawInertia;

export interface Spot { t: number; x: number; y: number; /** 车头转过多少 rad */ psi: number; /** 前后轴的力，写在车身坐标里 N：朝前、朝左 */ f: [number, number]; r: [number, number] }

/**
 * 刹车用掉 u 成时，歪一点点能推回来的力，是不刹车时的几成。照 tyre 那一章的刷毛直接算，不用 [brake/loose] 的根号：
 * 轮子转慢一份 s，刷毛朝后错开 s、朝旁边错开 (1+s)·tan ψ，先找出刚好刹出 u 的那个 s。只用来说明那条近似差多少
 */
export function quick(u: number, psi = 1e-5) {
  let lo = 0, hi = 1;
  for (let i = 0; i < 60; i++) { const s = (lo + hi) / 2; if (-pull(-s, (1 + s) * Math.tan(psi)).x < u) lo = s; else hi = s; }
  return pull(-hi, (1 + hi) * Math.tan(psi)).y / pull(0, Math.tan(psi)).y;
}

/**
 * 一根轴正要锁死的那一刻，还在滚的那根轴用掉了几成（use），还剩多少把车头扳回来的本事。
 * times：[brake/loose] 车头每歪 1 弧度它多出的侧向力 C，是锁死那根轴的摩擦力 F锁 的几倍。
 * bracket：[brake/yaw] 括号里的数，除以 F锁 和轴距。是正的，往哪边转才由锁的是哪一头决定
 */
export function feather(beta: number, wet = 1) {
  const { d, use, first } = hardest(beta, wet), N = loadAt(d), roll = first === "f" ? "r" : "f", most = (a: "f" | "r") => wet * axleGrip(TYRE, N[a], 0);
  const times = ((3 / TYRE.full) * Math.sqrt(Math.max(most(roll) ** 2 * (1 - use[roll] ** 2), 0))) / most(first), arm = first === "f" ? [lr, lf] : [lf, lr];
  return { first, use: use[roll], times, bracket: (times * arm[0]! - arm[1]!) / WHEELBASE };
}

/**
 * 直着刹车，踩过了头，一根轴锁死。从车头歪了 tilt 开始，车接下来怎么走。
 * 还在滚的轴：朝前的力不变，侧向力按 [whole/brush] 随侧偏角长，上限按 [tyre/side] 扣掉刹车用的。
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
