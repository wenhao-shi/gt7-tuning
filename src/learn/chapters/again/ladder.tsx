import { Fragment, useMemo, type ReactNode } from "react";
import { BOOK } from "../../book.ts";
import { A, Art, line, Show, Vec } from "../../kit/draw.tsx";
import { once, pct, pts } from "../../kit/format.ts";
import { during } from "../../kit/scrub.ts";
import { at, CAUSE, ladder, type CauseId } from "../../model/gap.ts";
import { explained } from "../../model/grow.ts";
import { RADIUS, REF } from "../../model/reference.ts";
import { Bar, Bright, dash, Mark, type Num } from "./car.tsx";
import { ends, ledger } from "./model.ts";

/* gap：九件事一件一件打开，两根轴的极限各走到哪里 */

/** 每一屏讲哪几件 */
export const KINDS: CauseId[][] = [[], ["links", "squash", "lean"], ["camber", "push"], ["slant", "diff", "toe"], ["air"]];
const NAME: Record<CauseId, [string, string]> = { links: ["摆臂传走", "一份"], squash: ["轮胎压扁", ""], lean: ["重心歪出", "去"], camber: ["轮子不直", ""], push: ["后轮推车", ""], slant: ["车头车轮", "斜着"], diff: ["差速器", ""], air: ["下压力", ""], toe: ["束角", ""] };
const walk = once(() => { const { from, steps } = ladder(at()), book = ledger(); let last = ends(from); return { from, end: steps.at(-1)!, rows: steps.map((s, i) => { const was = last; last = ends(s); return { id: s.id, by: s.by, was, now: last, f: book[i]!.f, r: book[i]!.r }; }) }; });
export function Ladder() {
  const { from, end, rows } = walk(), X = (n: number) => 150 + (n - 1.312) * 1750, Y = (i: number) => 92 + i * 43, first = ends(from), last = ends(end), stage = (id: CauseId) => KINDS.findIndex((k) => k.includes(id));
  return (
    <Art label={`九件事一件一件打开，两根轴的极限：${rows.map((r) => `${CAUSE[r.id]}，前轴 ${pct(r.f)}，后轴 ${pct(r.r)}，平衡 ${pts(r.by)}`).join("；")}`}>
      <g className="axis">{[1.35, 1.4, 1.45, 1.5].map((n) => <g key={n}><path d={line([X(n), 66], [X(n), Y(10) + 20])} /><text x={X(n)} y={Y(10) + 48} textAnchor="middle">{n.toFixed(2)}</text></g>)}<text x={160} y={Y(10) + 78}>横向几个 g 时用满，越靠右越晚</text></g>
      <text x={0} y={Y(0) + 8}>小模型</text><text x={0} y={Y(10) + 8}>完整计算</text>
      <Mark s="nf" at={[X(first.f), 66]} anchor="middle" before="前轴 " /><Mark s="nr" at={[X(first.r), 66]} anchor="middle" before="后轴 " />
      <Mark s="dB" at={[712, 66]} anchor="end" say="平衡动几点" />
      <Mark s="B" at={[712, Y(0) + 8]} anchor="end" after={` ${pct(from.balance)}`} />
      <Mark s="B" at={[712, Y(10) + 8]} anchor="end" after={` ${pct(end.balance)}`} />
      {[["f", first.f, last.f], ["r", first.r, last.r]].map(([a, x0, x1]) => <g key={a as string}>{dash([X(x1 as number), Y(9)], [X(x1 as number), Y(10)])}<Dot a={a as "f"} x={X(x0 as number)} y={Y(0)} /><Dot a={a as "f"} x={X(x1 as number)} y={Y(10)} /></g>)}
      {rows.map((r, i) => {
        const y = Y(i + 1), k = stage(r.id), on: Num = (t) => during(t, k), [name, more] = NAME[r.id], mid = (a: "f" | "r") => (X(r.was[a]) + X(r.now[a])) / 2, [lo, hi] = mid("f") < mid("r") ? (["f", "r"] as const) : (["r", "f"] as const), tight = mid(hi) - mid(lo) < 92, cross = (r.was.f - r.was.r) * (r.now.f - r.now.r) < 0 && Math.min(Math.abs(r.f), Math.abs(r.r)) > 0.01;
        return (
          <g key={r.id}>
            <Bright on={on} x={0} y={y + 8}>{name}{more && <tspan className="say-more">{more}</tspan>}</Bright><Bright on={on} x={712} y={y + 8} textAnchor="end">{pts(r.by)}</Bright>
            {(["f", "r"] as const).map((a) => { const x0 = X(r.was[a]), x1 = X(r.now[a]), far = Math.abs(x1 - x0) > 12; return (
              <g key={a}>{dash([x0, y - 43], [x0, y])}{far && <path className="line soft" d={line([x0, y], [x1, y])} />}
                <Show on={on}>{far && <Vec className="b" from={[x0, y]} to={[x1 - Math.sign(x1 - x0) * 8, y]} />}</Show>
                <Dot a={a} x={x1} y={y} />
                {Math.abs(r[a]) >= 0.0005 && <Show on={on}><text {...(cross ? { x: x1 + (r.now[a] < r.now[a === "f" ? "r" : "f"] ? -30 : 30), textAnchor: r.now[a] < r.now[a === "f" ? "r" : "f"] ? "start" : "end" } : { x: tight ? (a === lo ? Math.max(x0, x1) + 6 : Math.min(x0, x1) - 6) : mid(a), textAnchor: tight ? (a === lo ? "end" : "start") : "middle" })} y={y - 11}>{pct(r[a])}</text></Show>}
              </g>); })}
          </g>); })}
    </Art>
  );
}
const Dot = ({ a, x, y }: { a: "f" | "r"; x: number; y: number }) => <A as="circle" className={a === "f" ? "light" : "dark"} cx={x} cy={y} r={7} />;

