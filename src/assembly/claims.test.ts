import { describe, expect, test } from "bun:test";
import { assess, balanceTable, causes, downforce, NEUTRAL, PHASES, type CarModel, type Cause, type Phase } from "../engine/index.ts";
import { ABSENT, ASSUMPTIONS, BUMPS, CORNERS, DEFAULT_SETUP, EXIT_CAUSES, EXIT_WHY, GT3, ITEM_IDS, ITEMS, type CornerId, type ItemId, type ItemText, type MeasureId, type Setup, type TuningItem } from "../library/index.ts";
import { tyre } from "../parts/index.ts";
import { measure, settingOf, solve, type Solved } from "./index.ts";

/*
 * 界面上教玩家的每句话，都在这里和计算结果对一遍。
 * 每条写明是哪一项的哪一段、原文的哪几个字，再写怎么算才算对。文字改了，或者车变了，这里就会失败：
 * 先弄清是文字错了还是计算错了，不要改门槛让它通过。
 */
type B = Partial<Setup>;
const solved = new Map<string, Solved>();
/** 默认设定改几个数 */
const car = (b: B = {}) => {
  const key = JSON.stringify(b);
  return solved.get(key) ?? solved.set(key, solve({ ...DEFAULT_SETUP, ...b })).get(key)!;
};
const IDS = CORNERS.map((c) => c.id), row = (c: CornerId) => IDS.indexOf(c);
/** 平衡表一格，百分点。正 = 转向不足 */
const cell = (b: B, c: CornerId, p: Phase) => car(b).table[row(c)].cells[p].balance * 100;
/** 比默认往转向不足走了多少个百分点 */
const shift = (b: B, c: CornerId, p: Phase, from: B = {}) => cell(b, c, p) - cell(from, c, p);
const shifts = (b: B, p: Phase, from: B = {}) => IDS.map((c) => shift(b, c, p, from));
const m = (b: B, id: MeasureId) => measure(car(b), id);
/** 是默认的几倍 */
const times = (b: B, id: MeasureId) => m(b, id) / m({}, id);
const LIMITS = ["limit.slow", "limit.medium", "limit.fast"] as const;
const ACCEL = ["accel.50", "accel.100", "accel.150"] as const;
const all = (xs: number[], ok: (x: number) => boolean) => xs.every(ok);

/** 压路肩时，缓冲块最多顶住多少力 N */
const stop = (b: B) => Math.max(...car(b).bump(0).frames.flatMap((f) => f.wheels.map((w) => w.stop)));

/** 界面把不到 0.5 个百分点的变化写成“几乎不变”，所以说“更容易”至少要过这条线 */
const SEEN = 0.5;
const under = (x: number) => x > SEEN, over = (x: number) => x < -SEEN, same = (x: number) => Math.abs(x) < SEEN;

interface Claim {
  item: ItemId;
  /** 文字的哪一段，或者哪个预设 */
  at: keyof ItemText | { preset: string };
  /** 原文的几个字，文字改了就要重新核对 */
  says: string;
  /** 全部为真才算对。左边写清楚查的是什么 */
  holds: (b: B) => Record<string, boolean>;
}
const preset = (item: ItemId, name: string, says: string, holds: Claim["holds"]): Claim => ({ item, at: { preset: name }, says, holds });
const text = (item: ItemId, at: keyof ItemText, says: string, holds: () => Record<string, boolean>): Claim => ({ item, at, says, holds });

