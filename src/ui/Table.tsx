import { useRef } from "react";
import { NEUTRAL, PACE, PHASES, sampleAt, type BalanceCell } from "../engine/index.ts";
import { ASSUMPTIONS, CAUSE, CORNERS, EXIT_CAUSES, EXIT_WHY, PHASE, sameSetup } from "../library/index.ts";
import { Glass } from "./Glass.tsx";
import { headlineOf } from "./headline.ts";
import { useLab } from "./lab.ts";
import { cellWords, num, shiftOf, STEADY } from "./words.ts";

/** 高速在上，低速在下。数字是资料库里的第几个弯 */
const ROWS = CORNERS.map((_, i) => i).reverse();
/** 光点横线从正中到一头代表多少。再大就停在头上 */
const REACH = 0.3;

/** 靠左是车头先滑，靠右是车尾先滑 */
function Beam({ a, b }: { a: number; b: number }) {
  const at = (v: number) => Math.min(97, Math.max(3, 50 - (v / REACH) * 50)), [xa, xb] = [at(a), at(b)];
  return (
    <span className="beam" aria-hidden="true">
      <i className="zero" /><i className="moved" style={{ left: `${Math.min(xa, xb)}%`, width: `${Math.abs(xa - xb)}%` }} />
      <i className="dot" data-which="a" style={{ left: `${xa}%` }} /><i className="dot" data-which="b" style={{ left: `${xb}%` }} />
    </span>
  );
}
function Cell({ where, a, b, most, ...rest }: { /** 标题点名的、变化最大的那一格 */ most?: boolean; /** 读屏用：哪个弯、哪个阶段 */ where: string; a: BalanceCell; b: BalanceCell } & React.ComponentProps<"button">) {
  const { toward, by } = shiftOf(a.balance, b.balance), [verdict, how] = cellWords(b).split("，");
  return (
    <button className="cell" data-most={most || undefined} {...rest}>
      <span className="sr-only">{where}，{most && "变化最大，"}</span><strong>{verdict}</strong>{how && <em>{how}</em>}
      <Beam a={a.balance} b={b.balance} />
      <span className="shift">{toward === "none" ? "几乎不变" : <>{toward === "understeer" ? "车头" : "车尾"}<span className="wordy">更易滑</span> <b>{num(by, 1)}</b></>}</span>
    </button>
  );
}

const pct = (x: number) => `${Math.round(x * 100)}%`;
const LIMITS = [
  `每一格都是推算，不是回放里已经发生的事：假设同样的走法继续加快，前轮先用完抓地是转向不足，后轮先用完是转向过度，相差不到 ${pct(NEUTRAL)} 算中性（假设）。`,
  "推算时不管发动机够不够力：要的驱动力可能比发动机能给的还大，例如功率调低以后的高速弯出弯。回放里的车不会超过发动机能给的。",
  "图里的“已用抓地”是此刻用掉了多少，取一根轴上用得更多的那个车轮。它更高的那一头，不一定是继续加快时先用完的那一头。",
  `变化的数字是百分点，按车速的平方算。不到 ${STEADY} 写“几乎不变”：计算本身就有这么大的误差。`,
  "“后轮空转”是有后轮先打滑，不等于车尾甩出去。",
  "每格只读路上的一处：入弯读路弯到最急的四分之三处，弯中读弯道正中，出弯读弯度回掉四分之一处。说的是路有多弯，不是方向盘转了多少。前一刻和后一刻可能差很多。",
  "光点离正中很远时只宜粗看，真车到不了那里。看往哪边移，比看单格写什么更可靠。",
  "讲解和预设下面的那句话，都是在其他项不改时核对的。别的项改了很多，就以画面和数字为准。",
  `回放车速的平方是极限的 ${pct(PACE)}。两辆车走同一条路线，各自用自己极限的同一个比例。`,
];
function Trust() {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="pill glass" onClick={() => box.current!.showModal()}>靠哪些假设</button>
      <dialog ref={box} className="sheet" aria-labelledby="trust" onClick={(e) => { if (e.target === box.current) box.current.close(); }}>
        <div>
          <header><h2 id="trust">结果有多可信</h2><button className="pill filled" onClick={() => box.current!.close()}>关闭</button></header>
          <div className="pages" tabIndex={0} role="group" aria-label="说明">
          <h3>这张表怎么看</h3>
          <ul>{LIMITS.map((x) => <li key={x}>{x}</li>)}</ul>
          <h3>靠哪些假设</h3>
          <dl>{ASSUMPTIONS.map(({ name, text }) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
          </div>
        </div>
      </dialog>
    </>
  );
}

/** 右边：平衡表，三个弯 × 入弯、弯中、出弯。点一格，回放停到那一刻 */
export function Table() {
  const lab = useLab(), { base, now, waiting, mode, corner, phase, hideBody, show, set } = lab, { most } = headlineOf(lab);
  return (
    <div className="right">
      <Glass className="balance" aria-label="平衡表">
        <table aria-busy={waiting}>
          <thead><tr><td />{PHASES.map((p) => <th key={p} scope="col">{PHASE[p]}</th>)}</tr></thead>
          <tbody>
            {ROWS.map((i) => (
              <tr key={CORNERS[i].id}>
                <th scope="row">{CORNERS[i].name.replace("弯", "")}<em>{num(sampleAt(base.run(i), base.table[i].cells.mid.at).speed * 3.6)} km/h</em></th>
                {PHASES.map((p) => <td key={p}><Cell where={`${CORNERS[i].name}${PHASE[p]}`} a={base.table[i].cells[p]} b={now.table[i].cells[p]} most={most?.corner === i && most.phase === p} aria-pressed={mode === "corner" && corner === i && phase === p} onClick={() => show(i, p, true)} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="ends"><span>继续加快：靠左，车头先滑</span><span>靠右，车尾先滑</span></p>
        <p className="ends brief" aria-hidden="true"><span>数字：这一头更易滑了多少</span></p>
        {mode === "corner" && phase === "exit" && (
          <details className="explain">
            <summary>{EXIT_WHY.title}</summary>
            {!sameSetup(now.setup, base.setup) && <p>{EXIT_WHY.now[now.table[corner].cells.exit.verdict]}</p>}
            <p>{EXIT_WHY.text}</p>
            <p>原始设定下，{CORNERS[corner].name}的原因从大到小：{EXIT_CAUSES[CORNERS[corner].id].map((g) => g.map((c) => CAUSE[c]).join("和")).join("，")}。</p>
          </details>
        )}
      </Glass>
      <div className="row end">
        <Trust />
        <button className="pill glass" aria-pressed={hideBody} onClick={() => set({ hideBody: !hideBody })}>隐藏车身</button>
      </div>
    </div>
  );
}
