import type { AxleModel, CarModel } from "../../../engine/index.ts";

/** 车高一动，跟着动的几件事：重心、摆臂的斜度、离缓冲块多远、下压力一共多大、前后怎么分 */
export type Way = "mass" | "arms" | "stop" | "amount" | "split";
export const WAYS: readonly Way[] = ["mass", "arms", "stop", "amount", "split"];

/** 只让 on 里的几件事跟着车高变，别的留在原来的车高 */
export function swap(old: CarModel, now: CarModel, on: readonly Way[]): CarModel {
  const has = (w: Way) => on.includes(w), pick = (w: Way) => (has(w) ? now : old);
  const axle = (a: "f" | "r"): AxleModel => ({
    ...now.axle[a], bumpStop: pick("stop").axle[a].bumpStop,
    rollCenter: pick("arms").axle[a].rollCenter, camberGain: pick("arms").axle[a].camberGain,
  });
  // 同一时刻，如果没有动车高，底板会在 f - df、r - dr
  const df = now.axle.f.rideHeight - old.axle.f.rideHeight, dr = now.axle.r.rideHeight - old.axle.r.rideHeight;
  const areas: CarModel["aero"]["areas"] = (f, r) => {
    const was = old.aero.areas(f - df, r - dr), is = now.aero.areas(f, r);
    const all = has("amount") ? is.f + is.r : was.f + was.r, part = has("split") ? is.f / (is.f + is.r) : was.f / (was.f + was.r);
    return { f: all * part, r: all * (1 - part), drag: is.drag };
  };
  return { ...now, body: pick("mass").body, axle: { f: axle("f"), r: axle("r") }, aero: { ...now.aero, areas } };
}
