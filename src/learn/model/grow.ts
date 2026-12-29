import type { Term } from "../chapter.ts";
import { balance, limits, plain, type Terms } from "./car.ts";
import { engine, type At, type CauseId } from "./gap.ts";

/*
 * 小模型一章一章长大。它从第一页的五项开始；一章把哪一项讲细了，就在自己的文件夹里写一个 Term 换掉那一项，
 * 不用改别的章，也不用改这里。
 *
 * 换的时候先换“压着多少”（weight、moved、share），再换“要出多少、能出多少”（demand、grip），同一类里按阅读的先后。
 * 后轮要推多少，得看四个轮子最后各压着多少；要是先算推力再加上下压力，推力就按没有下压力的车算了。
 *
 * 从“轮子斜着”那一章起，载荷和侧向力互相牵着：前轴要出多少改变四个轮子压着多少，压着多少又改变要出多少。这些由 turn.ts 一起解，
 * 差速器和束角各自往里再加一样东西，不用回头改前面的章。
 */
export function grow(terms: readonly Term[], where: At, on?: readonly CauseId[]): Terms {
  const start = plain(where.car, 0.5), put = (m: Terms, t: Term) => ({ ...m, ...t.replace(m, where, on) }), force = (t: Term) => { const x = t.replace(start, where, on); return "demand" in x || "grip" in x; };
  const [loads, forces] = [terms.filter((t) => !force(t)), terms.filter(force)];
  const still = loads.reduce(put, start);
  return forces.reduce(put, still);
}
/** 只打开 on 里几件事的小模型，和 gap.ts 的 engine 一样随便挑。一章管两件事的，也可以只开一件 */
export const partly = (terms: readonly Term[], where: At, on: readonly CauseId[]) => grow(terms.filter((t) => !t.covers.length || t.covers.some((c) => on.includes(c))), where, on);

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
