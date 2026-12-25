import { buildPath, sample, sampleAt, type BumpFrame, type Frame, type Replay } from "../engine/index.ts";
import { CORNERS } from "../library/index.ts";
import type { Solved } from "../assembly/index.ts";
import { useLab, type Lab } from "./lab.ts";
import { turns } from "./turns.ts";

/*
 * 播放时钟，放在 React 之外：每帧 setState 会拖垮帧率。
 * 时间按改后的车走，原始的车取同一里程的状态，所以两辆车永远在路上的同一处比。
 */
export const clock = { t: 0, playing: false, rate: 0.5 };
/** 此刻两辆车的姿态。每帧更新，在 useFrame 或 onFrame 里直接读，不要存进 React 状态 */
export type Shown = { mode: "corner"; a: Frame; b: Frame } | { mode: "bump"; a: BumpFrame; b: BumpFrame };

const runOf = (x: Solved, { mode, corner, bump }: Lab): Replay<Frame> | Replay<BumpFrame> => (mode === "corner" ? x.run(corner) : x.bump(bump));
const look = (): Shown => {
  const lab = useLab.getState(), b = sample(runOf(lab.now, lab) as Replay<Frame>, clock.t), a = sampleAt(runOf(lab.base, lab) as Replay<Frame>, b.s);
  return { mode: lab.mode, a, b } as Shown;
};
/** 改后的车走完全程要多久 s */
export const duration = () => { const lab = useLab.getState(); return runOf(lab.now, lab).frames.at(-1)!.t; };

const listeners = new Set<() => void>();
/** 登记每帧要做的事，返回取消登记的函数。暂停时，只有位置或设定变了才会调用 */
export function onFrame(f: () => void): () => void { listeners.add(f); return () => { listeners.delete(f); }; }

let current: Shown | undefined, dirty = true;
export const shown = (): Shown => (current ??= look());
const refresh = () => { current = undefined; dirty = true; };
/** 跳到某一时刻 s */
export function seek(t: number) { clock.t = Math.min(Math.max(t, 0), duration()); refresh(); }
/** 播放或暂停。一开始播放，就不再停在平衡表的那一格上 */
export function play(on: boolean) {
  clock.playing = on; dirty = true;
  if (on) useLab.getState().set({ phase: undefined });
}
/** 走过 dt 秒（真实时间），到头从头再来。由 start 每帧调用，测试也直接用它 */
export function advance(dt: number) {
  if (clock.playing) { const t = clock.t + dt * clock.rate; seek(t > duration() ? 0 : t); }
  if (!dirty) return;
  dirty = false;
  for (const f of listeners) f();
}

/** 系统设了“减少动态效果”，就只在用户自己按播放时才动 */
const still = () => typeof matchMedia === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches;
/** 停到平衡表选中的那一刻；颠簸从头开始，自己播放 */
function goto(lab: Lab) {
  clock.playing = lab.mode === "bump" && !still();
  seek(lab.phase ? sampleAt(lab.now.run(lab.corner), buildPath(CORNERS[lab.corner]).read[lab.phase]).t : 0);
}
useLab.subscribe((lab, old) => {
  if (lab.visit !== old.visit) return goto(lab);
  // 拖动滑块时停在路上的同一处，车速变了，时刻也跟着变
  if (lab.now !== old.now) seek(sampleAt(runOf(lab.now, lab) as Replay<Frame>, sample(runOf(old.now, old) as Replay<Frame>, clock.t).s).t);
});

/** 开始逐帧推进。整个界面只调用一次，返回停止的函数 */
export function start(): () => void {
  let id = 0, last = performance.now();
  const tick = (now: number) => { advance(Math.min((now - last) / 1000, 0.05)); last = now; id = requestAnimationFrame(tick); };
  goto(useLab.getState());
  id = requestAnimationFrame(tick); turns.on = true;
  return () => { cancelAnimationFrame(id); turns.on = false; };
}
