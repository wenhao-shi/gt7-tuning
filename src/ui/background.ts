import { compute, type Job, type Jobs } from "./job.ts";

type Ask<K extends keyof Jobs> = { job: Job; done: (out: Jobs[K]["out"]) => void };
/**
 * 一条后台线程。同时只算一件，排队的只留最新的一件：拖得再快，也不会积压。
 * 没有后台线程可用时（测试里，或 solver.js 没加载到），就地算完，结果一样。
 */
export function line<K extends keyof Jobs>(kind: K) {
  let able = typeof document !== "undefined" && typeof Worker !== "undefined", busy = false;
  let worker: Worker | undefined, active: Ask<K> | undefined, next: Ask<K> | undefined;
  const here = ({ job, done }: Ask<K>) => done(compute(job) as Jobs[K]["out"]);
  const start = () => {
    const w = new Worker("./solver.js", { type: "module" });
    w.onmessage = (e) => { const was = active; busy = false; active = undefined; was?.done(e.data); send(); };
    w.onerror = (e) => {
      console.error("后台线程不可用，改在主线程计算", e.message);
      const left = next ?? active;
      able = busy = false; active = next = undefined; w.terminate();
      if (left) here(left);
    };
    return w;
  };
  const send = () => {
    if (busy || !next) return;
    active = next; next = undefined; busy = true;
    (worker ??= start()).postMessage(active.job);
  };
  return {
    ask(job: Jobs[K]["in"], done: Ask<K>["done"]) {
      const ask = { job: { kind, ...job } as Job, done };
      if (!able) return here(ask);
      next = ask; send();
    },
    /** 还没回来的都不要了 */
    drop() { active = next = undefined; },
    /** 不再用了，把线程关掉。以后再 ask 会重新打开 */
    close() { worker?.terminate(); worker = active = next = undefined; busy = false; },
  };
}