const CLAIMS: Claim[] = [
  // 车身高度
  text("ride", "change", "重心就低，低速弯和中速弯快一点点。高速弯不会更快", () => { const b = { "ride.f": 50, "ride.r": 80 }; return { "重心": m(b, "cg") < m({}, "cg"), "低速弯、中速弯": times(b, "limit.slow") > 1.001 && times(b, "limit.medium") > 1.001, "高速弯": times(b, "limit.fast") <= 1 }; }),
  text("ride", "change", "下压力往车头移，后轮先不够用", () => { const front = (b: B) => m(b, "down.f") / (m(b, "down.f") + m(b, "down.r")), b = { "ride.f": 50, "ride.r": 80 }; return { "前轴占的份额": front(b) > front({}) + 0.005, "高速弯弯中": over(shift(b, "fast", "mid")) }; }),
  text("ride", "change", "想让高速弯也变快，车尾要降得更多", () => ({ "车头降 10、车尾降 20": times({ "ride.f": 50, "ride.r": 70 }, "limit.fast") > 1.003 })),
  text("ride", "why", "车头低，前轮分到的下压力多；车尾低，后轮分到的多", () => { const front = (b: B) => m(b, "down.f") / (m(b, "down.f") + m(b, "down.r")); return { "车头低": front({ "ride.f": 45 }) > front({}), "车尾低": front({ "ride.r": 70 }) < front({}) }; }),
  text("ride", "why", "太低时空气过不去，下压力反而变小", () => { const all = (b: B) => m(b, "down.f") + m(b, "down.r"); return { "前后加起来": all({ "ride.f": 40, "ride.r": 60 }) < all({}) }; }),
  text("ride", "cost", "悬挂会重重顶到缓冲块，冲击变大", () => ({ "碰到缓冲块": stop({ "ride.f": 40, "ride.r": 60 }) > 2 * stop({}), "车身冲击": times({ "ride.f": 40, "ride.r": 60 }, "jolt") > 1.1 })),
  text("ride", "cost", "再加上软弹簧和大下压力，过高速弯时车底还会刮地", () => {
    const floor = (b: B) => Math.max(...car(b).run(row("fast")).frames.map((f) => Math.max(f.floor.f, f.floor.r))), low = { "ride.f": 40, "ride.r": 60 };
    return { "只是低": floor(low) === 0, "再加软弹簧和大下压力": floor({ ...low, "spring.f": 160, "spring.r": 160, "aero.f": 140, "aero.r": 140 }) > 500 };
  }),
  text("ride", "turn", "高速弯转向过度：降车尾或升车头。高速弯转向不足：降车头", () => ({ "降车尾": under(shift({ "ride.r": 70 }, "fast", "mid")), "升车头": under(shift({ "ride.f": 75 }, "fast", "mid")), "降车头": over(shift({ "ride.f": 50 }, "fast", "mid")) })),
  text("ride", "turn", "压路肩冲击大：不要再降低", () => ({ "降低更冲": times({ "ride.f": 50, "ride.r": 80 }, "jolt") > 1.05 })),
  preset("ride", "整车降低", "低速弯和中速弯快一点点。高速弯没有变快：下压力往车头移，后轮先不够用", (b) => ({ "低速弯、中速弯": times(b, "limit.slow") > 1.001 && times(b, "limit.medium") > 1.001, "高速弯": times(b, "limit.fast") <= 1, "前轴下压力变大、后轴变小": times(b, "down.f") > 1 && times(b, "down.r") < 1, "弯中后轮先滑": cell(b, "fast", "mid") < cell({}, "fast", "mid") - SEEN })),
  preset("ride", "整车升高", "下压力变小，中速弯和高速弯慢一点，压路肩也没有更柔和", (b) => ({ "下压力": m(b, "down.f") + m(b, "down.r") < m({}, "down.f") + m({}, "down.r"), "中速弯、高速弯": times(b, "limit.medium") < 0.995 && times(b, "limit.fast") < 0.995, "冲击差不多": Math.abs(times(b, "jolt") - 1) < 0.02 })),
  preset("ride", "只降车头", "高速弯更容易转向过度，也更慢", (b) => ({ "弯中": over(shift(b, "fast", "mid")), "极限": times(b, "limit.fast") < 0.995 })),
  preset("ride", "只降车尾", "高速弯的转向过度变轻，也更快", (b) => ({ "弯中": under(shift(b, "fast", "mid")) && cell(b, "fast", "mid") < 0, "极限": times(b, "limit.fast") > 1.005 })),
  preset("ride", "低到底", "悬挂重重顶到缓冲块，冲击变大", (b) => ({ "碰到缓冲块": stop(b) > 2 * stop({}), "冲击": times(b, "jolt") > 1.1 })),

  // 防倾杆
  text("arb", "change", "哪根轴的防倾杆加硬，哪根轴就更容易先滑", () => ({ "前": all(PHASES.flatMap((p) => shifts({ "arb.f": 6 }, p)), under), "后": all(PHASES.flatMap((p) => shifts({ "arb.r": 7 }, p)), (x) => x < 0) })),
  text("arb", "turn", "弯中转向不足：前面调软或后面调硬。弯中转向过度：反过来，但低速弯变化很小", () => {
    const front = shifts({ "arb.f": 6 }, "mid"), rear = shifts({ "arb.r": 1 }, "mid");
    return { "前面调软": all(shifts({ "arb.f": 1 }, "mid"), over), "后面调硬": all(shifts({ "arb.r": 7 }, "mid"), over), "反过来": [front, rear].every(([s, md, f]) => s > 0 && under(md) && under(f)), "低速弯变得最少": [front, rear].every(([s, md, f]) => s < 1 && s < Math.min(md, f)) };
  }),
  text("arb", "cost", "杆越硬，被压的那个前轮越不容易贴住路面，车身受的冲击也稍大", () => {
    const soft = { "arb.f": 1 }, hard = { "arb.f": 6 }, right = (b: B) => car(b).bump(0).variation[1];
    return { "压路肩的右前轮，接地力波动": right(hard) > right(soft) * 1.02, "冲击": m(hard, "jolt") > m(soft, "jolt") * 1.02 };
  }),
  preset("arb", "前硬后软", "每个弯都更容易转向不足", (b) => ({ "弯中": all(shifts(b, "mid"), under) })),
  preset("arb", "前软后硬", "每个弯都更容易转向过度", (b) => ({ "弯中": all(shifts(b, "mid"), (x) => x < -1.5) })),
  preset("arb", "都硬", "侧倾变小，前后平衡只变一点点", (b) => ({ "侧倾": times(b, "roll") < 0.95, "弯中": all(shifts(b, "mid"), (x) => Math.abs(x) < 1) })),
  preset("arb", "都软", "侧倾稍微变大，前后平衡只变一点点", (b) => ({ "侧倾": times(b, "roll") > 1.03, "弯中": all(shifts(b, "mid"), (x) => Math.abs(x) < 1) })),

  // 阻尼比
  text("damping", "change", "不改变稳定过弯时的平衡", () => ({ "整张表一格不动": all(PHASES.flatMap((p) => [...shifts({ "bump.f": 150, "bump.r": 10, "rebound.f": 10, "rebound.r": 150 }, p)]), (x) => x === 0) })),
  text("damping", "cost", "太硬，压路肩更冲", () => ({ "冲击": times({ "bump.f": 120, "bump.r": 120, "rebound.f": 150, "rebound.r": 150 }, "jolt") > 1.1 })),
  text("damping", "cost", "车晃得久", () => ({ "晃完": times({ "bump.f": 20, "bump.r": 20, "rebound.f": 40, "rebound.r": 40 }, "settle") > 1.5 })),
  text("damping", "cost", "还会更重地顶到缓冲块", () => ({ "碰到缓冲块更深": stop({ "bump.f": 15, "bump.r": 15 }) > 1.2 * stop({}) })),
  text("damping", "cost", "回弹太大，粗糙路面上车轮压得更不稳", () => { const rough = BUMPS.findIndex((b) => b.id === "rough"), hard = car({ "rebound.f": 150, "rebound.r": 150 }).bump(rough).variation; return { "四个车轮的接地力波动": hard.every((x, i) => x > car().bump(rough).variation[i] * 1.05) }; }),
  text("damping", "turn", "加回弹", () => ({ "更快停下": m({ "rebound.f": 40, "rebound.r": 40 }, "settle") > m({}, "settle") })),
  text("damping", "turn", "减压缩，但减过头会重重顶到缓冲块，反而更冲", () => { const hit = (n: number) => m({ "bump.f": n, "bump.r": n }, "jolt"); return { "冲击更小": m({}, "jolt") < hit(100), "减过头更冲": hit(10) > m({}, "jolt") * 1.1 }; }),
  preset("damping", "都太软", "车晃很久才停", (b) => ({ "晃完": times(b, "settle") > 2 })),
  preset("damping", "都太硬", "不会晃很久，但冲击大，车轮还会离开地面一下", (b) => ({ "冲击": times(b, "jolt") > 1.1, "离地": m({}, "airborne") === 0 && m(b, "airborne") > 0, "不会晃得更久": times(b, "settle") < 1.1 })),
  preset("damping", "只加压缩", "冲击变大", (b) => ({ "冲击": times(b, "jolt") > 1.1 })),
  preset("damping", "只减回弹", "车晃得更久，车轮还会离地", (b) => ({ "晃完": times(b, "settle") > 1.5, "离地": m({}, "airborne") === 0 && m(b, "airborne") > 0 })),

  // 自然频率
  text("spring", "change", "哪根轴的弹簧加硬，哪根轴就更容易先滑", () => ({ "前": all(PHASES.flatMap((p) => shifts({ "spring.f": 380 }, p)), (x) => x > 0), "后": all(PHASES.flatMap((p) => shifts({ "spring.r": 240 }, p)), over) })),
  text("spring", "cost", "接地力波动越大", () => ({ "加硬": times({ "spring.f": 380, "spring.r": 210 }, "variation") > 1.05, "调软": times({ "spring.f": 220, "spring.r": 160 }, "variation") < 0.95 })),
  text("spring", "turn", "弯中转向不足：前面调软或后面调硬。弯中转向过度：前面调硬，但低速弯几乎没用", () => { const [s, md, f] = shifts({ "spring.f": 380 }, "mid"); return { "前面调软": all(shifts({ "spring.f": 250 }, "mid"), over), "后面调硬": all(shifts({ "spring.r": 210 }, "mid"), over), "前面调硬": under(md) && under(f), "低速弯": same(s) }; }),
  text("spring", "turn", "后弹簧默认已经接近最软，没有多少可降", () => ({ "推到最软也只动一点": all(shifts({ "spring.r": 160 }, "mid"), (x) => x > 0 && x < 1) })),
  preset("spring", "前更硬", "中速弯和高速弯更容易转向不足，低速弯只变一点点", (b) => { const [s, md, f] = shifts(b, "mid"); return { "中速弯、高速弯": md > 1 && f > 1, "低速弯": s > 0 && s < 1 }; }),
  preset("spring", "前软后硬", "每个弯的弯中都是转向过度", (b) => ({ "弯中": all(IDS.map((c) => cell(b, c, "mid")), (x) => x < -5) })),
  preset("spring", "都硬", "侧倾变小一些，弯中的平衡几乎不变，压路肩更颠", (b) => ({ "侧倾": times(b, "roll") < 0.95, "平衡": all(shifts(b, "mid"), same), "波动": times(b, "variation") > 1.05 })),
  preset("spring", "都软", "侧倾变大，车轮更贴路面；前面软得更多，也更容易转向过度", (b) => ({ "侧倾": times(b, "roll") > 1.05, "波动": times(b, "variation") < 0.95, "弯中": all(shifts(b, "mid"), over) })),

  // 外倾角
  text("camber", "change", "太少或太多都会变差", () => ({
    "最好的角度在中间": [LIMITS[1]].every((l) => { const xs = Array.from({ length: 13 }, (_, i) => m({ "camber.f": i / 2, "camber.r": i / 2 }, l)), i = xs.indexOf(Math.max(...xs)); return i > 0 && i < 12; }),
  })),
  text("camber", "cost", "刹车和加速的抓地越少", () => { const grip = (deg: number) => car({ "camber.f": deg }).car.tyre.gripX(4000, -deg * Math.PI / 180); return { "纵向抓地": grip(6) < grip(3) && grip(3) < grip(0) }; }),
  text("camber", "why", "轮胎稍微朝弯里倒的时候，抓地比立直还多一点", () => { const grip = (deg: number) => car({ "camber.f": 0 }).car.tyre.gripY(4000, deg * Math.PI / 180); return { "朝弯里倒": grip(2) > grip(0) || grip(-2) > grip(0), "往外倒": Math.min(grip(2), grip(-2)) < grip(0) }; }),
  text("camber", "turn", "大约在 2° 到 4° 之间最好，低速弯要多一点", () => {
    const best = LIMITS.map((l) => { const xs = Array.from({ length: 25 }, (_, i) => m({ "camber.f": i / 4, "camber.r": i / 4 }, l)); return xs.indexOf(Math.max(...xs)) / 4; });
    return { "最好的角度": all(best, (x) => x >= 2 && x <= 4), "低速弯最大": best[0] > Math.max(best[1], best[2]) };
  }),
  text("camber", "turn", "弯中转向不足：前轮倒得少就加，倒得太多就减", () => ({ "从 0 加上去": all(shifts({ "camber.f": 2 }, "mid", { "camber.f": 0 }), over), "从 6 减下来": all(shifts({ "camber.f": 4.5 }, "mid", { "camber.f": 6 }), over) })),
  text("camber", "turn", "刹车或加速抓地不够：减小", () => ({ "从 6 减下来，低速加速": m({ "camber.f": 3, "camber.r": 2 }, "accel.50") < m({ "camber.f": 6, "camber.r": 6 }, "accel.50") })),
  preset("camber", "没有外倾", "每个弯都变慢", (b) => ({ "极限": all(LIMITS.map((l) => times(b, l)), (x) => x < 0.995) })),
  preset("camber", "倒得太多", "每个弯都变慢，加速的抓地也变少", (b) => ({ "极限": all(LIMITS.map((l) => times(b, l)), (x) => x < 0.995), "低速加速": times(b, "accel.50") > 1.02 })),
  preset("camber", "只减前轮", "弯中更容易转向不足", (b) => ({ "弯中": all(shifts(b, "mid"), under) })),

  // 束角
  text("toe", "change", "后轮内束让车尾稳一点点", () => { const x = shifts({ "toe.r": 0.5 }, "entry", { "toe.r": 0 }); return { "入弯": all(x, (v) => v > 0 && v < 1) }; }),
  text("toe", "change", "所以表格几乎不动", () => ({ "前轮外束，整张表": all(PHASES.flatMap((p) => shifts({ "toe.f": -0.5 }, p)), same) })),
  text("toe", "cost", "最高车速低一点", () => { const d = m({ "toe.f": 0, "toe.r": 0 }, "topSpeed") - m({ "toe.f": 0.5, "toe.r": 0.5 }, "topSpeed"); return { "最高车速": d > 0.5 && d < 3 }; }),
  text("toe", "turn", "后轮加一点内束，但作用很小", () => ({ "入弯": all(shifts({ "toe.r": 0.4 }, "entry"), (x) => x > 0 && x < 1) })),
  preset("toe", "前后都外束", "弯中都往转向过度走一点点，最高车速也低一点", (b) => ({ "弯中": all(shifts(b, "mid"), (x) => over(x) && x > -1), "最高车速": m(b, "topSpeed") < m({}, "topSpeed") - 0.5 })),
  preset("toe", "前后都内束", "平衡也几乎不变，最高车速却低了一点", (b) => ({ "整张表": all(PHASES.flatMap((p) => shifts(b, p)), same), "最高车速": m(b, "topSpeed") < m({}, "topSpeed") - 0.5 })),

  // 差速器
  text("diff", "change", "减速灵敏度越大，入弯越容易转向不足", () => ({ "从 5 到默认": all(shifts({}, "entry", { "diff.brake": 5 }), under) })),
  text("diff", "change", "加速灵敏度越大，出弯越容易转向过度", () => ({ "从 5 到默认": all(shifts({}, "exit", { "diff.accel": 5 }), over) })),
  text("diff", "cost", "减速灵敏度太小，入弯车尾容易先滑", () => ({ "中速弯、高速弯入弯是转向过度": cell({ "diff.brake": 5 }, "medium", "entry") < -2 && cell({ "diff.brake": 5 }, "fast", "entry") < -2, "默认时中速弯还不是": cell({}, "medium", "entry") > 0 })),
  text("diff", "cost", "初始扭矩太大，低速弯更难转进去", () => ({ "低速弯入弯": shift({ "diff.initial": 60 }, "slow", "entry") > 2 })),
  text("diff", "turn", "减小减速灵敏度", () => ({ "入弯": all(shifts({ "diff.brake": 25 }, "entry"), over) })),
  text("diff", "turn", "出弯转向过度：减小加速灵敏度", () => ({ "出弯": all(shifts({ "diff.accel": 15 }, "exit"), under) })),
  text("diff", "turn", "低速弯不肯转：减小初始扭矩", () => ({ "低速弯弯中": over(shift({ "diff.initial": 5 }, "slow", "mid")) })),
  preset("diff", "几乎不锁", "出弯的转向过度变轻", (b) => ({ "入弯": all(shifts(b, "entry"), (x) => x < -3), "出弯": all(shifts(b, "exit"), (x) => x > 3) })),
  preset("diff", "只减加速", "出弯的转向过度明显变轻，入弯变得很少", (b) => ({ "出弯": all(shifts(b, "exit"), (x) => x > 3), "入弯": all(shifts(b, "entry"), (x) => Math.abs(x) < 1) })),
  preset("diff", "只减减速", "出弯不变", (b) => ({ "入弯": all(shifts(b, "entry"), (x) => x < -3), "出弯": all(shifts(b, "exit"), same) })),
  preset("diff", "初始很大", "入弯转向不足加重，别的弯几乎不变", (b) => ({ "低速弯入弯": shift(b, "slow", "entry") > 2, "另外两个弯": PHASES.every((p) => same(shift(b, "medium", p)) && same(shift(b, "fast", p))) })),

  // 空力
  text("aero", "change", "高速弯越快，低速弯几乎不变", () => { const b = { "aero.f": 140, "aero.r": 140 }; return { "高速弯": times(b, "limit.fast") > 1.05, "低速弯": Math.abs(times(b, "limit.slow") - 1) < 0.02 }; }),
  text("aero", "change", "加在前面，高速弯更容易转向过度", () => ({ "前": over(shift({ "aero.f": 120 }, "fast", "mid")), "后": under(shift({ "aero.r": 120 }, "fast", "mid")) })),
  text("aero", "cost", "最高车速变低", () => ({ "阻力": times({ "aero.f": 140, "aero.r": 140 }, "drag") > 1.01, "最高车速": m({ "aero.f": 140, "aero.r": 140 }, "topSpeed") < m({}, "topSpeed") })),
  text("aero", "turn", "只有高速弯转向不足：加前面或减后面", () => ({ "加前面": over(shift({ "aero.f": 120 }, "fast", "mid")), "减后面": over(shift({ "aero.r": 80 }, "fast", "mid")), "低速弯动得少": Math.abs(shift({ "aero.f": 120 }, "slow", "mid")) < 0.4 * Math.abs(shift({ "aero.f": 120 }, "fast", "mid")) })),
  // 车越快压得越低，前面比四倍多一点
  text("aero", "bench", "下压力差大约四倍", () => { const { car: c } = car(), times = (a: "f" | "r") => downforce(c, 200 / 3.6)[a] / downforce(c, 100 / 3.6)[a]; return { "前轴": Math.abs(times("f") - 4) < 0.4, "后轴": Math.abs(times("r") - 4) < 0.4 }; }),
  preset("aero", "前后都加", "高速弯快很多，低速弯几乎不变", (b) => ({ "高速弯": times(b, "limit.fast") > 1.05, "低速弯": Math.abs(times(b, "limit.slow") - 1) < 0.02 })),
  preset("aero", "前后都减", "直道更快", (b) => ({ "高速弯": times(b, "limit.fast") < 0.95, "最高车速": m(b, "topSpeed") > m({}, "topSpeed") + 1 })),
  preset("aero", "偏前", "车越快，越容易转向过度", (b) => { const [s, , f] = shifts(b, "mid"); return { "高速弯": f < -5, "低速弯动得少": Math.abs(s) < 0.4 * Math.abs(f) }; }),
  preset("aero", "偏后", "车越快，越容易转向不足", (b) => { const [s, , f] = shifts(b, "mid"); return { "高速弯": f > 5, "低速弯动得少": Math.abs(s) < 0.4 * Math.abs(f) }; }),

  // 制动平衡
  text("brake", "change", "前轮多刹，入弯更容易转向不足", () => ({ "前": all(shifts({ "brake.front": 80 }, "entry"), under), "后": all(shifts({ "brake.front": 60 }, "entry"), over) })),
  text("brake", "change", "弯中和出弯不变", () => ({ "弯中、出弯": all([...shifts({ "brake.front": 55 }, "mid"), ...shifts({ "brake.front": 85 }, "exit")], same) })),
  text("brake", "turn", "入弯转不进去：往后移一点", () => ({ "往后": all(shifts({ "brake.front": 66 }, "entry"), over), "往前": all(shifts({ "brake.front": 74 }, "entry"), under) })),
  preset("brake", "偏前 80%", "更容易转向不足", (b) => ({ "入弯": all(shifts(b, "entry"), (x) => x > 3) })),
  preset("brake", "偏后 55%", "变成转向过度", (b) => ({ "入弯": all(IDS.map((c) => cell(b, c, "entry")), (x) => x < -5) })),

  // 变速箱
  text("gears", "change", "直道更早到顶；调高，最高车速多一点。加速几乎不变", () => ({ "调低": m({ "gear.top": 230 }, "topSpeed") < 235, "调高": m({ "gear.top": 340 }, "topSpeed") > m({}, "topSpeed") + 3, "加速": [230, 340].every((v) => ACCEL.every((a) => Math.abs(times({ "gear.top": v }, a) - 1) < 0.02)) })),
  text("gears", "change", "单独调一个挡，到 200 km/h 为止的加速最多差百分之三左右；6 挡调到最长，200 到 240 km/h 会慢百分之七左右。默认的齿比已经接近最快", () => {
    const x = ITEMS.gears.controls.filter((c) => c.key !== "gear.top").flatMap((c) => [c.min, c.max]).flatMap((v, i) => ACCEL.map((a) => times({ [`gear.${(i >> 1) + 1}`]: v }, a)));
    const high = (b: B) => car(b).straight.time(200 / 3.6, 240 / 3.6), late = high({ "gear.6": ITEMS.gears.controls.find((c) => c.key === "gear.6")!.min }) / high({});
    return { "最慢": Math.max(...x) > 1.02 && Math.max(...x) < 1.04, "最快": Math.min(...x) > 0.985, "6 挡最长，200 到 240": late > 1.06 && late < 1.08 };
  }),
  text("gears", "cost", "加速也不会变好", () => ({ "加速": ACCEL.every((a) => times({ "gear.top": 340 }, a) >= 0.998) })),
  text("gears", "cost", "最高挡用不满", () => ({ "没到 340": m({ "gear.top": 340 }, "topSpeed") < 300 })),
  text("gears", "turn", "加速几乎不会变快", () => ({ "从 340 调低": ACCEL.every((a) => Math.abs(m({ "gear.top": 290 }, a) / m({ "gear.top": 340 }, a) - 1) < 0.02) })),
  preset("gears", "短齿比", "到 230 km/h 就到顶，加速却几乎没有变快", (b) => ({ "最高车速": Math.abs(m(b, "topSpeed") - 230) < 2, "加速": ACCEL.every((a) => times(b, a) <= 1 && times(b, a) > 0.98) })),
  preset("gears", "长齿比", "最高车速多一点，加速几乎不变", (b) => ({ "最高车速": m(b, "topSpeed") > m({}, "topSpeed") + 3, "加速": ACCEL.every((a) => Math.abs(times(b, a) - 1) < 0.02) })),
  preset("gears", "1 挡太长", "50–100 km/h 的加速慢一点", (b) => ({ "加速": times(b, "accel.50") > 1.02 })),

  // 动力
  text("power", "change", "弯中的抓地和平衡不变", () => { const b = { "power.output": 70 }; return { "弯中": all(shifts(b, "mid"), same), "极限": all(LIMITS.map((l) => times(b, l)), (x) => Math.abs(x - 1) < 0.002), "加速": times(b, "accel") > 1.1, "最高车速": m(b, "topSpeed") < m({}, "topSpeed") }; }),
  text("power", "change", "出弯的转向过度也会轻一点", () => ({ "输出调整": all(shifts({ "power.output": 70 }, "exit"), under), "限制器": all(shifts({ "power.restrictor": 70 }, "exit").slice(1), under) })),
  text("power", "why", "输出调整让每个转速都变弱；限制器像缩小进气口，低转速不受影响", () => ({ "输出调整": times({ "power.output": 70 }, "accel.50") > 1.2, "限制器影响小一些": times({ "power.restrictor": 70 }, "accel.50") < times({ "power.output": 70 }, "accel.50"), "限制器，低速弯出弯": same(shift({ "power.restrictor": 70 }, "slow", "exit")) })),
  text("power", "cost", "每条直道都更慢", () => ({ "加速": times({ "power.output": 90 }, "accel") > 1.03, "最高车速": m({ "power.output": 90 }, "topSpeed") < m({}, "topSpeed") })),
  text("power", "turn", "先调差速器", () => ({ "差速器对出弯的作用更大": all(IDS.map((c) => shift({ "diff.accel": 5 }, c, "exit") - shift({ "power.output": 70 }, c, "exit")), (x) => x > 1) })),
  preset("power", "功率减到 70%", "加速和最高车速都变低，弯中不变", (b) => ({ "加速": times(b, "accel") > 1.1, "最高车速": m(b, "topSpeed") < m({}, "topSpeed") - 10, "弯中": all(shifts(b, "mid"), same) })),
  preset("power", "限制器 70%", "低速弯出弯不变，直道变慢", (b) => ({ "低速弯出弯": same(shift(b, "slow", "exit")), "加速": times(b, "accel") > 1.1, "最高车速": m(b, "topSpeed") < m({}, "topSpeed") - 10 })),

  // 配重
  text("ballast", "change", "车在弯里和直道都变慢", () => { const b = { "ballast.mass": 100 }; return { "弯": all(LIMITS.map((l) => times(b, l)), (x) => x < 0.99), "直道": times(b, "accel") > 1.03 }; }),
  text("ballast", "change", "放在后面，弯中更容易转向过度，入弯却更容易转向不足。放在前面大致反过来", () => {
    const at = (v: number) => ({ "ballast.mass": 100, "ballast.position": v }), go = (v: number, p: Phase) => shifts(at(v), p, at(0));
    return { "后，弯中": all(go(50, "mid"), over), "后，入弯": all(go(50, "entry"), under), "前，弯中": all(go(-50, "mid"), (x) => x > 0) && go(-50, "mid").slice(1).every(under), "前，入弯": all(go(-50, "entry"), (x) => x < 0) && go(-50, "entry").slice(0, 2).every(over) };
  }),
  text("ballast", "cost", "每个弯的极限也越低", () => ({ "极限": all(LIMITS.map((l) => times({ "ballast.mass": 50 }, l)), (x) => x < 0.997), "加速": times({ "ballast.mass": 50 }, "accel") > 1.01 })),
  text("ballast", "turn", "转向不足往后放，转向过度往前放。弯越快越明显", () => {
    const mid = { "ballast.mass": 100 }, back = shifts({ ...mid, "ballast.position": 50 }, "mid", mid), front = shifts({ ...mid, "ballast.position": -50 }, "mid", mid), rising = (xs: number[]) => Math.abs(xs[0]) < Math.abs(xs[1]) && Math.abs(xs[1]) < Math.abs(xs[2]);
    return { "往后": all(back, over), "往前": all(front, (x) => x > 0), "弯越快越明显": rising(back) && rising(front) };
  }),
  preset("ballast", "100 kg 放最前", "中速弯和高速弯的弯中更容易转向不足", (b) => ({ "弯中": shifts(b, "mid").slice(1).every(under) })),
  preset("ballast", "100 kg 放最后", "弯中更容易转向过度；入弯反而更容易转向不足", (b) => ({ "弯中": all(shifts(b, "mid"), over), "入弯": all(shifts(b, "entry"), under) })),
  preset("ballast", "200 kg 放正中", "加速明显变慢", (b) => ({ "极限": all(LIMITS.map((l) => times(b, l)), (x) => x < 0.98), "加速": times(b, "accel") > 1.08 })),
];

