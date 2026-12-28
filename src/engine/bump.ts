import { AIR_DENSITY, DEG, G, type Axle, type CarModel, type Four } from "./model.ts";
import type { Pose, Replay, WheelPose } from "./pose.ts";
import { rates, UNSPRUNG_HEIGHT } from "./rates.ts";

/** 压到的是哪一侧的车轮 */
type Side = "left" | "right" | "both";
/** 路面形状。只有数据，单位 m，高度由 roadHeight 算 */
type RoadShape = { side: Side; /** 从多远处开始 */ start: number } & (
  /** 压上路肩，停在上面不下来：在 ramp 这么长里升高 height */
  | { kind: "kerb"; height: number; ramp: number }
  /** 单个颠簸 */
  | { kind: "hump"; height: number; length: number }
  /** 锯齿路肩：count 块，每块长 pitch */
  | { kind: "teeth"; height: number; pitch: number; count: number }
  /** 粗糙路面。roughness 是 ISO 8608 在 0.1 次/m 处的功率谱 m³，A 级是 16e-6 */
  | { kind: "rough"; roughness: number }
);
/** 过颠簸的一种情形：直线匀速开过一段路。只有数据，建好后不可修改 */
export interface BumpCase {
  road: RoadShape;
  /** m/s */
  speed: number;
  /** 从起点看到多远 m */
  length: number;
}

/**
 * 粗糙路面：波长 25 m 到 0.5 m，分成 WAVES 条正弦波。幅值取 √(2·G·Δn)，保持功率谱面积不变，见 docs/grip-and-bumps.md。
 * 相邻两条波长的比例相同。等间隔地分，长波只有一两条，车身晃动那一段取得太粗，阻尼小时的接地力波动会高估两成。
 * 相位固定，每次都是同一段路，左右不同。画面只放 150 m，随便截一段会碰巧偏平或偏颠，所以从 FROM 处截起：
 * 每 10 m 试一段，这一段在默认车各种阻尼下的接地力波动和 6 km 长路最接近，平均差 2%（随便截的一段差 8%）
 */
const WAVES = 60, LONG = 1 / 25, SHORT = 1 / 0.5, FROM = 5230;
const waves = (side: "left" | "right") => Array.from({ length: WAVES }, (_, i) => {
  const edge = (k: number) => LONG * (SHORT / LONG) ** (k / WAVES), n = Math.sqrt(edge(i) * edge(i + 1)), turn = 2 * Math.PI * n;
  const phase = ((i * 137.508 + (side === "left" ? 0 : 83.1 * i * i)) % 360) * DEG + turn * FROM;
  /** size 要再乘 √roughness */
  return { turn, phase, start: Math.sin(phase), size: Math.sqrt(2 * (0.1 / n) ** 2 * (edge(i + 1) - edge(i))) };
});
const ROUGH = { left: waves("left"), right: waves("right") };
/** 平地上，某一侧车轮底下的路面在里程 s 处多高 m */
export function roadHeight(road: RoadShape, side: "left" | "right", s: number): number {
  const x = s - road.start;
  if (x <= 0 || (road.side !== "both" && road.side !== side)) return 0;
  const wave = (k: number) => (1 - Math.cos(k)) / 2;
  switch (road.kind) {
    case "kerb": return road.height * wave(Math.PI * Math.min(x / road.ramp, 1));
    case "hump": return x < road.length ? road.height * wave((2 * Math.PI * x) / road.length) : 0;
    case "teeth": return x < road.pitch * road.count ? road.height * wave((2 * Math.PI * x) / road.pitch) : 0;
    case "rough": {
      let y = 0;
      for (const w of ROUGH[side]) y += w.size * (Math.sin(w.turn * x + w.phase) - w.start);
      return Math.sqrt(road.roughness) * y;
    }
  }
}

/** 过颠簸时一个车轮的状态 */
interface BumpWheel extends WheelPose {
  /** 车轮底下的路面高 m */
  road: number;
}
/** 过颠簸时某一刻的整车状态 */
export type BumpFrame = Pose<BumpWheel>;
/** 开过一段颠簸的全过程，和几个汇总数字 */
export interface BumpRun extends Replay<BumpFrame> {
  /** 接地力波动：标准差 ÷ 静载（停着时的接地力，不含下压力）。只表示压得稳不稳，不可换算成“损失几成抓地” */
  readonly variation: Four;
  /** 每个车轮一共离地多久 s */
  readonly airborne: Four;
  /**
   * 从开始颠簸算起，多久后车身四角都停在最终高度的 1 mm 以内 s。到路的尽头还没停稳，就接着算到停稳。
   * 路面不会停的（粗糙路面）没有这个数
   */
  readonly settle: number | undefined;
  /** 车身最大的上下加速度 m/s²，不分方向。在四个车轮正上方量，取最大的一处 */
  readonly jolt: number;
}

