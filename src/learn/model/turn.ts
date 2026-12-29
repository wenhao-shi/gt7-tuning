import type { Terms } from "./car.ts";
import type { At } from "./gap.ts";
import { G, WHEELBASE } from "./reference.ts";
import { slipUse } from "./tyre.ts";

/*
 * 匀速过弯的一刻：车头、前轮、四个车轮各斜多少，四个力合起来正好让车转这个弯。
 *
 * 力和加速度都按车身自己的方向分。车头比路线多转进弯里 nose，过弯的加速度就有一小份落在“往前”上：
 * - 往弯内的只剩 cos nose 份，左右少搬一点载荷
 * - 往前的那一份把载荷从前轴搬到后轴，像轻轻踩着油门
 * - 前轮斜着，外侧前轮的侧向力更大、往后歪，把车头往弯外拽，前轴要多出一份力
 * - 内侧轮离弯心近，走的方向比外侧轮斜得多，所以左右两个轮子的侧偏角不一样
 * 一根轴撑不撑得住，看它斜到最好的角度时。斜得更多，抓地多不了多少，要出的力却还在涨，所以最好的角度比整块滑动小一点。
 *
 * 轮子斜着有两半影响，可以各开各的，和引擎里关掉它们的办法一样：
 * - push：斜着滚的轮子往后拖，空气也往后拖，驱动轮要推回去。关掉时，由一只看不见的手顺着路线推，轮子不用推
 * - slant：车头和车轮斜着，上面四条都来自它。关掉时，车头和车轮顺着路线，只剩束角，每个轮子拖“侧向力 × sin 侧偏角”
 * 两半都关掉，就是轮子不用斜也有侧向力的小模型，束角也谈不上了。
 *
 * 做法是反复代入：猜一组角度和力，算四个轮子压着多少、要出多少，再改角度，直到不变。
 */

/** 问前轴时，后轮的侧偏角最多算到整块打滑的七成。和实验室的约定一样：前轴撑不撑得住，不指望后轮快滑走来帮忙 */
export const CALM = 0.7;
type Pair = { in: number; out: number };
/** 一个后轮两边：最多能往侧面、往前出多少，斜多少 */
export interface Driven { side: Pair; along: Pair; slip: Pair }
export interface Ways {
  /** 轮胎斜到多少 rad 整块滑动 */
  full: number;
  /** 哪根轴在推 */
  driven: "f" | "r";
  /** 一共推 P 时，内侧比外侧多推多少。不写就是左右各一半 */
  apart?: (P: number, wheels: Driven) => number;
  /** 轮子斜着的两半影响，各开没开 */
  push: boolean; slant: boolean;
  /** 沿着路线还在加速几个 g，刹车是负的。不写就是匀速 */
  ahead?: number;
  /** 斜着的两件大事里先放下一件，用来看各占多少：tug 是外侧前轮拽车头，lift 是载荷从前轴搬到后轴。both 是两件都放下。别的都照旧 */
  spare?: "tug" | "lift" | "both";
  /** 束角 rad，内束为正 */
  toe: Record<"f" | "r", number>;
}
/** 此刻一根轴 */
export interface AxleNow { /** 整根轴的侧偏角 rad */ slip: number; /** 要出多少侧向力，这个角度拿得出多少 N */ need: number; have: number; wheels: Pair; /** 每个轮子的侧偏角、往前推多少 */ each: Pair; fx: Pair }
export interface Now { nose: number; steer: number; push: number; apart: number; f: AxleNow; r: AxleNow; /** 四个轮子压着多少 */ N: { fi: number; fo: number; ri: number; ro: number }; /** 拿一个轮子问：压着 N 牛时，这一刻还能出多少侧向力 */ grip: Terms["grip"] }

const left = (most: number, along: number, fx: number) => (along > 0 ? (most / along) * Math.sqrt(Math.max(along ** 2 - fx ** 2, 0)) : 0);
/** 比要出的多，才算撑不住 */
const OVER = 1 + 1e-9;

