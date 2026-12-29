import { AIR_DENSITY, G, type Axle, type CarModel, type Four } from "./model.ts";
import { FLOOR_RATE } from "./bump.ts";
import { rates, UNSPRUNG_HEIGHT } from "./rates.ts";

/*
 * 车身此刻停在哪：前后底板多高、侧倾多少、每个车轮收了多少、压得多重。
 *
 * 每一刻都当作已经停稳（准稳态），所以减振器不出力，也不会影响平衡表。力是这样平衡的：
 * - 上下：两侧弹簧和缓冲块多出的力 = 下压力 + 刹车或加速压过来的重量 − 底板碰地撑住的力
 * - 侧倾：弹簧、缓冲块、防倾杆扳回来的力矩 = 离心力 × 重心高 − 摆臂直接传走的力矩 + 车身倒向一侧后重力的力矩
 * - 每个车轮：地面顶它的力 = 弹簧、缓冲块、防倾杆压它的力 + 沿摆臂直接传过来的那一份 + 簧下部分自己的离心力搬过来的那一份
 * - 摆臂传走多少，看这根轴真正的侧向力：侧向力 × 侧倾中心高。车头转得越来越快或越来越慢、左右后轮推得不一样，都会在前后轴之间搬走一点侧向力，
 *   摆臂传走的跟着变，剩给弹簧和防倾杆的也跟着变。搬走多少由 wheels.ts 解出来，再交给这里
 * 轮胎本身也会被压扁，所以车身比只算弹簧时多沉一点、多倾一点。下压力取车身此刻的高度，高度又取决于下压力，两者一起解。
 *
 * 过颠簸的模型（bump.ts）停稳以后是同一组平衡，由 assembly/cornering.test.ts 逐个核对。
 *
 * 简化：没有抗点头、抗抬头的几何（连杆的销轴都是水平的），重心高和侧倾中心高取静止时的值。
 */
export interface Stance {
  /** 车身侧倾 rad，向外侧（右）为正 */
  roll: number;
  /** 前、后底板比静止时高多少 m */
  zf: number; zr: number;
  /** 左前、右前、左后、右后：接地力 N，车轮相对车身收了多少 m */
  load: Four;
  travel: Four;
  /** 前、后轴被空气压了多少 N，底板碰地撑住了多少 N */
  downF: number; downR: number; floorF: number; floorR: number;
}

/** 解好的车身，多记一份这个高度下的气动面积：下一次从这里接着找，不用重算 */
export interface Settled extends Stance { air: ReturnType<CarModel["aero"]["areas"]>; /** 用整条受力曲线反复找出来的，下次直接接着找 */ hard: boolean; /** 没有找到停得住的位置，不能拿它当下一次的起点 */ lost: boolean }

/** 算到多准：车身高度 m、力 N */
const EPS_Z = 1e-9, EPS_N = 1e-5;
/** 求斜率时挪动多少 m */
const H = 1e-6;
/**
 * 离整车侧翻、离一根轴完全悬空还差这么多就停住。只有推算“还能加快多少倍”时才会遇到，真要翻的车没有停得住的位置。
 */
const SHORT = 0.985;