/*
 * 四轮垂直模型，7 个自由度：车身的升沉、俯仰、侧倾，加四个车轮各自上下。
 * 位置都从“平地上停着、没有下压力”量起，悬挂和轮胎的力也只算比那时多出来的部分。
 *
 *   车轮：接地力 − 静载 − 悬挂多出的力 = 簧下质量 × 加速度
 *   车身：四个悬挂多出的力 − 下压力 + 底板触地的力，合起来管升沉，前后之差管俯仰，左右之差管侧倾
 *
 * - 弹簧、减振器、防倾杆、缓冲块都用整条受力曲线。弹簧只会推不会拉，完全伸开后力是 0
 * - 轮胎只会推地面，拉不住：接地力到 0 就是离地
 * - 下压力按此刻的车高算，车高从左右车轮底下路面的平均高度量起
 * - 开始时车已经按这个车速被下压力压低、停稳
 *
 * 简化：
 * - 轮胎和路面只有一个接触点，不会包住小凸起，所以接地力的峰值偏高
 * - 重心随侧倾的偏移不计。一侧停在 50 mm 高的路肩上时，左右的接地力各差约 1.5% 静载
 * - 底板只和平地比，不管它有没有碰到路肩或颠簸本身
 * - 不计悬挂的摩擦、拉伸限位和车架变形
 */

/** 计算步长；帧与帧的间隔 s */
const DT = 1 / 2000, FRAME = 1 / 500;
/** 车身离最终高度多近算停稳 m。要保持 CALM 秒，比半个车身周期长，免得把晃到一半当成停稳。最多算 PATIENCE 秒 */
const SETTLED = 1e-3, CALM = 0.5, PATIENCE = 30;
/** 底板触地：每根轴当作一处很硬的弹簧加阻尼，N/m 和 N·s/m。都是假设，只求底板陷下去不超过几毫米、碰一下不会弹得很高 */
export const FLOOR_RATE = 2e6;
const FLOOR_DAMPING = 2e4;

/** 每一步，四个车轮底下的路面高 m、升高的快慢 m/s */
interface Ground { height: Float64Array; rate: Float64Array }
/** 铺第 from 步到第 to 步的路。后轮晚一个轴距压过同一处 */
function lay({ road, speed }: BumpCase, wheelbase: number, dt: number, from: number, to: number): Ground {
  const n = to - from + 1, height = new Float64Array(4 * n), rate = new Float64Array(4 * n);
  for (let i = 0; i < 4; i++) {
    const at = (k: number) => roadHeight(road, i % 2 ? "right" : "left", speed * k * dt - (i < 2 ? 0 : wheelbase));
    let before = at(from - 1), here = at(from);
    for (let k = 0; k < n; k++) {
      const after = at(from + k + 1);
      height[4 * k + i] = here; rate[4 * k + i] = (after - before) / (2 * dt);
      before = here; here = after;
    }
  }
  return { height, rate };
}
const laid = new WeakMap<BumpCase, Map<string, Ground>>();
/** 从起点铺 steps 步。同一段路只铺一次：粗糙路面的时间大多花在这里，而路面和设定无关 */
function groundOf(on: BumpCase, wheelbase: number, dt: number, steps: number): Ground {
  let own = laid.get(on);
  if (!own) laid.set(on, (own = new Map()));
  const key = `${wheelbase} ${dt}`;
  let ground = own.get(key);
  if (!ground) own.set(key, (ground = lay(on, wheelbase, dt, 0, steps)));
  return ground;
}

/** 7 个自由度在数组里的顺序：四个车轮、前底板、后底板、侧倾。先排位置，再排速度，最后加速度 */
const RIDE = 4, ROLL = 6, DOF = 7;
/** 一帧记下几个数：7 个位置，再加每个车轮的接地力、活塞速度、缓冲块的力、路面高 */
const FIELDS = DOF + 4 * 4;
const newTally = () => ({ sum: [0, 0, 0, 0] as Four, square: [0, 0, 0, 0] as Four, airborne: [0, 0, 0, 0] as Four, jolt: 0, /** 最后一次没停稳的时刻 */ restless: 0 });
type Tally = ReturnType<typeof newTally>;