/** 说得对、但这里算不出来的代价 */
const UNMEASURED: Partial<Record<ItemId, string>> = {
  brake: "没有算刹车距离：抓地富余的那一头没有用上，是由制动平衡的定义得出的",
};
const itemOf = (id: ItemId): TuningItem => ITEMS[id];

describe.each(ITEM_IDS)("%s", (id) => {
  const item = itemOf(id), mine = CLAIMS.filter((c) => c.item === id);
  for (const c of mine) {
    const p = typeof c.at === "object" ? item.presets.find((x) => x.name === (c.at as { preset: string }).preset) : undefined;
    const name = `${typeof c.at === "object" ? `预设“${c.at.preset}”` : c.at}：${c.says}`;
    const source = typeof c.at === "object" ? p?.lesson : item.text[c.at];
    test(`原文还在：${name}`, () => expect(source).toContain(c.says));
    test(name, () => { const got = c.holds(p?.b ?? {}); expect(Object.entries(got).filter(([, ok]) => !ok).map(([k]) => k)).toEqual([]); });
  }
  test("change、turn、cost 和每个预设都有核对", () => {
    const has = (at: Claim["at"]) => mine.some((c) => (typeof at === "object" ? typeof c.at === "object" && c.at.preset === at.preset : c.at === at));
    for (const at of ["change", "turn"] as const) expect({ at, has: has(at) }).toEqual({ at, has: true });
    expect(has("cost") || id in UNMEASURED).toBe(true);
    expect(item.presets.filter((p) => !has({ preset: p.name })).map((p) => p.name)).toEqual([]);
    expect(new Set(item.presets.map((p) => p.lesson)).size).toBe(item.presets.length);
  });
});

