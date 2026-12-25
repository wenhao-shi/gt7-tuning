import { DEG, G, type CarModel, type Four } from "./model.ts";
import type { Pose, Replay, WheelPose } from "./pose.ts";
import { rates } from "./rates.ts";

/** 压到的是哪一侧的车轮 */
export type Side = "left" | "right" | "both";
/** 路面形状。只有数据，单位 m，高度由 roadHeight 算 */
export type RoadShape = { side: Side; /** 从多远处开始 */ start: number } & (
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

/** 粗糙路面：波长 25 m 到 0.5 m，分成这么多条正弦波。幅值取 √(2·G·Δn)，保持功率谱面积不变，见 docs/grip-and-bumps.md */
const WAVES = 60, LONG = 1 / 25, SHORT = 1 / 0.5;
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
      for (let i = 0; i < WAVES; i++) {
        const dn = (SHORT - LONG) / WAVES, n = LONG + (i + 0.5) * dn;
        // 相位固定，每次都是同一段路；左右用不同的相位
        const phase = ((i * 137.508 + (side === "left" ? 0 : 83.1 * i * i)) % 360) * DEG;
        y += Math.sqrt(2 * road.roughness * (0.1 / n) ** 2 * dn) * (Math.sin(2 * Math.PI * n * x + phase) - Math.sin(phase));
      }
      return y;
    }
  }
}

/** 过颠簸时一个车轮的状态 */
export interface BumpWheel extends WheelPose {
  /** 车轮底下的路面高 m */
  road: number;
}
/** 过颠簸时某一刻的整车状态 */
export type BumpFrame = Pose<BumpWheel>;
/** 开过一段颠簸的全过程，和几个汇总数字 */
export interface BumpRun extends Replay<BumpFrame> {
  /** 接地力波动：标准差 ÷ 静载。只表示压得稳不稳，不可换算成“损失几成抓地” */
  readonly variation: Four;
  /** 每个车轮一共离地多久 s */
  readonly airborne: Four;
  /** 从开始颠簸算起，多久后车身的晃动不再超过 1 mm s。路面不会停的（粗糙路面）没有这个数 */
  readonly settle: number | undefined;
  /** 车身最大的上下加速度 m/s²，不分方向 */
  readonly jolt: number;
}

/** 计算步长、相邻两帧的间隔 s */
const DT = 1 / 2000, EVERY = 4;
const SETTLED = 1e-3;

/*
 * 暂用的算法：四个车轮各算各的（每个四分之一车有车身和车轮两个质量），没有俯仰和侧倾的耦合、防倾杆和下压力。
 * 等四轮垂直模型接上后，下面的函数签名和返回的东西都不变。
 */
function build(car: CarModel, { road, speed, length }: BumpCase): BumpRun {
  const { body, axle, tyre } = car, { mass, staticCompression } = rates(car);
  const four = <T,>(f: (i: number) => T) => [0, 1, 2, 3].map(f) as Four<T>, axleOf = (i: number) => (i < 2 ? "f" : "r");
  const load = four((i) => (mass[axleOf(i)] * G) / 2);
  const wheel = four(() => ({ zu: 0, zs: 0, vu: 0, vs: 0 }));
  /** 同一辆车前后轮先后压过同一处 */
  const at = (i: number, s: number) => roadHeight(road, i % 2 ? "right" : "left", s - (i < 2 ? 0 : body.wheelbase));
  const frames: BumpFrame[] = [], airborne: Four = [0, 0, 0, 0], square: Four = [0, 0, 0, 0], n = Math.ceil(length / speed / DT);
  let jolt = 0;
  for (let k = 0; k <= n; k++) {
    const t = k * DT, s = speed * t;
    const now = four((i): BumpWheel => {
      const w = wheel[i], rise = w.zu, a = axle[axleOf(i)], mr = a.motionRatio, x0 = staticCompression[axleOf(i)], own = load[i] / G - body.unsprung;
      const travel = w.zu - w.zs, piston = (w.vu - w.vs) / mr, stop = a.bumpStop(travel / mr), ground = at(i, s);
      const contact = Math.max(0, load[i] + tyre.verticalRate * (ground - w.zu) - tyre.verticalDamping * w.vu);
      const lift = (a.spring(x0 + travel / mr) - a.spring(x0) + a.damper(piston) + stop) / mr, up = lift / own;
      w.vs += up * DT; w.vu += ((contact - load[i] - lift) / body.unsprung) * DT;
      w.zs += w.vs * DT; w.zu += w.vu * DT;
      if (contact === 0) airborne[i] += DT;
      square[i] += (contact / load[i] - 1) ** 2 / (n + 1);
      jolt = Math.max(jolt, Math.abs(up));
      return { load: contact, rise, travel, piston, stop, road: ground };
    });
    if (k % EVERY) continue;
    // 车身当作刚体：四个角的高度合成前后底板高和侧倾
    const high = now.map((w) => w.rise - w.travel);
    const roll = (high[0] - high[1] + high[2] - high[3]) / 2 / body.track, swing = (roll * body.track) / 2;
    const ride = { f: (high[0] + high[1]) / 2, r: (high[2] + high[3]) / 2 };
    now.forEach((w, i) => { w.travel = w.rise - ride[axleOf(i)] + (i % 2 ? swing : -swing); });
    frames.push({ t, s, speed, steer: 0, roll, ride: { f: ride.f + axle.f.rideHeight, r: ride.r + axle.r.rideHeight }, wheels: now });
  }
  const end = frames.at(-1)!, last = frames.findLast((f) => Math.max(Math.abs(f.ride.f - end.ride.f), Math.abs(f.ride.r - end.ride.r)) > SETTLED);
  const step = EVERY * DT;
  return {
    frames, airborne, jolt, variation: four((i) => Math.sqrt(square[i])),
    settle: road.kind === "rough" ? undefined : Math.max(0, (last?.t ?? 0) - road.start / speed),
    find: (by, want) => frames[Math.min(Math.max(Math.round((by === "t" ? want : want / speed) / step), 0), frames.length - 1)],
  };
}

const cache = new WeakMap<CarModel, WeakMap<BumpCase, BumpRun>>();
/** 直线匀速开过一段颠簸。起点时车已经停稳。按车和情形记住结果，和 drive 一样 */
export function bump(car: CarModel, on: BumpCase): BumpRun {
  let own = cache.get(car);
  if (!own) cache.set(car, (own = new WeakMap()));
  let run = own.get(on);
  if (!run) own.set(on, (run = build(car, on)));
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