/** 一直加在车上的外力，用横向、纵向加速度 m/s² 表示。只用来和过弯的计算核对 */
export interface Push { ay: number; ax: number }

function vertical(car: CarModel, speed: number, dt: number, push?: Push) {
  const { body, axle, tyre } = car, r = rates(car), half = body.track / 2, mu = body.unsprung, sprung = body.mass - 4 * mu;
  const per = <T,>(f: (a: Axle) => T) => [f("f"), f("r")] as const;
  const spring = per((a) => axle[a].spring), damper = per((a) => axle[a].damper), stop = per((a) => axle[a].bumpStop), bar = per((a) => axle[a].bar);
  const mr = per((a) => axle[a].motionRatio), barTravel = per((a) => axle[a].barTravel), high = per((a) => axle[a].rideHeight);
  /** 静止时弹簧的压缩量和力、每个车轮的接地力 */
  const x0 = per((a) => r.staticCompression[a]), f0 = per((a) => axle[a].spring(r.staticCompression[a])), load = per((a) => (r.mass[a] * G) / 2);
  /** 车身（不含车轮）的重心到前、后轴的距离 m */
  const toF = (body.wheelbase * (r.mass.r - 2 * mu)) / sprung, toR = body.wheelbase - toF;
  const q = 0.5 * AIR_DENSITY * speed ** 2;
  const press = (f: number, b: number) => { const s = car.aero.areas(Math.max(f, 0), Math.max(b, 0)); return [q * s.f, q * s.r] as const; };
  // 外力的分法和 wheels.ts 相同：减速时重量移到前轴；侧倾中心以上的部分由悬挂承担，以下的部分经悬挂的杆直接压在外侧车轮上
  const dive = push ? -(body.mass * body.cgHeight * push.ax) / body.wheelbase : 0;
  // 簧下部分自己的离心力也不经过弹簧
  const direct = per((a) => (push ? (r.mass[a] * axle[a].rollCenter + 2 * mu * (UNSPRUNG_HEIGHT - axle[a].rollCenter)) * push.ay : 0)), link = [direct[0] / body.track, direct[1] / body.track];
  const lean = push ? body.mass * body.cgHeight * push.ay - direct[0] - direct[1] : 0, leanMore = push ? body.mass * r.arm * G : 0;

  /** 按这个车速被压低、停稳时的位置。速度和加速度都是 0 */
  function rest(): Float64Array {
    const state = new Float64Array(3 * DOF);
    let down = press(high[0], high[1]);
    // 压低以后下压力也会变，来回代到不变为止
    for (let round = 0; round < 50; round++) {
      for (const n of [0, 1]) {
        /** 车轮收进 t 时悬挂多出的力，和轮胎因此被压低到哪里 */
        const lift = (t: number) => (spring[n](Math.max(x0[n] + t / mr[n], 0)) - f0[n] + stop[n](t / mr[n])) / mr[n], hub = (t: number) => -lift(t) / tyre.verticalRate;
        let lo = 0, hi = 1;
        for (let i = 0; i < 60; i++) {
          const t = (lo + hi) / 2;
          if (2 * lift(t) + FLOOR_RATE * Math.max(t - hub(t) - high[n], 0) < down[n]) lo = t; else hi = t;
        }
        state[2 * n] = state[2 * n + 1] = hub(lo); state[RIDE + n] = hub(lo) - lo;
      }
      const next = press(high[0] + state[RIDE], high[1] + state[RIDE + 1]), moved = Math.abs(next[0] - down[0]) + Math.abs(next[1] - down[1]);
      down = next;
      if (moved < 1e-6) break;
    }
    return state;
  }

  /**
   * 从 state 出发走完 ground 上的第 from 到第 to 步，state 停在最后一步。end 是最终停稳的位置。
   * 每步先按加速度推出新位置，用预估的速度算力，再用前后两个加速度的平均更新速度：每步只算一次力，误差随步长的平方减小
   */
  function march(state: Float64Array, { height, rate }: Ground, from: number, to: number, end: Float64Array, tally: Tally, record?: Float64Array) {
    const x = state.subarray(0, DOF), v = state.subarray(DOF, 2 * DOF), a = state.subarray(2 * DOF), guess = new Float64Array(DOF), now = new Float64Array(DOF);
    const contact = new Float64Array(4), last = new Float64Array(4), { verticalRate: kt, verticalDamping: ct } = tyre;
    const every = Math.round(FRAME / dt);
    let down = press(high[0] + x[RIDE], high[1] + x[RIDE + 1]);
    for (let k = from; k <= to; k++) {
      const g = 4 * (k - from), moving = k > 0;
      if (moving) for (let i = 0; i < DOF; i++) { x[i] += (v[i] + (a[i] * dt) / 2) * dt; guess[i] = v[i] + a[i] * dt; }
      // 车高变得比步长慢得多，下压力每帧算一次就够
      if (k % every === 0) down = press(high[0] + x[RIDE] - (height[g] + height[g + 1]) / 2, high[1] + x[RIDE + 1] - (height[g + 2] + height[g + 3]) / 2);
      const swing = x[ROLL] * half, swingV = guess[ROLL] * half;
      let turn = lean + leanMore * x[ROLL], up0 = 0, up1 = 0;
      for (let n = 0; n < 2; n++) {
        const l = 2 * n, m = mr[n], h = x[RIDE + n], hv = guess[RIDE + n];
        const tl = (x[l] - h - swing) / m, tr = (x[l + 1] - h + swing) / m;
        // 防倾杆两端反向移动，力经连杆作用在两个车轮上。左右一起动时是 0
        const twist = (2 * barTravel[n] * bar[n](((tr - tl) * m * barTravel[n]) / body.track)) / body.track;
        const left = (spring[n](Math.max(x0[n] + tl, 0)) - f0[n] + damper[n]((guess[l] - hv - swingV) / m) + stop[n](tl)) / m - twist;
        const right = (spring[n](Math.max(x0[n] + tr, 0)) - f0[n] + damper[n]((guess[l + 1] - hv + swingV) / m) + stop[n](tr)) / m + twist;
        const sunk = -(high[n] + h), up = left + right - down[n] + (sunk > 0 ? Math.max(FLOOR_RATE * sunk - FLOOR_DAMPING * hv, 0) : 0);
        if (n) up1 = up + dive; else up0 = up - dive;
        turn += (left - right) * half;
        // 先不截到 0，下面才看得出离地的时刻落在两步之间的哪里
        const cl = (contact[l] = load[n] + kt * (height[g + l] - x[l]) + ct * (rate[g + l] - guess[l]));
        const cr = (contact[l + 1] = load[n] + kt * (height[g + l + 1] - x[l + 1]) + ct * (rate[g + l + 1] - guess[l + 1]));
        now[l] = ((cl > 0 ? cl : 0) - load[n] - left + link[n]) / mu; now[l + 1] = ((cr > 0 ? cr : 0) - load[n] - right - link[n]) / mu;
      }
      const heave = (up0 + up1) / sprung, pitch = (toF * up0 - toR * up1) / body.pitchInertia;
      now[RIDE] = heave + toF * pitch; now[RIDE + 1] = heave - toR * pitch; now[ROLL] = turn / body.rollInertia;
      for (let i = 0; i < DOF; i++) { if (moving) v[i] += ((a[i] + now[i]) * dt) / 2; a[i] = now[i]; }

      // 车身四角里最糟的一处：离最终高度多远、加速度多大
      if (Math.max(Math.abs(x[RIDE] - end[RIDE]), Math.abs(x[RIDE + 1] - end[RIDE + 1])) + Math.abs(x[ROLL] - end[ROLL]) * half > SETTLED) tally.restless = k * dt;
      tally.jolt = Math.max(tally.jolt, Math.max(Math.abs(now[RIDE]), Math.abs(now[RIDE + 1])) + Math.abs(now[ROLL]) * half);
      for (let i = 0; i < 4; i++) {
        const c = contact[i], p = last[i], on = c > 0 ? c : 0;
        tally.sum[i] += on; tally.square[i] += on * on;
        if (c < 0 || p < 0) { const low = Math.min(c, p), top = Math.max(c, p); tally.airborne[i] += top <= 0 ? dt : (dt * low) / (low - top); }
        last[i] = c;
      }
      if (!record || k % every) continue;
      const o = (k / every) * FIELDS;
      for (let i = 0; i < DOF; i++) record[o + i] = x[i];
      for (let i = 0; i < 4; i++) {
        const n = i >> 1, side = i % 2 ? 1 : -1, e = o + DOF + 4 * i;
        record[e] = Math.max(contact[i], 0); record[e + 1] = (v[i] - v[RIDE + n] + side * v[ROLL] * half) / mr[n];
        record[e + 2] = stop[n]((x[i] - x[RIDE + n] + side * swing) / mr[n]); record[e + 3] = height[g + i];
      }
    }
  }
  return { rest, march, load };
}