/** base：载荷和抓地都讲细了、还没有让轮子斜着的小模型。返回“横向 n 个 g 时，问某根轴，四个轮子是什么样”；问 now 就是此刻真的什么样 */
export function turning(base: Terms, { car, radius: R }: At, wind: (n: number) => number, { full, driven, apart, push, slant, toe: set, ahead = 0, spare }: Ways) {
  const flat = !push && !slant, straight = !slant, toe = flat ? { f: 0, r: 0 } : set;
  const half = car.track / 2, a = WHEELBASE * (1 - car.frontWeight), b = WHEELBASE * car.frontWeight, moved: (n: number, extra?: number) => number = base.moved, share: typeof moved = base.share, weight: (axle: "f" | "r", n: number, back?: number) => number = base.weight, along = base.along ?? base.grip;
  const rubber = { ...car.tyre, full }, bite = (x: number) => (flat ? 1 : Math.sign(x) * slipUse(rubber, Math.abs(x)));
  /** 角度给定时用给定的；不给就照实：刚好够用，最多斜到 cap */
  type Fix = { f?: number; r?: number; capF?: number; capR?: number };
  let last = { f: 0.05, r: 0.05, P: 0, Yf: 0, d: 0, hand: 0 };
  function solve(n: number, fix: Fix): Now {
    const ma = car.mass * G * n, faster = car.mass * G * ahead;
    // hand 是那只看不见的手推多少
    let { f: af, r: ar, P, Yf, d, hand } = last, now!: Now;
    if (fix.f !== undefined) af = fix.f; if (fix.r !== undefined) ar = fix.r;
    for (let i = 0; i < 400; i++) {
      const air = push ? wind(n) : -hand;
      const nose = straight ? 0 : ar - Math.asin((b / R) * Math.cos(ar)), sin = Math.sin(nose), cos = Math.cos(nose);
      // 每个轮子走的方向；轮子自己的方向减去它，就是侧偏角
      const go = (x: number, y: number) => (straight ? 0 : Math.atan((x / R - sin) / (cos - y / R))), front = go(a, 0) + af, steer = straight ? 0 : front;
      const head = { fi: steer - toe.f, fo: steer + toe.f, ri: -toe.r, ro: toe.r }, slip = { fi: front - toe.f - go(a, half), fo: front + toe.f - go(a, -half), ri: ar + head.ri - (go(-b, half) - go(-b, 0)), ro: ar + head.ro - (go(-b, -half) - go(-b, 0)) };
      // 载荷：左右搬的只看往弯内的那一份，前后搬的看往前的那一份
      const m = n * cos - ahead * sin, back = (((spare && spare !== "tug" ? 0 : ma * sin) + faster * cos) * car.cgHeight) / WHEELBASE, all = moved(m, Yf - base.demand("f", m)), Wf = weight("f", n, back) - back, Wr = weight("r", n, back) + back, Df = Math.min(Math.max(share(m, Yf - base.demand("f", m)) * all, all - Wr / 2), Wf / 2), Dr = all - Df;
      const N = { fi: Wf / 2 - Df, fo: Wf / 2 + Df, ri: Wr / 2 - Dr, ro: Wr / 2 + Dr };
      const side = { fi: base.grip("f", "in", N.fi, m, Wf), fo: base.grip("f", "out", N.fo, m, Wf), ri: base.grip("r", "in", N.ri, m, Wr), ro: base.grip("r", "out", N.ro, m, Wr) }, long = { fi: along("f", "in", N.fi, m, Wf), fo: along("f", "out", N.fo, m, Wf), ri: along("r", "in", N.ri, m, Wr), ro: along("r", "out", N.ro, m, Wr) };
      const rear = driven === "r", D: Driven = rear ? { side: { in: side.ri, out: side.ro }, along: { in: long.ri, out: long.ro }, slip: { in: slip.ri, out: slip.ro } } : { side: { in: side.fi, out: side.fo }, along: { in: long.fi, out: long.fo }, slip: { in: slip.fi, out: slip.fo } };
      const want = apart?.(P, D) ?? 0, pull = { in: (P + d) / 2, out: (P - d) / 2 }, none = { in: 0, out: 0 }, fx = { f: rear ? none : pull, r: rear ? pull : none };
      const room = { fi: left(side.fi, long.fi, fx.f.in), fo: left(side.fo, long.fo, fx.f.out), ri: left(side.ri, long.ri, fx.r.in), ro: left(side.ro, long.ro, fx.r.out) };
      const have = { fi: room.fi * bite(slip.fi), fo: room.fo * bite(slip.fo), ri: room.ri * bite(slip.ri), ro: room.ro * bite(slip.ro) }, hf = have.fi + have.fo, hr = have.ri + have.ro;
      // 一根轴的侧向力按两个轮子拿得出的分。每 1 N 侧向力：往弯内多少、把车头往弯里转多少、往前多少。
      // 往前多少看力朝哪边歪；只算第一步时，看轮子斜着滚了多少
      const part = (x: number, i: number, o: number, sum: number, hi: number, ho: number, ti: number, to: number) => { const u = i / sum, v = o / sum; return { Y: u * Math.cos(hi) + v * Math.cos(ho), M: x * (u * Math.cos(hi) + v * Math.cos(ho)) + (spare && spare !== "lift" ? 0 : half) * (u * Math.sin(hi) - v * Math.sin(ho)), X: -u * Math.sin(ti) - v * Math.sin(to) }; };
      const drag = straight && push ? slip : head, F = part(a, have.fi, have.fo, hf, head.fi, head.fo, drag.fi, drag.fo), B = part(-b, have.ri, have.ro, hr, head.ri, head.ro, drag.ri, drag.ro);
      const [hi, ho, x, q] = rear ? [head.ri, head.ro, -b, fx.r] : [head.fi, head.fo, a, fx.f], pushY = q.in * Math.sin(hi) + q.out * Math.sin(ho), pushM = x * pushY - half * (q.in * Math.cos(hi) - q.out * Math.cos(ho)), pushX = q.in * Math.cos(hi) + q.out * Math.cos(ho);
      // 往弯内的合力、转动车头的力矩，两条凑出两根轴各要出多少
      const Y = ma * cos - faster * sin - air * sin - pushY, det = F.Y * B.M - B.Y * F.M, needF = (Y * B.M + pushM * B.Y) / det, needR = (-F.Y * pushM - F.M * Y) / det;
      const forth = F.X * needF + B.X * needR, toP = P + ma * sin + faster * cos + air * cos - forth - pushX, toHand = push || flat ? 0 : (F.Y * needF + B.Y * needR) * sin - forth * cos + faster, toYf = F.Y * needF + (rear ? 0 : pushY);
      const hold = (al: number, i: number, o: number, si: number, so: number, need: number, cap: number) => {
        const h = (x: number) => i * bite(si + x - al) + o * bite(so + x - al); if (h(cap) <= need) return cap;
        // 抓地随角度只涨不落，牛顿法加区间保护。steep 是抓地随角度涨多快
        const steep = (x: number) => (3 / full) * Math.max(1 - Math.abs(x) / full, 0) ** 2; let lo = -0.05, hi = cap, x = Math.min(Math.max(al, lo), hi);
        for (let j = 0; j < 40; j++) { const off = h(x) - need; if (off > 0) hi = x; else lo = x; if (Math.abs(off) < 1e-6) break; x -= off / (i * steep(si + x - al) + o * steep(so + x - al)); if (!(x > lo && x < hi)) x = (lo + hi) / 2; } return x;
      };
      const toF = fix.f ?? hold(af, room.fi, room.fo, slip.fi, slip.fo, needF, fix.capF ?? full), toR = fix.r ?? hold(ar, room.ri, room.ro, slip.ri, slip.ro, needR, fix.capR ?? full);
      now = { nose, steer, push: P, apart: d, N, f: { slip: af, need: needF, have: hf, wheels: { in: have.fi, out: have.fo }, each: { in: slip.fi, out: slip.fo }, fx: fx.f }, r: { slip: ar, need: needR, have: hr, wheels: { in: have.ri, out: have.ro }, each: { in: slip.ri, out: slip.ro }, fx: fx.r },
        grip: (axle, s, N) => { const w = axle === "f" ? { x: s === "in" ? slip.fi : slip.fo, fx: fx.f[s] } : { x: s === "in" ? slip.ri : slip.ro, fx: fx.r[s] }; const W = axle === "f" ? Wf : Wr; return left(base.grip(axle, s, N, m, W), along(axle, s, N, m, W), w.fx) * bite(w.x); } };
      const off = Math.abs(toP - P) + Math.abs(toYf - Yf) + Math.abs(want - d) + Math.abs(toHand - hand) + 1e5 * (Math.abs(toF - af) + Math.abs(toR - ar));
      if (off < 1e-3) break;
      const go1 = i < 40 ? 0.7 : 0.3; P += go1 * (toP - P); Yf += go1 * (toYf - Yf); d += go1 * (want - d); hand += go1 * (toHand - hand); af += go1 * (toF - af); ar += go1 * (toR - ar);
    }
    last = { f: af, r: ar, P, Yf, d, hand }; return now;
  }
  /** 用掉几成最少的那个角度，不超过整块滑动。用量在那附近是一条抛物线，取三点找顶，再在附近取一次 */
  function best(use: (al: number) => number): number {
    let x = full, w = 0.12 * full;
    for (let i = 0; i < 3; i++, w /= 3) {
      const hi = Math.min(x + w, full), mid = hi - w, lo = mid - w, h = use(hi), m = use(mid), l = use(lo), bend = l - 2 * m + h;
      x = Math.min(Math.max(bend > 0 ? mid + (w * (l - h)) / (2 * bend) : h < l ? hi : lo, 0.4 * full), full);
    }
    return x;
  }
  const used = (x: AxleNow) => x.need / x.have, known = new Map<string, Now>();
  function find(n: number, ask: "f" | "r" | "now"): Now {
    // 不问撑不撑得住，只看车此刻真的斜了多少、推了多少；撑不住的那根轴停在整块滑动
    if (ask === "now") return solve(n, {});
    // 不用斜着就有侧向力：抓地都拿得出来，没有哪个角度更好
    if (flat) return solve(n, { f: full, r: full });
    if (ask === "f") return solve(n, { f: best((f) => used(solve(n, { f, capR: CALM * full }).f)), capR: CALM * full });
    let f: number | undefined, capF = full, r = full;
    for (let i = 0; i < 3; i++) {
      r = best((x) => used(solve(n, { f, capF, r: x }).r));
      const was = f ?? capF; f = undefined; capF = full;
      // 斜到整块滑动还撑不住：先看最好的角度。那里撑得住，就在它以内照实找；也撑不住，就停在那里，不再往下滑
      if (used(solve(n, { r }).f) > OVER) { const x = best((x) => used(solve(n, { f: x, r }).f)); if (used(solve(n, { f: x, r }).f) > 1) f = x; else capF = x; }
      if (Math.abs((f ?? capF) - was) < 1e-4) break;
    }
    return solve(n, { f, capF, r });
  }
  return (n: number, ask: "f" | "r" | "now"): Now => { const key = `${ask}${n}`; let x = known.get(key); if (!x) known.set(key, (x = find(n, ask))); return x; };
}

/** 问哪根轴，就按那一刻的样子给出小模型的各项 */
export function turned(base: Terms, state: ReturnType<typeof turning>): Omit<Terms, "along"> {
  const load = (n: number, axle: "f" | "r") => { const { N } = state(n, axle); return axle === "f" ? { W: N.fi + N.fo, D: (N.fo - N.fi) / 2 } : { W: N.ri + N.ro, D: (N.ro - N.ri) / 2 }; };
  // 快要侧翻时没有答案，不问
  const tips = (n: number) => base.moved(n) * 2 >= base.weight("f", n) + base.weight("r", n), D = (n: number) => (tips(n) ? { f: base.share(n) * base.moved(n), r: (1 - base.share(n)) * base.moved(n) } : { f: load(n, "f").D, r: load(n, "r").D });
  return {
    weight: (axle, n) => (tips(n) ? base.weight(axle, n) : load(n, axle).W), demand: (axle, n) => state(n, axle)[axle].need, grip: (axle, side, N, n) => state(n, axle).grip(axle, side, N, n),
    moved: (n) => { const { f, r } = D(n); return f + r; }, share: (n) => { const { f, r } = D(n); return f + r ? f / (f + r) : base.share(n); },
  };
}
