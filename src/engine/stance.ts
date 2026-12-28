import { AIR_DENSITY, G, type Axle, type CarModel, type Four } from "./model.ts";
import { FLOOR_RATE } from "./bump.ts";
import { rates } from "./rates.ts";

/*
 * 车身此刻停在哪：前后底板多高、侧倾多少、每个车轮收了多少、压得多重。
 *
 * 每一刻都当作已经停稳（准稳态），所以减振器不出力，也不会影响平衡表。力是这样平衡的：
 * - 上下：两侧弹簧和缓冲块多出的力 = 下压力 + 刹车或加速压过来的重量 − 底板碰地撑住的力
 * - 侧倾：弹簧、缓冲块、防倾杆扳回来的力矩 = 离心力 × 重心高 − 摆臂直接传走的力矩 + 车身倒向一侧后重力的力矩
 * - 每个车轮：地面顶它的力 = 弹簧、缓冲块、防倾杆压它的力 + 沿摆臂直接传过来的那一份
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
      // geo：侧向力按重量分时，每 1 m/s² 沿摆臂搬走多少载荷 N；perN：这根轴每多 1 N 侧向力，再多搬多少
      wheel, twist, ride: rideHeight, static: (mass[a] * G) / 2, geo: (mass[a] * rollCenter) / w, perN: rollCenter / w, slack: f0 / mr, kw, ke,
      lo: -straight(wheel, kw, -1), hi: straight(wheel, kw, 1), bar: Math.min(straight(twist, kb, 1), straight(twist, kb, -1)),
      /** 整根轴每多压 1 N，底板沉多少；左右两侧每多差 1 N 弹力，对应的行程加轮胎压缩 */
      sink: 1 / (2 * kw) + 1 / (2 * kt), K: 1 / (1 / ke + 1 / kt),
    };
  };
  const F = of("f"), R = of("r"), pitch = (body.mass * body.cgHeight) / body.wheelbase, side = body.mass * arm, tall = body.mass * body.cgHeight;
  /** 每 1 m/s² 横向加速度侧倾多少，弹簧和防倾杆还在直线范围里时 */
  const stiff = ((F.K + R.K) * w * w) / 2 - side * G, rollPer = (side + ((F.geo * F.K + R.geo * R.K) * w) / kt) / stiff;
  /** 前轴每多出 1 N、后轴少出 1 N，摆臂多传走多少力矩 N·m；侧倾因此变多少 */
  const swap = (F.perN - R.perN) * w, rollSwap = (((F.perN * F.K - R.perN * R.K) * w) / kt - swap) / stiff;
  const at = (zf: number, zr: number) => aero.areas(Math.max(F.ride + zf, 0), Math.max(R.ride + zr, 0));
  // 下压力对高度的变化率，在默认车速附近的高度取一次，只用来加快收敛
  const mid = at(-0.01, -0.015), mf = at(-0.009, -0.015), mr = at(-0.01, -0.014);
  const ff = (mf.f - mid.f) * 1e3 * F.sink, fr = (mr.f - mid.f) * 1e3 * F.sink, rf = (mf.r - mid.r) * 1e3 * R.sink, rr = (mr.r - mid.r) * 1e3 * R.sink;
  /** 加速、刹车让前轴轻多少 N。车轮自己的重量总是压着地，所以一根轴最多轻到弹簧几乎完全伸开 */
  const moved = (ax: number, df: number, dr: number) => Math.min(Math.max(pitch * ax, -SHORT * (2 * R.slack + dr)), SHORT * (2 * F.slack + df));

  /** 这一刻第一次反复找到的平衡。同一刻再换侧向力，车身只挪一点点，从这里接着找 */
  let found: { v2: number; ax: number; ay: number; at?: Stance } = { v2: NaN, ax: NaN, ay: NaN };
  /** 这根轴的弹簧、防倾杆都还在直线范围里，两个车轮都着地，底板没碰地。u、s 是行程里左右一起的和相反的，n、t 是载荷的 */
  const inside = (x: typeof F, u: number, s: number, n: number, t: number, z: number) =>
    u - Math.abs(s) > x.lo && u + Math.abs(s) < x.hi && Math.abs(2 * s) < x.bar && n > Math.abs(t) && x.ride + z > 0;
  /** 同一刻要试好几种侧向力，上下和点头都一样，只解一次 */
  let seen = { v2: NaN, ax: NaN, zf: 0, zr: 0, air: at(0, 0), shift: 0, close: false };
  const heave = (v2: number, ax: number) => {
    if (seen.v2 === v2 && seen.ax === ax) return seen;
    const q = 0.5 * AIR_DENSITY * v2, a = 1 + q * ff, b = q * fr, c = q * rf, d = 1 + q * rr, det = a * d - b * c;
    let zf = 0, zr = 0, air = at(0, 0), shift = 0, close = false;
    for (let i = 0; i < 40 && !close; i++) {
      shift = moved(ax, q * air.f, q * air.r);
      const ef = -F.sink * (q * air.f - shift) - zf, er = -R.sink * (q * air.r + shift) - zr;
      close = Math.abs(ef) < EPS_Z && Math.abs(er) < EPS_Z;
      if (close) break;
      zf += (d * ef - b * er) / det; zr += (a * er - c * ef) / det;
      air = at(zf, zr);
    }
    return (seen = { v2, ax, zf, zr, air, shift, close });
  };

  /**
   * v2 车速的平方，ax 纵向、ay 横向加速度 m/s²。
   * extra：前轴的侧向力比按重量分的多多少 N，后轴就少多少。直线行驶、车头转得不快不慢而且左右后轮推得一样时是 0；
   * 别的时候漏了它，摆臂传走的载荷就不对。过弯时不要自己填，用 tyresOf 解好的 stance
   */
  return (v2: number, ax: number, ay: number, extra = 0): Stance => {
    const q = 0.5 * AIR_DENSITY * v2, { zf, zr, air, shift, close } = heave(v2, ax);
    const pf = q * air.f - shift, pr = q * air.r + shift, roll = rollPer * ay + rollSwap * extra, lean = roll * half;
    // 每根轴分成两份：左右一起压的，和左右相反的
    const gf = F.geo * ay + F.perN * extra, gr = R.geo * ay - R.perN * extra, ef = (lean - gf / kt) * F.K, er = (lean - gr / kt) * R.K;
    const uf = pf / (2 * F.kw), ur = pr / (2 * R.kw), df = ef / F.ke, dr = er / R.ke, nf = F.static + pf / 2, nr = R.static + pr / 2, tf = ef + gf, tr = er + gr;
    if (close && Math.abs(tf + tr) < SHORT * (nf + nr) && inside(F, uf, df, nf, tf, zf) && inside(R, ur, dr, nr, tr, zr))
      return { roll, zf, zr, load: [nf - tf, nf + tf, nr - tr, nr + tr], travel: [uf - df, uf + df, ur - dr, ur + dr], downF: q * air.f, downR: q * air.r, floorF: 0, floorR: 0 };
    return search(v2, ax, ay, [gf, gr], side * ay - swap * extra, zf, zr, roll);
  };

  /**
   * 有车轮碰到缓冲块、离地、弹簧完全伸开，或者底板碰地：用整条受力曲线，拿牛顿法找平衡。
   * arms：前后轴各有多少载荷沿摆臂搬走 N；lever：离心力的力矩减去摆臂传走的 N·m
   */
  function search(v2: number, ax: number, ay: number, arms: readonly [number, number], lever: number, zf: number, zr: number, roll: number): Stance {
    const q = 0.5 * AIR_DENSITY * v2, near = found.v2 === v2 && found.ax === ax && found.ay === ay ? found.at : undefined;
    const X = [F, R], z = [Math.max(zf, -F.ride), Math.max(zr, -R.ride)], t = [0, 0, 0, 0], n = [0, 0, 0, 0], down = [0, 0], held = [0, 0], tilt = [0, 0];
    roll = Math.min(Math.max(roll, -0.05), 0.05);
    for (let k = 0; k < 4; k++) t[k] = ((k % 2 ? 1 : -1) * roll * w) / 4 - z[k >> 1] / 2;
    if (near) { z[0] = near.zf; z[1] = near.zr; roll = near.roll; for (let k = 0; k < 4; k++) t[k] = near.travel[k]; }
    for (let i = 0; i < 100; i++) {
      const air = at(z[0], z[1]), airF = at(z[0] + 1e-5, z[1]), airR = at(z[0], z[1] + 1e-5);
      for (let a = 0; a < 2; a++) held[a] = FLOOR_RATE * Math.max(-(X[a].ride + z[a]), 0);
      down[0] = q * air.f; down[1] = q * air.r;
      const move = moved(ax, down[0], down[1]);
      // 再快就要整车侧翻时，横向力停在翻之前
      const tip = Math.max((SHORT * (2 * F.static + 2 * R.static + down[0] + down[1] - held[0] - held[1]) * half - side * G * roll) / tall, 0);
      const tipping = ay > tip, part = tipping ? tip / ay : 1, partBy = tipping && tip > 0 ? (-side * G) / tall / ay : 0;
      // 三个方程：前轴上下、后轴上下、侧倾。每行是对 前高度、后高度、侧倾 的变化率，最后一列是还差多少
      const m = [
        [(-q * (airF.f - air.f)) / 1e-5, (-q * (airR.f - air.f)) / 1e-5, 0, down[0] - move],
        [(-q * (airF.r - air.r)) / 1e-5, (-q * (airR.r - air.r)) / 1e-5, 0, down[1] + move],
        [0, 0, -lever * partBy - side * G, lever * part + side * G * roll],
      ], own = [0, 0, 0, 0], byZ = [0, 0, 0, 0], byRoll = [0, 0, 0, 0];
      let off = 0;
      // 每个车轮的接地力，离地时先留着负数
      for (let k = 0; k < 4; k++) n[k] = X[k >> 1].static - kt * (t[k] + z[k >> 1] + (k % 2 ? -half : half) * roll);
      // 停得住就至少有一个内侧轮、每根轴至少有一个轮子着地。试算到全部离地时，这一步把最接近地面的那个当作粘在地上，否则没有东西拦住车身
      const stuck = [n[0] <= 0 && n[2] <= 0 && n[0] >= n[2], n[0] <= 0 && n[1] <= 0, n[0] <= 0 && n[2] <= 0 && n[0] < n[2], n[2] <= 0 && n[3] <= 0];
      for (let a = 0; a < 2; a++) {
        const x = X[a], l = 2 * a, r = l + 1, sl = x.wheel(t[l]), sr = x.wheel(t[r]), kl = Math.max((x.wheel(t[l] + H) - sl) / H, 1), kr = Math.max((x.wheel(t[r] + H) - sr) / H, 1);
        const bar = x.twist(t[r] - t[l]), kb = (x.twist(t[r] - t[l] + H) - bar) / H, geo = arms[a] * part, geoBy = arms[a] * partBy;
        // 每个车轮：接地力和悬挂压下来的力差多少。先按车身不动，求出车轮自己该挪多少，以及车身每动一点它跟着挪多少
        const cl = n[l] > 0 || stuck[l] ? kt : 0, cr = n[r] > 0 || stuck[r] ? kt : 0;
        if (!cl) n[l] = 0; if (!cr) n[r] = 0;
        const ol = n[l] - (x.static + sl - bar - geo), or = n[r] - (x.static + sr + bar + geo);
        const A = cl + kl + kb, D = cr + kr + kb, e = A * D - kb * kb;
        const set = (to: number[], p: number, s: number) => { to[l] = (D * p + kb * s) / e; to[r] = (kb * p + A * s) / e; };
        set(own, ol, or); set(byZ, -cl, -cr); set(byRoll, -cl * half + geoBy, cr * half - geoBy);
        const up = sl + sr + held[a], want = m[a][3], torque = w * ((sr - sl) / 2 + bar);
        m[a][a] += kl * byZ[l] + kr * byZ[r] - (held[a] > 0 ? FLOOR_RATE : 0); m[a][2] += kl * byRoll[l] + kr * byRoll[r]; m[a][3] = want - up - kl * own[l] - kr * own[r];
        const M = (dl: number, dr: number) => w * ((kr * dr - kl * dl) / 2 + kb * (dr - dl));
        m[2][a] += M(byZ[l], byZ[r]); m[2][2] += M(byRoll[l], byRoll[r]); m[2][3] -= torque + M(own[l], own[r]);
        off = Math.max(off, Math.abs(ol), Math.abs(or), Math.abs(want - up));
        tilt[a] = torque;
      }
      off = Math.max(off, Math.abs(lever * part + side * G * roll - tilt[0] - tilt[1]) / w);
      if (off < EPS_N && Math.min(n[0], n[1], n[2], n[3]) >= 0) break;
      const [x, y, p] = solve3(m);
      // 一步最多挪 2 cm。转不出来的时候步子减半，免得在两种状态之间来回跳
      const step = Math.min(i < 30 ? 1 : 0.5, 0.02 / Math.max(Math.abs(x), Math.abs(y), Math.abs(p * w), 1e-12));
      z[0] += step * x; z[1] += step * y; roll += step * p;
      for (let k = 0; k < 4; k++) t[k] += step * (own[k] + byZ[k] * (k < 2 ? x : y) + byRoll[k] * p);
    }
    const end: Stance = { roll, zf: z[0], zr: z[1], load: [n[0], n[1], n[2], n[3]], travel: [t[0], t[1], t[2], t[3]], downF: down[0], downR: down[1], floorF: held[0], floorR: held[1] };
    if (!near) found = { v2, ax, ay, at: end };
    return end;
  }
}
/** 三元一次方程组，选主元 */
function solve3(m: number[][]): [number, number, number] {
  for (let c = 0; c < 3; c++) {
    let best = c;
    for (let r = c + 1; r < 3; r++) if (Math.abs(m[r][c]) > Math.abs(m[best][c])) best = r;
    [m[c], m[best]] = [m[best], m[c]];
    for (let r = c + 1; r < 3; r++) { const k = m[r][c] / m[c][c]; for (let j = c; j < 4; j++) m[r][j] -= k * m[c][j]; }
  }
  const p = m[2][3] / m[2][2], y = (m[1][3] - m[1][2] * p) / m[1][1];
  return [(m[0][3] - m[0][2] * p - m[0][1] * y) / m[0][0], y, p];
}

const cache = new WeakMap<CarModel, ReturnType<typeof build>>();
/** 给一辆车，返回“以这样的车速和加速度行驶时，车身停在哪”。同一辆车只准备一次。过弯时第四个参数不能省，见 build */
export function stanceOf(car: CarModel) {
  let s = cache.get(car);
  if (!s) cache.set(car, (s = build(car)));
  return s;
}