/** 真正的计算。步长和外力只有测试会改，平时用 bump */
export function simulate(car: CarModel, on: BumpCase, { dt = DT, push }: { dt?: number; push?: Push } = {}): BumpRun {
  const { road, speed, length } = on, { track, wheelbase } = car.body, { rest, march, load } = vertical(car, speed, dt, push);
  const steps = Math.ceil(length / speed / dt), count = Math.floor((steps * dt) / FRAME + 1e-9) + 1, record = new Float64Array(count * FIELDS), tally = newTally();
  const state = rest(), end = state.slice(), far = (side: "left" | "right") => roadHeight(road, side, Infinity);
  // 路最后是平的，车停稳时四个车轮的载荷和开始时一样，只是整体被路面抬高、抬斜
  if (road.kind !== "rough") {
    const l = far("left"), r = far("right");
    for (let i = 0; i < 4; i++) end[i] += i % 2 ? r : l;
    end[RIDE] += (l + r) / 2; end[RIDE + 1] += (l + r) / 2; end[ROLL] += (l - r) / track;
  }
  march(state, groundOf(on, wheelbase, dt, steps), 0, steps, end, tally, record);

  const four = (f: (i: number) => number) => [f(0), f(1), f(2), f(3)] as Four, n = steps + 1, high = car.axle;
  const known: BumpFrame[] = [];
  const frame = (k: number): BumpFrame => {
    if (known[k]) return known[k];
    const o = k * FIELDS, t = k * FRAME, f = record[o + RIDE], r = record[o + RIDE + 1], roll = record[o + ROLL], swing = (roll * track) / 2;
    const wheel = (i: number): BumpWheel => {
      const e = o + DOF + 4 * i, rise = record[o + i];
      return { load: record[e], rise, travel: rise - (i < 2 ? f : r) + (i % 2 ? swing : -swing), piston: record[e + 1], stop: record[e + 2], road: record[e + 3] };
    };
    return (known[k] = { t, s: speed * t, speed, steer: 0, roll, ride: { f: high.f.rideHeight + f, r: high.r.rideHeight + r }, wheels: [wheel(0), wheel(1), wheel(2), wheel(3)] });
  };
  let all: BumpFrame[] | undefined, settle: number | undefined;
  return {
    get frames() { return (all ??= Array.from({ length: count }, (_, k) => frame(k))); },
    find: (by, want) => frame(Math.min(Math.max(Math.round((by === "t" ? want : want / speed) / FRAME), 0), count - 1)),
    variation: four((i) => Math.sqrt(Math.max(tally.square[i] / n - (tally.sum[i] / n) ** 2, 0)) / load[i >> 1]),
    airborne: tally.airborne, jolt: tally.jolt,
    // 阻尼很小的车要晃很久，只在有人问的时候才接着算
    get settle() {
      if (road.kind === "rough") return undefined;
      if (settle !== undefined) return settle;
      const more = { ...tally, sum: [...tally.sum] as Four, square: [...tally.square] as Four, airborne: [...tally.airborne] as Four }, chunk = Math.round(CALM / dt);
      for (let k = steps; k * dt - more.restless < CALM && k * dt < PATIENCE; k += chunk) march(state, lay(on, wheelbase, dt, k + 1, k + chunk), k + 1, k + chunk, end, more);
      return (settle = Math.max(0, more.restless - road.start / speed));
    },
  };
}