const CORNERS = [["慢弯", 20], ["中速弯", RADIUS], ["快弯", 130]] as const;
/** 三个弯，按梯子的次序：推车和斜着各动几点，加起来剩几点 */
export const halves = once(() => CORNERS.map(([name, radius]) => { const { steps } = ladder(at({}, REF, radius)), by = (id: CauseId) => steps.find((s) => s.id === id)!.by; return { name, radius, push: by("push"), slant: by("slant"), sum: by("push") + by("slant"), end: steps.at(-1)!.balance }; }));
/** two：来自同一个角度的两笔，方向相反，三个弯各抵掉多少 */
export function Two() {
  const Z = 306, X = (v: number) => Z + v * 100 * 29;
  return (
    <Art label={halves().map((c) => `${c.name} ${c.radius} 米：后轮还要推车 ${pts(c.push)}，车头和车轮斜着 ${pts(c.slant)}，加起来 ${pts(c.sum)}`).join("；")}>
      <text x={Z - 10} y={24} textAnchor="end" className="dim">← 往甩尾</text><text x={Z + 10} y={24} className="dim">往推头 →</text>
      {halves().map((c, i) => {
        const y = 48 + i * 186, rows = [{ name: "后轮还要推车", v: c.push, c: "rear" }, { name: "车头车轮斜着", v: c.slant, c: "front" }, { name: "加起来", v: c.sum, c: "more" }];
        return (
          <g key={c.name}><text x={0} y={y + 20}>{c.name}<tspan className="dim"> {c.radius} m</tspan></text>
            {rows.map((r, j) => { const Y = y + 32 + j * 42, left = r.v < 0; return <g key={r.name}><Bar a={X(0)} b={X(r.v)} y={Y} h={30} c={r.c} /><text x={X(r.v) + (left ? -10 : 10)} y={Y + 23} textAnchor={left ? "end" : "start"}>{pts(r.v)}</text><text x={Z + (left ? 12 : -12)} y={Y + 23} textAnchor={left ? "start" : "end"}>{r.name}</text></g>; })}
          </g>); })}
      <path className="even" d={line([Z, 40], [Z, 584])} />
    </Art>
  );
}

/** 哪几章已经替小模型补上了什么：它自己算出多少，完整计算是多少。一章也没有时不出现 */
export function Gap({ terms = BOOK.terms }: { terms?: typeof BOOK.terms }) {
  const { from, rows, left } = useMemo(() => explained(terms, at()), [terms]);
  if (!rows.length) return null;
  const N = ({ children }: { children: string }) => <data value="told">{children}</data>;
  return (
    <table className="values"><caption>有一章专门讲的零件，换进小模型以后自己算出来的，和完整计算对照。小模型这边先打开讲过的，再打开没讲的，所以和图里的同一格不一定一样大。</caption>
      <thead><tr><th scope="col">讲它的一章</th><th scope="col">小模型<wbr />变几点</th><th scope="col">完整计算<wbr />变几点</th><th scope="col">小模型<wbr />走到</th></tr></thead>
      <tbody>
        <tr><th scope="row">小模型</th><td /><td /><td><N>{pct(from)}</N></td></tr>
        {rows.map((r) => <tr key={r.covers.join()}><th scope="row">{BOOK.has(r.id) ? <a href={`#${r.id}`}>{BOOK.page(r.id).short}</a> : r.id}{rows.filter((x) => x.id === r.id).length > 1 && `：${r.covers.map((c) => CAUSE[c]).join("、")}`}</th><td><N>{pts(r.smallBy)}</N></td><td><N>{pts(r.realBy)}</N></td><td><N>{pct(r.small)}</N></td></tr>)}
        <tr><th scope="row">还没有<wbr />哪一章讲到的</th><td /><td><N>{pts(left)}</N></td><td /></tr>
      </tbody>
    </table>
  );
}
/** 这几件事由哪一章来讲：讲过了就给链接，还没有就写零件的名字 */
export function Owner({ causes, children, terms = BOOK.terms }: { causes: CauseId[]; children: ReactNode; terms?: typeof BOOK.terms }) {
  const by = terms.filter((t) => t.covers.some((c) => causes.includes(c)));
  return by.length ? <>{by.map((t, i) => <Fragment key={t.id}>{i > 0 && "，"}<a href={`#${t.id}`}>{BOOK.page(t.id).short}</a></Fragment>)}</> : <>{children}</>;
}
