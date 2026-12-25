import type { BumpRun, DampingPoint } from "../engine/index.ts";
import { DEFAULT_SETUP, type Setup } from "../library/index.ts";
import { solve } from "../assembly/index.ts";

/*
 * 费时的计算：开过一段颠簸，和把阻尼扫一遍。放在后台线程里做，拖动滑块才不卡。
 * 只传数字：设定过去，结果回来。CarModel 含函数，传不了，所以两边各装各的车。
 */
export interface Jobs {
  run: { in: { setup: Setup; bump: number }; out: Omit<BumpRun, "find"> };
  sweep: { in: { setup: Setup; bump: number }; out: { a: DampingPoint[]; b: DampingPoint[] } };
}
export type Job = { [K in keyof Jobs]: { kind: K } & Jobs[K]["in"] }[keyof Jobs];

const base = solve(DEFAULT_SETUP);
export function compute(job: Job): Jobs[keyof Jobs]["out"] {
  const now = solve(job.setup);
  if (job.kind === "sweep") return { a: base.sweep(job.bump), b: now.sweep(job.bump) };
  const { find: _, ...plain } = now.bump(job.bump);
  return plain;
}
/** 函数传不过来，在这边补上。帧很密，取最近的一帧就行 */
export function revive({ frames, ...rest }: Jobs["run"]["out"]): BumpRun {
  return {
    ...rest, frames,
    find(by, want) {
      let lo = 0, hi = frames.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (frames[m][by] <= want) lo = m; else hi = m; }
      return want - frames[lo][by] <= frames[hi][by] - want ? frames[lo] : frames[hi];
    },
  };
}
