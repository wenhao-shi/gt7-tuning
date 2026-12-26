import { solve } from "../../../assembly/index.ts";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { Art, line, Show, Vec } from "../../kit/draw.tsx";
import { num, once, pct, share } from "../../kit/format.ts";
import { during, since } from "../../kit/scrub.ts";
import { STOCK, SWING, type Bars } from "../arb/index.ts";
import { dash, HT, LR, Mark, Top, type Num } from "./car.tsx";
import { doubted, DOUBTS, full, HARD } from "./model.ts";
import { waste } from "./waste.ts";

/* 什么时候不灵，假设换一换还剩什么 */
const cells = (b: Bars) => { const { mid, exit } = solve({ ...DEFAULT_SETUP, "arb.f": b.f, "arb.r": b.r }).table[1]!.cells; return { mid: mid.balance, exit: exit.balance }; };
const reachable = once(() => [SWING, STOCK, HARD].map(cells));
/** fails：出弯时两根杆挪不过零；挪载荷省不下多少 */
export function Fails() {
  const one: Num = (t) => during(t, 0), two: Num = (t) => since(t, 1), [lo, now, hi] = reachable(), X = (b: number) => 570 + b * 100 * 19, rows = [{ name: "弯中，匀速", k: "mid" as const, y: 96, push: 34 }, { name: "出弯，踩着油门", k: "exit" as const, y: 344, push: 92 }];
  const lam = full(STOCK).share, U = (l: number) => 110 + (l - 0.2) * 930, V = (w: number) => 440 - w * 1900;
  return (
    <Art label={`两根杆全部用上，弯中的平衡能在 ${pct(lo!.mid)} 到 ${pct(hi!.mid)} 之间挪，出弯只能在 ${pct(lo!.exit)} 到 ${pct(hi!.exit)} 之间挪。前轴搬 ${share(lam, 1)}，亏得只比各搬一半多 ${pct(waste(lam))}`}>
      <Show on={one}>
        <path className="even" d={line([X(0), 60], [X(0), 560])} /><text x={X(0) - 10} y={40} textAnchor="end" className="dim">← 车尾先滑</text><text x={X(0) + 10} y={40} className="dim">车头先滑 →</text>
        {rows.map(({ name, k, y, push }) => { const a = X(lo![k]), b = X(hi![k]), left = k === "exit"; return <g key={k}>
          <Top x={60} y={y + 82} k={40} />{[-1, 1].map((s) => <Vec key={s} className={left ? "b" : ""} from={[60 + s * (HT * 40 + 14), y + 82 + LR * 40 + 20]} to={[60 + s * (HT * 40 + 14), y + 82 + LR * 40 + 20 - push]} />)}
          <text x={130} y={y + 14}>{name}</text><path className="thin" d={line([130, y + 82], [700, y + 82])} /><rect className={left ? "more" : "rear"} x={a} y={y + 64} width={b - a} height={36} /><path className="even" d={line([X(now![k]), y + 54], [X(now![k]), y + 110])} />
          <text x={left ? a : X(0) - 10} y={y + 132} textAnchor={left ? "middle" : "end"}>{pct(lo![k])}</text><text x={left ? b : X(0) + 8} y={y + 132} textAnchor={left ? "middle" : "start"}>{pct(hi![k])}</text><text x={left ? X(now![k]) : X(0) - 10} y={y + 46} textAnchor={left ? "middle" : "end"}>原始 {pct(now![k])}</text></g>; })}
        <text x={130} y={576} className="dim">带子：两根杆全部用上，能挪多远</text>
      </Show>
      <Show on={two}>
        <path className="base thin" d={line([110, 70], [110, 440], [690, 440])} /><text x={110} y={44}>两根轴一共多亏几成</text><g className="axis">{[0, 0.05, 0.1, 0.15].map((w) => <g key={w}><path d={line([110, V(w)], [690, V(w)])} /><text x={100} y={V(w) + 7} textAnchor="end">{(w * 100).toFixed(0)}%</text></g>)}{[0.3, 0.5, 0.7].map((l) => <text key={l} x={U(l)} y={472} textAnchor="middle">{l}</text>)}</g>
        <path className="line" d={line(...Array.from({ length: 41 }, (_, i): [number, number] => { const l = 0.3 + (0.4 * i) / 40; return [U(l), V(waste(l))]; }))} />{dash([U(0.5), V(0)], [U(0.5), 200])}<text x={U(0.5) - 10} y={196} textAnchor="end">各搬一半</text>
        <circle className="here" cx={U(lam)} cy={V(waste(lam))} r={8} /><text x={U(0.62)} y={384}>这辆车</text><text x={U(0.62)} y={416}>只多亏 {share(waste(lam), 1)}</text>
      </Show>
      <Mark s="lam" on={two} anchor="end" at={[690, 514]} before="前轴搬几成 " after=" →" />
    </Art>
  );
}

const rows = once(() => DOUBTS.map((x) => ({ name: x.name, ...doubted(x) })));
/** doubts：没有实测的几个数换到合理范围的一头。点是现在的平衡，带子是两根杆能挪到的 */
export function Doubts() {
  const X = (b: number) => 420 + b * 100 * 20;
  return (
    <Art h={620} label={rows().map((r) => `${r.name}：现在 ${pct(r.balance)}，两根杆能动 ${num(r.swing * 100, 1)} 点`).join("；")}>
      <text x={X(0) - 10} y={22} textAnchor="end" className="dim">← 车尾先滑</text><text x={X(0) + 10} y={22} className="dim">车头先滑 →</text><text x={712} y={54} textAnchor="end" className="dim">能动几点</text><path className="even" d={line([X(0), 34], [X(0), 612])} />
      {rows().map((r, i) => { const y = 64 + i * 92, odd = r.swing < 0.01; return <g key={r.name}><text className="clear" x={0} y={y + 16}>{i ? r.name : "实验室现在用的"}</text><path className="thin" d={line([90, y + 50], [560, y + 50])} /><rect className={odd ? "warn" : "rear"} x={X(Math.min(r.lo, r.hi))} y={y + 34} width={Math.max(4, Math.abs(X(r.hi) - X(r.lo)))} height={32} />
        <circle className={i ? "now" : "here"} cx={X(r.balance)} cy={y + 50} r={8} /><text x={r.balance > 0 ? X(r.hi) + 12 : Math.min(X(r.lo), X(r.balance)) - 14} y={y + 58} textAnchor={r.balance > 0 ? "start" : "end"}>{pct(r.balance)}</text><text x={712} y={y + 58} textAnchor="end">{num(r.swing * 100, 1)}</text></g>; })}
    </Art>
  );
}
