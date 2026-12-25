/*
 * 把一长串计算拆成几小段，段与段之间让浏览器先响应鼠标、先画下一帧。算的还是同样的东西，结果一个数都不变。
 * 过弯的结果要按里程连续查询，离不开装好的车，所以不像颠簸那样送到后台线程去算。
 */
interface Job { parts: (() => unknown)[]; done: () => void }

/** 界面开始逐帧画以后才拆，见 playback.ts 的 start。在那之前（读网址时、测试里）当场算完，第一眼看到的就是对的 */
export const turns = { on: false };

/** 同时只做一件，排队的只留最新的一件：做到一半的做完再换，所以拖得再快也一直有新结果，停手后最后一件一定会做 */
export function queue() {
  let now: Job | undefined, next: Job | undefined, at = 0, post: (() => void) | undefined;
  const open = () => { const { port1, port2 } = new MessageChannel(); port1.onmessage = turn; return () => port2.postMessage(0); };
  const later = () => (post ??= open())();
  function turn() {
    if (!now) return;
    if (at < now.parts.length) { later(); now.parts[at++](); return; }
    const { done } = now;
    now = next; next = undefined; at = 0;
    if (now) later();
    done();
  }
  return (job: Job) => {
    if (!turns.on) { for (const part of job.parts) part(); return job.done(); }
    if (now) { next = job; return; }
    now = job; at = 0; later();
  };
}
