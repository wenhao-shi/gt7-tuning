import { GT3 } from "../../../library/index.ts";
import { G, REF, TYRE, WHEELBASE } from "../../model/reference.ts";
import { axleGrip } from "../../model/tyre.ts";
import { pull } from "../tyre/index.ts";
import { hardest, loadAt } from "./straight.ts";

const lf = WHEELBASE * (1 - REF.frontWeight), lr = WHEELBASE * REF.frontWeight, turn = GT3.body.value.yawInertia;

const FULL = Math.tan(TYRE.full);

export interface Spot { t: number; x: number; y: number; /** 车头转过多少 rad */ psi: number; /** 前后轴的力，写在车身坐标里 N：朝前、朝左 */ f: [number, number]; r: [number, number]; /** 没先锁的那根轴，胎面一共送出多少 m */ roll: number; /** 它是不是也刹停了 */ stopped: boolean }

/**
 * [brake/loose] 刹车用掉 u 成时，车头每歪 1 弧度，还在滚的轮子多出多少侧向力，是 μN 的几倍。
 * 角度很小时合力就是刹车力，由 [tyre/any] 反过来得到轮子每送出 1 m 胎面多走几米；锁死的轮子是 1
 */
export function stiffness(u: number) {
  if (u < 1e-9) return 3 / FULL;
  const s = FULL * (1 - Math.cbrt(1 - u));
  return (u * (1 + s)) / s;
}

/**
 * 角度不小的时候：轮子和自己走的方向差 angle，又要刹出 u 成。朝后、朝侧面各出几成，胎面每送出 1 m 多走几米（s）。
 * 歪到连停转都给不出 u 成时，轮子就锁死，力正对着来路
 */
export function braked(angle: number, u: number) {
  if (Math.cos(angle) <= u) return { x: Math.cos(angle), y: Math.sin(angle), s: Infinity };
  const at = (s: number) => { const p = pull(s, (1 + s) * Math.tan(angle)); return { x: p.x, y: p.y, s }; };
  let lo = 0, hi = 1; // 轮子慢了几成，从照常滚到停住
  for (let i = 0; i < 40; i++) { const q = (lo + hi) / 2; if (at(q / (1 - q)).x < u) lo = q; else hi = q; }
  return at(lo / (1 - lo));
}

/**
 * 一根轴正要锁死的那一刻，还在滚的那根轴用掉了几成（use），还剩多少把车头扳回来的本事。
 * times：[brake/loose] 车头每歪 1 弧度它多出的侧向力 C，是锁死那根轴的摩擦力 F锁 的几倍。
 * bracket：[brake/yaw] 括号里的数，除以 F锁 和轴距。是正的，刚开始歪时往哪边转就由锁的是哪一头决定
 */
export function feather(beta: number, wet = 1) {
  const { d, use, first } = hardest(beta, wet), N = loadAt(d), roll = first === "f" ? "r" : "f", most = (a: "f" | "r") => wet * axleGrip(TYRE, N[a], 0);
  const times = (stiffness(use[roll]) * most(roll)) / most(first), arm = first === "f" ? [lr, lf] : [lf, lr];
  return { first, use: use[roll], times, bracket: (times * arm[0]! - arm[1]!) / WHEELBASE };
}

/**
 * 直着刹车，踩过了头，一根轴锁死。从车头歪了 tilt 开始，车接下来怎么走。
 * 还在滚的轴：制动器一直要它出这么多，侧向力由刷毛算 [tyre/any]；实在给不出，它也锁死。
 * 锁死的轴：力的大小不变，方向永远和它自己的运动相反 [brake/slide]。
 * 每一步先走半步，用半路上的力走完整步，印出来的数才和步长无关
 */
export function skid(beta: number, tilt: number, speed: number, seconds: number, dt = 0.002) {
  const { d, first, use } = hardest(beta), N = loadAt(d), most = { f: axleGrip(TYRE, N.f, 0), r: axleGrip(TYRE, N.r, 0) };
  const push = (axle: "f" | "r", ahead: number, left: number): { force: [number, number]; s: number } => {
    const v = Math.max(Math.hypot(ahead, left), 1e-6);
    if (axle === first) return { force: [(-most[axle] * ahead) / v, (-most[axle] * left) / v], s: Infinity };
    const { x, y, s } = braked(Math.atan2(Math.abs(left), Math.abs(ahead)), use[axle]);
    return { force: [-Math.sign(ahead) * most[axle] * x, -Math.sign(left) * most[axle] * y], s };
  };
  /** 状态是 x、y、psi、vx、vy、转得多快、胎面送出多少 */
  const change = ([, , psi, vx, vy, spin]: number[]) => {
    const c = Math.cos(psi!), s = Math.sin(psi!), ahead = vx! * c + vy! * s, left = -vx! * s + vy! * c;
    const f = push("f", ahead, left + lf * spin!), r = push("r", ahead, left - lr * spin!), X = f.force[0] + r.force[0], Y = f.force[1] + r.force[1], slow = first === "f" ? r.s : f.s;
    return { f: f.force, r: r.force, stopped: slow === Infinity, rate: [vx!, vy!, spin!, (X * c - Y * s) / REF.mass, (X * s + Y * c) / REF.mass, (lf * f.force[1] - lr * r.force[1]) / turn, ahead / (1 + slow)] };
  };
  const path: Spot[] = [];
  let now = [0, 0, tilt, speed, 0, 0, 0];
  for (let i = 0; i * dt <= seconds + 1e-9; i++) {
    const { f, r, stopped, rate } = change(now), half = change(now.map((v, j) => v + (rate[j]! * dt) / 2)).rate;
    path.push({ t: i * dt, x: now[0]!, y: now[1]!, psi: now[2]!, f, r, roll: now[6]!, stopped });
    now = now.map((v, j) => v + half[j]! * dt);
  }
  return { first, d, path };
}

/** 车头歪到 deg 度是第几秒，两步之间按直线补 */
export function reach(path: Spot[], deg: number) {
  const to = (deg * Math.PI) / 180, i = path.findIndex((p) => p.psi > to), a = path[i - 1]!, b = path[i]!;
  return a.t + ((to - a.psi) / (b.psi - a.psi)) * (b.t - a.t);
}
