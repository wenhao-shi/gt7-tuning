import { PHASES } from "../engine/index.ts";
import { CORNERS, PHASE, VERDICT } from "../library/index.ts";
import { Glass } from "./Glass.tsx";
import { useLab } from "./lab.ts";
import { cellWords, shiftOf } from "./words.ts";

/** 高速在上，低速在下。数字是资料库里的第几个弯 */
const ROWS = CORNERS.map((_, i) => i).reverse();

/** 平衡表：三个弯 × 入弯、弯中、出弯。点一格，回放停到那一刻 */
export function Table() {
  const { base, now, mode, corner, phase, show } = useLab();
  return (
    <Glass className="balance" aria-label="平衡表">
      <table>
        <thead><tr><td />{PHASES.map((p) => <th key={p} scope="col">{PHASE[p]}</th>)}</tr></thead>
        <tbody>
          {ROWS.map((i) => (
            <tr key={CORNERS[i].id}>
              <th scope="row">{CORNERS[i].name}</th>
              {PHASES.map((p) => {
                const a = base.table[i].cells[p], b = now.table[i].cells[p], { toward, by } = shiftOf(a.balance, b.balance);
                return (
                  <td key={p}>
                    <button className="cell" aria-pressed={mode === "corner" && corner === i && phase === p} onClick={() => show(i, p)}>
                      <strong>{cellWords(b)}</strong>
                      <span>{toward === "none" ? "几乎不变" : `往${VERDICT[toward]} ${by.toFixed(1)}`}</span>
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Glass>
  );
}