test("说法统一：转向不足、转向过度，不写推头、甩尾；接地力不写成轮胎压力，也不换算成抓地", () => {
  const words = [...ITEM_IDS.flatMap((i) => [...Object.values(ITEMS[i].text), ...ITEMS[i].presets.map((p) => p.lesson)]), ...ABSENT.map((a) => a.why), ...ASSUMPTIONS.map((a) => a.text), EXIT_WHY.title, EXIT_WHY.text];
  expect(words.filter((w) => /推头|甩尾|轮胎压力|胎压|undefined|NaN/.test(w))).toEqual([]);
});
test("没有的四项都说明了为什么", () => expect(ABSENT.map((a) => a.name)).toEqual(["前后扭矩分配", "氮气", "手刹扭矩", "后轮转向"]));

describe("出弯的原因和引擎算的一致", () => {
  const base = car().car;
  /** 逐项关掉，把让车偏转向过度的按大小排好：不到 2 个百分点的不提，和前一项差不到 1 个百分点的放在一组 */
  const order = (corner: (typeof CORNERS)[number]) => {
    const found = (Object.entries(causes(base, corner, "exit")) as [Cause, number][]).filter(([, x]) => x < -0.02).sort((a, b) => a[1] - b[1]);
    const groups: Cause[][] = [];
    found.forEach(([c, x], i) => { if (i && x - found[i - 1][1] < 0.01) groups.at(-1)!.push(c); else groups.push([c]); });
    return groups;
  };
  for (const c of CORNERS) test(`${c.name}：写出来的顺序就是逐项关掉后的顺序`, () => expect(EXIT_CAUSES[c.id]).toEqual(order(c)));
  test("“这两样的影响都比加油大”：每个弯里，后轮还要推车和车头停转都比加速多", () => {
    expect(EXIT_WHY.text).toContain("这两样的影响都比加油大");
    for (const c of CORNERS) { const x = causes(base, c, "exit"); expect(Math.max(x.slipDrag, x.yaw)).toBeLessThan(x.pedal); }
  });
  test("“车头和车轮斜着，反而抵掉一部分”：九格里，后轮还要推车都往转向过度，车头和车轮斜着都往转向不足", () => {
    expect(EXIT_WHY.text).toContain("反而把结果往转向不足推");
    for (const c of CORNERS) for (const p of PHASES) { const x = causes(base, c, p); expect([c.id, p, x.slipDrag < -0.03, x.slant > 0.08]).toEqual([c.id, p, true, true]); }
  });
  test("“只调弹簧和防倾杆改不掉，高速弯最多调到差不多同时用完”：看最靠近转向不足的一端。全部组合见 assemble.test.ts", () => {
    expect(EXIT_WHY.text).toContain("高速弯最多调到前后轮差不多同时用完");
    const [slow, medium, fast] = CORNERS.map((c) => cell({ "arb.f": 6, "arb.r": 1, "spring.f": 380, "spring.r": 160 }, c.id, "exit"));
    expect(Math.max(slow, medium)).toBeLessThan(-NEUTRAL * 100); expect(fast).toBeLessThan(0); expect(fast).toBeGreaterThan(-NEUTRAL * 100);
  });
});

test("外倾角的假设换一个数会差多少", () => {
  const says = ASSUMPTIONS[0].text, base = car().car, fast = CORNERS[row("fast")];
  for (const x of ["1.5° 到 5°", "0 到 10%", "从转向过度变成转向不足", "相差 6% 左右"]) expect(says).toContain(x);
  const tries = [{ camberBest: (1.5 * Math.PI) / 180 }, { camberBest: (5 * Math.PI) / 180 }, { camberGain: 1e-6 }, { camberGain: 0.1 }].map((v): CarModel => ({ ...base, tyre: tyre({ ...GT3.tyre.value, ...v }).model("f", settingOf("tyre", DEFAULT_SETUP, "f")) }));
  const entry = tries.map((c) => balanceTable(c, [fast])[0].cells.entry.balance), limits = tries.map((c) => assess(c, 1, fast.radius).limit);
  expect(balanceTable(base, [fast])[0].cells.entry.balance).toBeLessThan(-NEUTRAL);
  expect(Math.min(...entry)).toBeLessThan(-NEUTRAL); expect(Math.max(...entry)).toBeGreaterThan(NEUTRAL);
  expect(Math.max(...limits) / Math.min(...limits) - 1).toBeCloseTo(0.06, 2);
});