const cache = new WeakMap<CarModel, WeakMap<BumpCase, BumpRun>>();
/** 直线匀速开过一段颠簸。起点时车已经停稳。按车和情形记住结果，和 drive 一样 */
export function bump(car: CarModel, on: BumpCase): BumpRun {
  let own = cache.get(car);
  if (!own) cache.set(car, (own = new WeakMap()));
  let run = own.get(on);
  if (!run) own.set(on, (run = simulate(car, on)));
  return run;
}

/** 阻尼调到现在的几倍时，四个车轮的接地力波动 */
export interface DampingPoint { scale: number; variation: Four }
/** 只把四支减振器的力一起乘上 scale，其余不变。画出来是 U 形：太小晃个不停，太大把颠簸传给车身 */
export function dampingSweep(car: CarModel, on: BumpCase, scales: readonly number[] = [0.15, 0.3, 0.5, 0.75, 1, 1.4, 2, 3]): DampingPoint[] {
  const soft = (scale: number): CarModel => {
    const of = (a: "f" | "r") => ({ ...car.axle[a], damper: (v: number) => scale * car.axle[a].damper(v) });
    return { ...car, axle: { f: of("f"), r: of("r") } };
  };
  return scales.map((scale) => ({ scale, variation: bump(scale === 1 ? car : soft(scale), on).variation }));
}
