import type { Term } from "../chapter.ts";
import { balance, carried, limits, plain, type Terms } from "./car.ts";
import { engine, type At, type CauseId } from "./gap.ts";

/*
 * 小模型一章一章长大。它从第一页的五项开始；一章把哪一项讲细了，就在自己的文件夹里写一个 Term 换掉那一项，
 * 不用改别的章，也不用改这里。
 *
 * 换的时候先换“压着多少”（weight、moved、share），再换“要出多少、能出多少”（demand、grip），同一类里按阅读的先后。
 * 后轮要推多少，得看四个轮子最后各压着多少；要是先算推力再加上下压力，推力就按没有下压力的车算了。
 *
 * 换了“要出多少”以后，还要回头改一次“搬多少”：摆臂直接传走的载荷，看的是这根轴真正出的侧向力。
 * 左右后轮推得不一样、束角改了力臂，两根轴要出的就不再按重量分。讲摆臂的那一章知道每多 1 N 多搬多少，这里只把多出来的告诉它。
 * 没有换进摆臂时，moved 和 share 不认这个数，什么也不变。
 */
/** 问前轴和问后轴时，差速器分得不一样，所以两根轴各按自己那一问搬载荷 */
function carry(m: Terms, demand: Terms["demand"], plainly: Terms["demand"]): Pick<Terms, "moved" | "share"> {
  const { moved, front } = carried(m);
  // 快要侧翻时后轮的推力没有答案，不问；limits 也只是要知道翻没翻
  const at = (n: number) => {
    if (moved(n) * 2 >= m.weight("f", n) + m.weight("r", n)) return { f: front(n, 0), r: moved(n) - front(n, 0) };
    const f = demand("f", n) - plainly("f", n), r = plainly("r", n) - demand("r", n);
    return { f: front(n, f), r: moved(n, r) - front(n, r) };
  };
  return { moved: (n) => { const { f, r } = at(n); return f + r; }, share: (n) => { const { f, r } = at(n); return f + r ? f / (f + r) : m.share(n); } };
}
export function grow(terms: readonly Term[], where: At): Terms {
  const start = plain(where.car, 0.5), put = (m: Terms, t: Term) => ({ ...m, ...t.replace(m, where) }), force = (t: Term) => { const x = t.replace(start, where); return "demand" in x || "grip" in x; };
  const [loads, forces] = [terms.filter((t) => !force(t)), terms.filter(force)];
  const still = loads.reduce(put, start);
  return forces.reduce((m, t) => { const next = put(m, t); return next.demand === m.demand ? next : { ...next, ...carry(still, next.demand, start.demand) }; }, still);
}

export interface Explained {
  /** 哪一章 */
  id: string; covers: readonly CauseId[];
  /** 小模型换上这一章以后的平衡，比换上以前多了多少 */
  small: number; smallBy: number;
  /** 完整计算只打开到这几件事时的平衡，和多了多少 */
  real: number; realBy: number;
}
/** 已经讲过的零件，小模型自己算出来多少，完整计算是多少；left 是还没有哪一章讲到的 */
export function explained(terms: readonly (Term & { id: string })[], where: At): { from: number; rows: Explained[]; left: number } {
  const on: CauseId[] = [], told = new Set<Term>(terms.filter((t) => !t.covers.length)), rows: Explained[] = [];
  // 没有替谁补上什么的章（防倾杆算出 λ），本来就是小模型的一部分。换的先后永远是阅读的先后
  const small = () => balance(limits(grow(terms.filter((t) => told.has(t)), where)));
  const from = small();
  let s = from, r = engine(where, on).balance;
  for (const t of terms) {
    if (!t.covers.length) continue;
    told.add(t); on.push(...t.covers);
    const next = small(), real = engine(where, on).balance;
    rows.push({ id: t.id, covers: t.covers, small: next, smallBy: next - s, real, realBy: real - r });
    s = next; r = real;
  }
  return { from, rows, left: engine(where).balance - r };
}
