/*
 * 播放时画多清楚，由这里决定。只看数字，不碰三维库，所以能单独测试。
 * 只有画面真的来不及显示、而且少画几个点确实有用时，才降低清晰度；一有余力就升回来。
 * 下面的时间和比例是凭手感定的（assumed），不是查来的。
 */

/** 清晰度的几档：每个 CSS 像素画几个点（不超过屏幕本身的） */
export const SHARP = [1.35, 1.15, 1, 0.85];
const LAST = SHARP.length - 1;
/** 两帧隔多久算慢 ms。60 Hz 的屏幕漏掉一帧就是 33 ms */
const SLOW = 20;
/** 隔这么久多半是停过或切走了，不算 ms */
const BREAK = 200;
/** 每多少帧判断一次，其中多少帧慢才算慢 */
const FRAMES = 60, MANY = 18;
/** 设定变过以后，这段时间都在重新计算，不判断 ms */
const REST = 500;
/** 流畅多久就试着升一档；升上去又变慢，下次就等 TIMES 倍，最多等 MOST ms */
const WAIT = 5000, TIMES = 3, MOST = 120_000;

export interface Pace {
  level: number;
  /** 上一帧的时刻、上一次设定变化的时刻 */
  at: number; moved: number;
  /** 这一轮的帧数、慢的帧数、总时间 */
  n: number; slow: number; sum: number;
  /** 这一档已经连续流畅了多久，要多久才升 */
  good: number; wait: number;
  /** 这一档是试着升上来的，还没站稳 */
  trial: boolean;
  /** 最清楚时平均一帧多久 */
  full: number;
  /** 试过了，在最清楚时一帧这么久，降低清晰度也没用。0 是没有这回事 */
  futile: number;
}
export const pace = (): Pace => ({ level: 0, at: -Infinity, moved: -Infinity, n: 0, slow: 0, sum: 0, good: 0, wait: WAIT, trial: false, full: 0, futile: 0 });

const to = (p: Pace, level: number, trial: boolean) => { p.level = level; p.trial = trial; p.good = 0; };

/**
 * 播放中每画一帧调用一次，返回该用第几档。
 * at 是浏览器给这一帧的时刻，不是代码跑到这里的时刻：同一帧里先算了别的，后者就会忽早忽晚，画面其实没有晚。
 * moved 表示设定在这一帧变了。
 */
export function step(p: Pace, at: number, moved: boolean): number {
  const gap = at - p.at;
  p.at = at;
  if (moved) p.moved = at;
  if (gap > BREAK || at - p.moved < REST) { p.n = p.slow = p.sum = 0; return p.level; }
  if (gap <= 0) return p.level;
  p.n++; p.sum += gap; if (gap > SLOW) p.slow++;
  if (p.n < FRAMES) return p.level;
  const mean = p.sum / p.n, slow = p.slow > MANY, sum = p.sum;
  p.n = p.slow = p.sum = 0;

  if (!slow) {
    p.good += sum;
    if (p.level === 0) p.futile = 0;
    if (p.good < p.wait) return p.level;
    // 试着升上来的这一档站稳了，以后不必再等那么久
    if (p.trial || p.level === 0) { p.trial = false; p.wait = WAIT; }
    if (p.level > 0) to(p, p.level - 1, true);
    return p.level;
  }
  p.good = 0;
  if (p.level === 0) {
    if (p.futile && mean < p.futile * 1.25) return 0;
    p.full = mean;
  }
  if (p.trial) p.wait = Math.min(p.wait * TIMES, MOST);
  if (p.level < LAST) to(p, p.level + 1, false);
  // 降到底也没快多少，慢的不是画图（算得慢，或者屏幕本来就只有 30 Hz）：不如画清楚
  else if (mean > p.full * 0.9) { p.futile = p.full; to(p, 0, false); }
  return p.level;
}
