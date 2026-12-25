import type { CarModel } from "./model.ts";
import { fullThrottle, topSpeed2 } from "./profile.ts";

/** 直道上踩满油门时的一刻 */
export interface StraightFrame { t: number; s: number; speed: number; ax: number; gear: number; rpm: number }
/** 从 50 km/h 起踩满油门，一直加到几乎不再加速。换挡不花时间，所以比真车快一些 */
export interface Straight {
  /** 最高车速 m/s */
  readonly topSpeed: number;
  readonly frames: readonly StraightFrame[];
  /** 从车速 from 加到 to 要多久 s，单位 m/s。到不了就是无穷大 */
  time(from: number, to: number): number;
}
const START = 50 / 3.6, DV = 0.5, ENOUGH = 0.995;

const cache = new WeakMap<CarModel, Straight>();
/** 同一辆车只算一次 */
export function straight(car: CarModel): Straight {
  const known = cache.get(car);
  if (known) return known;
  const topSpeed = Math.sqrt(topSpeed2(car)), frames: StraightFrame[] = [];
  let t = 0, s = 0;
  const add = (speed: number) => frames.push({ t, s, speed, ax: fullThrottle(car, speed ** 2), ...car.drive.gearAt(speed) });
  const end = topSpeed * ENOUGH;
  add(START);
  for (let speed = START; speed < end;) {
    const next = Math.min(speed + DV, end), mid = (speed + next) / 2, dt = (next - speed) / fullThrottle(car, mid ** 2);
    t += dt; s += mid * dt; speed = next;
    add(speed);
  }
  const when = (v: number) => {
    const i = frames.findIndex((f) => f.speed >= v);
    if (i < 1) return i ? Infinity : 0;
    const [a, b] = [frames[i - 1], frames[i]];
    return a.t + ((b.t - a.t) * (v - a.speed)) / (b.speed - a.speed);
  };
  const run: Straight = { topSpeed, frames, time: (from, to) => when(to) - when(from) };
  cache.set(car, run);
  return run;
}