function build(car: CarModel) {
  const { body, axle, tyre, aero } = car, { mass, arm, staticCompression } = rates(car), w = body.track, half = w / 2, kt = tyre.verticalRate;
  const of = (a: Axle) => {
    const { spring, bar, bumpStop, motionRatio: mr, barTravel, rollCenter, rideHeight } = axle[a], x0 = staticCompression[a], f0 = spring(x0);
    /** 车轮收了 t：弹簧和缓冲块在车轮处比静止时多出多少力。弹簧完全伸开后力是 0，不会往回拉 */
    const wheel = (t: number) => (spring(Math.max(x0 + t / mr, 0)) - f0 + bumpStop(t / mr)) / mr;
    /** 右轮比左轮多收了 d：防倾杆把右轮往下压、把左轮往上提多少 */
    const twist = (d: number) => (2 * bar((barTravel * d) / w) * barTravel) / w;
    const kw = (wheel(H) - wheel(-H)) / (2 * H), kb = (twist(H) - twist(-H)) / (2 * H), ke = kw + 2 * kb;
    // 受力规律在这个范围里是直线，就能一步算出来，不用反复试。每 0.5 mm 核对一次
    const straight = (law: (x: number) => number, k: number, sign: number) => {
      let x = 0;
      for (let next = 5e-4; next <= 0.08 && Math.abs(law(sign * next) - k * sign * next) < 1e-6 * (1 + k * next); next += 5e-4) x = next;
      return x;
    };
    return {
      // perN：这根轴每 1 N 侧向力，沿摆臂在左右之间搬走多少载荷；geo：簧下部分自己的离心力另外搬走的，每 1 m/s²
      wheel, twist, ride: rideHeight, static: (mass[a] * G) / 2, perN: rollCenter / w, geo: (2 * body.unsprung * (UNSPRUNG_HEIGHT - rollCenter)) / w, slack: f0 / mr, kw, ke,
      lo: -straight(wheel, kw, -1), hi: straight(wheel, kw, 1), bar: Math.min(straight(twist, kb, 1), straight(twist, kb, -1)),
      /** 整根轴每多压 1 N，底板沉多少；左右两侧每多差 1 N 弹力，对应的行程加轮胎压缩 */
      sink: 1 / (2 * kw) + 1 / (2 * kt), K: 1 / (1 / ke + 1 / kt),
    };
  };
  const F = of("f"), R = of("r"), pitch = (body.mass * body.cgHeight) / body.wheelbase, side = body.mass * arm, tall = body.mass * body.cgHeight;
  /** 弹簧和防倾杆还在直线范围里时，整车的侧倾刚度，已经扣掉车身倒向一侧后重力帮的倒忙 */
  const stiff = ((F.K + R.K) * w * w) / 2 - side * G;
  const at = (zf: number, zr: number) => aero.areas(Math.max(F.ride + zf, 0), Math.max(R.ride + zr, 0));
  // 下压力对高度的变化率，在默认车速附近的高度取一次，只用来加快收敛
  const mid = at(-0.01, -0.015), mf = at(-0.009, -0.015), mr = at(-0.01, -0.014);
  const slopes = [mf.f - mid.f, mr.f - mid.f, mf.r - mid.r, mr.r - mid.r].map((x) => x * 1e3);
  const ff = (mf.f - mid.f) * 1e3 * F.sink, fr = (mr.f - mid.f) * 1e3 * F.sink, rf = (mf.r - mid.r) * 1e3 * R.sink, rr = (mr.r - mid.r) * 1e3 * R.sink;
  /** 加速、刹车让前轴轻多少 N。车轮自己的重量总是压着地，所以一根轴最多轻到弹簧几乎完全伸开 */
  const moved = (ax: number, df: number, dr: number) => Math.min(Math.max(pitch * ax, -SHORT * (2 * R.slack + dr)), SHORT * (2 * F.slack + df));

  /** search 的草稿纸：一个弯要解几千次，不每次都新开数组。车轮按左前、右前、左后、右后，轴按前、后 */
  const X = [F, R], z = [0, 0], t = [0, 0, 0, 0], n = [0, 0, 0, 0], down = [0, 0], held = [0, 0], push = [0, 0, 0, 0], twist = [0, 0], up = [0, 0], grip = [0, 0, 0, 0], miss = [0, 0, 0, 0];
  const own = [0, 0, 0, 0], byZ = [0, 0, 0, 0], byRoll = [0, 0, 0, 0], m = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], go: [number, number, number] = [0, 0, 0];
  /** 这根轴的弹簧、防倾杆都还在直线范围里，两个车轮都着地，底板没碰地。u、s 是行程里左右一起的和相反的，n、t 是载荷的 */
  const inside = (x: typeof F, u: number, s: number, n: number, t: number, z: number) =>
    u - Math.abs(s) > x.lo && u + Math.abs(s) < x.hi && Math.abs(2 * s) < x.bar && n > Math.abs(t) && x.ride + z > 0;
  /** 同一刻要试好几种侧向力，上下和点头都一样，只解一次 */
  let seen = { v2: NaN, ax: NaN, zf: 0, zr: 0, air: at(0, 0), shift: 0, close: false };
  const heave = (v2: number, ax: number, near?: Settled, eps = EPS_Z) => {
    if (seen.v2 === v2 && seen.ax === ax) return seen;
    const q = 0.5 * AIR_DENSITY * v2, a = 1 + q * ff, b = q * fr, c = q * rf, d = 1 + q * rr, det = a * d - b * c;
    let zf = near?.zf ?? 0, zr = near?.zr ?? 0, air = near?.air ?? at(zf, zr), shift = 0, close = false;
    for (let i = 0; i < 40 && !close; i++) {
      shift = moved(ax, q * air.f, q * air.r);
      const ef = -F.sink * (q * air.f - shift) - zf, er = -R.sink * (q * air.r + shift) - zr;
      close = Math.abs(ef) < eps && Math.abs(er) < eps;
      if (close) break;
      zf += (d * ef - b * er) / det; zr += (a * er - c * ef) / det;
      air = at(zf, zr);
    }
    return (seen = { v2, ax, zf, zr, air, shift, close });
  };

  /**
   * v2 车速的平方，ax 纵向、ay 横向加速度 m/s²，都沿车身自己的方向量；yf、yr 前、后轴真正的侧向力 N，也垂直于车身。
   * 空气阻力当作贴着地面往后拉，不让车点头：前后下压力是在车轮下面量的，已经把它算进去了
   */
  return (v2: number, ax: number, ay: number, yf: number, yr: number, near?: Settled, eps = EPS_Z): Settled => {
    // 每根轴不经过弹簧、直接搬到外侧的载荷；剩下的力矩由弹簧和防倾杆扛
    const gf = F.perN * yf + F.geo * ay, gr = R.perN * yr + R.geo * ay, lever = tall * ay - (gf + gr) * w;
    if (near?.hard) { const next = search(v2, ax, ay, [gf, gr], lever, near.zf, near.zr, near.roll, near, eps); if (!next.lost) return next; near = undefined; }
    const q = 0.5 * AIR_DENSITY * v2, { zf, zr, air, shift, close } = heave(v2, ax, near, eps);
    const pf = q * air.f - shift, pr = q * air.r + shift, roll = (lever + ((gf * F.K + gr * R.K) * w) / kt) / stiff, lean = roll * half;
    // 每根轴分成两份：左右一起压的，和左右相反的
    const ef = (lean - gf / kt) * F.K, er = (lean - gr / kt) * R.K;
    const uf = pf / (2 * F.kw), ur = pr / (2 * R.kw), df = ef / F.ke, dr = er / R.ke, nf = F.static + pf / 2, nr = R.static + pr / 2, tf = ef + gf, tr = er + gr;
    if (close && Math.abs(tf + tr) < SHORT * (nf + nr) && inside(F, uf, df, nf, tf, zf) && inside(R, ur, dr, nr, tr, zr))
      return { roll, zf, zr, load: [nf - tf, nf + tf, nr - tr, nr + tr], travel: [uf - df, uf + df, ur - dr, ur + dr], downF: q * air.f, downR: q * air.r, floorF: 0, floorR: 0, air, hard: false, lost: false };
    // 上面没算稳时，高度可能飞到几米高。从那里开始找，弹簧全伸开、没有力，会越找越高；所以最高从静止时的高度开始
    const from = close ? Infinity : 0;
    return search(v2, ax, ay, [gf, gr], lever, Math.min(zf, from), Math.min(zr, from), roll, undefined, eps);
  };

  /**
   * 有车轮碰到缓冲块、离地、弹簧完全伸开，或者底板碰地：用整条受力曲线，拿牛顿法找平衡。
   * arms：前后轴各有多少载荷沿摆臂搬走 N；lever：离心力的力矩减去摆臂传走的 N·m
   */
  function search(v2: number, ax: number, ay: number, arms: readonly [number, number], lever: number, zf: number, zr: number, roll: number, near: Settled | undefined, eps: number): Settled {
    const q = 0.5 * AIR_DENSITY * v2, enough = Math.max(EPS_N, eps * 1e5);
    z[0] = Math.max(zf, -F.ride); z[1] = Math.max(zr, -R.ride);
    roll = Math.min(Math.max(roll, -0.05), 0.05);
    for (let k = 0; k < 4; k++) t[k] = ((k % 2 ? 1 : -1) * roll * w) / 4 - z[k >> 1] / 2;
    if (near) { z[0] = near.zf; z[1] = near.zr; roll = near.roll; for (let k = 0; k < 4; k++) t[k] = near.travel[k]; }
    let stopped = false, lost = true, air = near?.air ?? at(z[0], z[1]);
    for (let i = 0; i < (near ? 30 : 100); i++) {
      if (i) air = at(z[0], z[1]);
      for (let a = 0; a < 2; a++) held[a] = FLOOR_RATE * Math.max(-(X[a].ride + z[a]), 0);
      down[0] = q * air.f; down[1] = q * air.r;
      const move = moved(ax, down[0], down[1]);
      // 再快就要整车侧翻时，横向力停在翻之前
      const tip = Math.max((SHORT * (2 * F.static + 2 * R.static + down[0] + down[1] - held[0] - held[1]) * half - side * G * roll) / tall, 0);
      const tipping = (stopped = ay > tip), part = tipping ? tip / ay : 1, partBy = tipping && tip > 0 ? (-side * G) / tall / ay : 0;
      // 每个车轮的接地力，离地时先留着负数
      for (let k = 0; k < 4; k++) n[k] = X[k >> 1].static - kt * (t[k] + z[k >> 1] + (k % 2 ? -half : half) * roll);
      // 停得住就至少有一个内侧轮、每根轴至少有一个轮子着地。试算到全部离地时，这一步把最接近地面的那个当作粘在地上，否则没有东西拦住车身
      const flat = n[0] <= 0 && n[2] <= 0, stuck0 = flat && n[0] >= n[2], stuck2 = flat && n[0] < n[2], stuck1 = n[0] <= 0 && n[1] <= 0, stuck3 = n[2] <= 0 && n[3] <= 0;
      grip[0] = n[0] > 0 || stuck0 ? kt : 0; grip[1] = n[1] > 0 || stuck1 ? kt : 0; grip[2] = n[2] > 0 || stuck2 ? kt : 0; grip[3] = n[3] > 0 || stuck3 ? kt : 0;
      // 先只看还差多少：每个车轮的接地力和悬挂压下来的力，每根轴的上下，整车的侧倾
      let off = 0, lean = lever * part + side * G * roll;
      for (let a = 0; a < 2; a++) {
        const x = X[a], l = 2 * a, r = l + 1, geo = arms[a] * part;
        if (!grip[l]) n[l] = 0; if (!grip[r]) n[r] = 0;
        const sl = (push[l] = x.wheel(t[l])), sr = (push[r] = x.wheel(t[r])), bar = (twist[a] = x.twist(t[r] - t[l])), torque = w * ((sr - sl) / 2 + bar);
        miss[l] = n[l] - (x.static + sl - bar - geo); miss[r] = n[r] - (x.static + sr + bar + geo);
        up[a] = down[a] + (a ? move : -move) - sl - sr - held[a]; lean -= torque;
        off = Math.max(off, Math.abs(miss[l]), Math.abs(miss[r]), Math.abs(up[a]));
      }
      off = Math.max(off, Math.abs(lean) / w);
      if (off < enough && Math.min(n[0], n[1], n[2], n[3]) >= 0) { lost = false; break; }
      // 三个方程：前轴上下、后轴上下、侧倾。每行是对 前高度、后高度、侧倾 的变化率，最后一列是还差多少
      const [f, b, s] = m;
      // 下压力随高度变多少：离上次的答案很近时，用附近高度的就够准
      if (near && i < 6) { f[0] = -q * slopes[0]; f[1] = -q * slopes[1]; b[0] = -q * slopes[2]; b[1] = -q * slopes[3]; }
      else {
        const airF = at(z[0] + 1e-5, z[1]), airR = at(z[0], z[1] + 1e-5);
        f[0] = (-q * (airF.f - air.f)) / 1e-5; f[1] = (-q * (airR.f - air.f)) / 1e-5; b[0] = (-q * (airF.r - air.r)) / 1e-5; b[1] = (-q * (airR.r - air.r)) / 1e-5;
      }
      f[2] = 0; f[3] = up[0]; b[2] = 0; b[3] = up[1];
      s[0] = 0; s[1] = 0; s[2] = -lever * partBy - side * G; s[3] = lean;
      for (let a = 0; a < 2; a++) {
        const x = X[a], row = m[a], l = 2 * a, r = l + 1, geoBy = arms[a] * partBy, kl = Math.max((x.wheel(t[l] + H) - push[l]) / H, 1), kr = Math.max((x.wheel(t[r] + H) - push[r]) / H, 1), kb = (x.twist(t[r] - t[l] + H) - twist[a]) / H;
        // 先按车身不动，求出车轮自己该挪多少（own），以及车身每动一点它跟着挪多少
        const A = grip[l] + kl + kb, D = grip[r] + kr + kb, e = A * D - kb * kb, rl = -grip[l] * half + geoBy, rr = grip[r] * half - geoBy;
        const ownL = (own[l] = (D * miss[l] + kb * miss[r]) / e), ownR = (own[r] = (kb * miss[l] + A * miss[r]) / e);
        const zL = (byZ[l] = -(D * grip[l] + kb * grip[r]) / e), zR = (byZ[r] = -(kb * grip[l] + A * grip[r]) / e), rL = (byRoll[l] = (D * rl + kb * rr) / e), rR = (byRoll[r] = (kb * rl + A * rr) / e);
        const ml = -w * (kl / 2 + kb), mr = w * (kr / 2 + kb);
        row[a] += kl * zL + kr * zR - (held[a] > 0 ? FLOOR_RATE : 0); row[2] += kl * rL + kr * rR; row[3] -= kl * ownL + kr * ownR;
        s[a] += ml * zL + mr * zR; s[2] += ml * rL + mr * rR; s[3] -= ml * ownL + mr * ownR;
      }
      solve3(m, go);
      const x = go[0], y = go[1], p = go[2];
      // 一步最多挪 2 cm。转不出来的时候步子减半，免得在两种状态之间来回跳
      const step = Math.min(i < 30 ? 1 : 0.5, 0.02 / Math.max(Math.abs(x), Math.abs(y), Math.abs(p * w), 1e-12));
      z[0] += step * x; z[1] += step * y; roll += step * p;
      for (let k = 0; k < 4; k++) t[k] += step * (own[k] + byZ[k] * (k < 2 ? x : y) + byRoll[k] * p);
    }
    // 又回到直线范围里了：下次可以一步算出来
    let plain = !stopped;
    for (let a = 0; a < 2; a++) { const x = X[a], l = 2 * a, r = l + 1; plain &&= Math.min(t[l], t[r]) > x.lo && Math.max(t[l], t[r]) < x.hi && Math.abs(t[r] - t[l]) < x.bar && n[l] > 0 && n[r] > 0 && x.ride + z[a] > 0; }
    return { roll, zf: z[0], zr: z[1], load: [n[0], n[1], n[2], n[3]], travel: [t[0], t[1], t[2], t[3]], downF: down[0], downR: down[1], floorF: held[0], floorR: held[1], air, hard: !plain, lost };
  }
}
/** 三元一次方程组，选主元。m 会被改掉，答案写进 out */
function solve3(m: number[][], out: [number, number, number]): void {
  for (let c = 0; c < 2; c++) {
    let best = c;
    for (let r = c + 1; r < 3; r++) if (Math.abs(m[r][c]) > Math.abs(m[best][c])) best = r;
    const top = m[best]; m[best] = m[c]; m[c] = top;
    for (let r = c + 1; r < 3; r++) { const row = m[r], k = row[c] / top[c]; for (let j = c; j < 4; j++) row[j] -= k * top[j]; }
  }
  const [a, b, c] = m;
  out[2] = c[3] / c[2]; out[1] = (b[3] - b[2] * out[2]) / b[1]; out[0] = (a[3] - a[2] * out[2] - a[1] * out[1]) / a[0];
}

const cache = new WeakMap<CarModel, ReturnType<typeof build>>();
/** 给一辆车，返回“车身自己的加速度、前后轴的侧向力是这样时，车身停在哪”。同一辆车只准备一次。只给 wheels.ts 用 */
export function bodyOf(car: CarModel) {
  let s = cache.get(car);
  if (!s) cache.set(car, (s = build(car)));
  return s;
}
/**
 * 给一辆车，返回“以这样的车速和加速度行驶时，车身停在哪”，车头当作正对着路线。
 * extra：前轴的侧向力比按重量分的多多少 N，后轴就少多少。直线行驶是 0；过弯时，车头转得不快不慢、左右后轮推得一样、又没有束角，才是 0；
 * 别的时候漏了它，摆臂传走的载荷就不对。真的过弯，车头还会偏离路线几度。所以过弯时不要自己填，用 tyresOf 解好的 stance
 */
export function stanceOf(car: CarModel) {
  const solve = bodyOf(car), { mass, frontWeight } = car.body;
  return (v2: number, ax: number, ay: number, extra = 0): Stance => solve(v2, ax, ay, frontWeight * mass * ay + extra, (1 - frontWeight) * mass * ay - extra);
}
