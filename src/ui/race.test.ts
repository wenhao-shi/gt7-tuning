import { afterAll, expect, test } from "bun:test";
import { DEFAULT_SETUP, ITEMS } from "../library/index.ts";
import { solve } from "../assembly/index.ts";
import { compute, type Job } from "./job.ts";
import { settingsOf } from "./presets.ts";
import { queue, turns } from "./turns.ts";

/*
 * 后台线程的结果晚到时，界面上是什么。这里换上一条假的后台线程：算的是真的，什么时候送回来由测试决定。
 * lab.ts 一加载就看有没有后台线程，所以带上问号另外加载一份，不影响别的测试
 */
const waiting: { job: Job; reply: () => void }[] = [];
class SlowWorker {
  onmessage?: (e: { data: unknown }) => void;
  postMessage(job: Job) { waiting.push({ job, reply: () => this.onmessage?.({ data: structuredClone(compute(job)) }) }); }
  terminate() {}
}
const was = { Worker: globalThis.Worker, document: globalThis.document };
Object.assign(globalThis, { Worker: SlowWorker, document: globalThis.document ?? {} });
const fresh = "./lab.ts?slow", { useLab } = (await import(fresh)) as typeof import("./lab.ts");
afterAll(() => { Object.assign(globalThis, was); if (!was.document) delete (globalThis as { document?: unknown }).document; });

const lab = () => useLab.getState(), presets = ITEMS.damping.presets, pick = (name: string) => settingsOf(ITEMS.damping, presets.find((p) => p.name === name)!);
const reply = () => waiting.shift()!.reply();

test("连点两个预设：先回来的旧结果不显示，等着的时候标出来，新的到了才换", () => {
  lab().open("damping");
  const soft = pick("都太软"), hard = pick("都太硬"), seen: number[] = [], stop = useLab.subscribe((l) => { seen.push(l.now.setup["bump.f"]); });
  lab().change(soft); lab().change(hard);
  expect(lab().setup).toEqual({ ...DEFAULT_SETUP, ...hard }); expect(lab().waiting).toBe(true);
  reply();
  expect(lab().now.setup).toEqual(DEFAULT_SETUP); expect(lab().waiting).toBe(true);
  reply();
  expect(lab().now.setup).toEqual(lab().setup); expect(lab().waiting).toBe(false);
  expect(lab().now.bump(0).airborne).toEqual(solve(lab().setup).bump(0).airborne);
  expect(seen).not.toContain(15); expect(waiting).toEqual([]); stop();
});
test("结果没到就换去看过弯：表里马上是新设定的结果，晚到的不再理会", () => {
  lab().open("damping"); lab().change(pick("都太软"));
  expect(lab().waiting).toBe(true);
  lab().show(1, "mid");
  expect(lab().now.setup).toEqual(lab().setup); expect(lab().waiting).toBe(false);
  const { now } = lab();
  while (waiting.length) reply();
  expect(lab().now).toBe(now);
});
test("拖着同一个滑块时，途中的结果照样显示，不算在等；停手后是最后那个位置", () => {
  lab().reset(); lab().open("damping");
  while (waiting.length) reply();
  lab().change({ "bump.f": 80 }, true); reply();
  expect(lab().now.setup["bump.f"]).toBe(80);
  lab().change({ "bump.f": 85 }, true); lab().change({ "bump.f": 90 }, true); lab().change({ "bump.f": 95 }, true);
  expect(lab().waiting).toBe(false);
  reply(); expect(lab().now.setup["bump.f"]).toBe(85);
  reply(); expect(lab().now.setup["bump.f"]).toBe(95); expect(waiting).toEqual([]);
});
test("过弯的计算拆成几段：滑块先动，结果后到；拖得再快，最后显示的也和一次算完的一模一样", async () => {
  lab().open("spring"); turns.on = true;
  try {
    for (const v of [200, 220, 240, 260, 280, 300]) lab().change({ "spring.f": v }, true);
    expect(lab().setup["spring.f"]).toBe(300); expect(lab().now.setup["spring.f"]).not.toBe(300);
    while (lab().now.setup !== lab().setup) await new Promise((r) => setTimeout(r, 1));
    const right = solve({ ...lab().setup });
    expect(lab().now.table.map((r) => r.cells)).toEqual(right.table.map((r) => r.cells));
    for (const i of [0, 1, 2]) expect(lab().now.run(i).frames).toEqual(right.run(i).frames);
  } finally { turns.on = false; }
});
test("排队的只留最新一件，做到一半的先做完", async () => {
  const done: string[] = [], add = queue(), job = (name: string) => add({ parts: [() => {}, () => {}], done: () => { done.push(name); } });
  turns.on = true;
  try { job("一"); job("二"); job("三"); expect(done).toEqual([]); while (done.at(-1) !== "三") await new Promise((r) => setTimeout(r, 1)); } finally { turns.on = false; }
  expect(done).toEqual(["一", "三"]);
});
