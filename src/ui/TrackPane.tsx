import { useMemo } from "react";
import { balanceTable, NEUTRAL, PHASES, type BalanceCell } from "../engine/index.ts";
import { CORNERS, PHASE, REASON, VERDICT } from "../library/index.ts";
import { clock, useLab } from "./store.ts";
import { Key } from "./Timeline.tsx";

const signed = (x: number) => `${x > 0 ? "+" : x < 0 ? "−" : ""}${Math.abs(x * 100).toFixed(1)}%`;
const Cell = ({ which, cell, full }: { which: "a" | "b"; cell: BalanceCell; full: boolean }) => (
  <span className="flex items-center gap-2 whitespace-nowrap">
    <Key which={which} label={false} />{VERDICT[cell.verdict]}
    {full && <><span className="font-num">{signed(cell.balance)}</span><span className="text-dim">{REASON[cell.reason]}</span></>}
  </span>
);

/** 平衡表：三个弯 × 三个阶段，原始和改后各一行。点一格，去看回放里的那一刻 */
export function TrackPane({ main }: { main: boolean }) {
  const { cars, cornerIndex, selectCorner, set } = useLab();
  const a = useMemo(() => balanceTable(cars.a, CORNERS), [cars]), b = useMemo(() => balanceTable(cars.b, CORNERS), [cars]);
  const show = (row: number, at: number) => {
    selectCorner(row);
    set({ view: "motion" });
    const { frames } = useLab.getState().cmp.a;
    clock.t = frames.find((f) => f.s >= at)!.t;
  };
  return (
    <div className={`h-full overflow-y-auto ${main ? "px-6 pt-24 pb-5 text-sm" : "px-4 pt-9 pb-3 text-xs"}`}>
      <table className="w-full">
        <thead><tr className="text-left text-dim">
          <th><span className="sr-only">弯道</span></th>
          {PHASES.map((p) => <th key={p} className="pb-1 font-normal">{PHASE[p]}</th>)}
        </tr></thead>
        <tbody>
          {CORNERS.map((c, i) => (
            <tr key={c.id} className="border-t border-line">
              <th className={`py-1.5 pr-3 text-left whitespace-nowrap ${i === cornerIndex ? "font-semibold" : "font-normal text-dim"}`}>{c.name}</th>
              {PHASES.map((p) => {
                const both = <><Cell which="a" cell={a[i].cells[p]} full={main} /><Cell which="b" cell={b[i].cells[p]} full={main} /></>;
                return <td key={p} className="py-1.5">
                  {main ? <button className="rounded p-1 text-left hover:bg-raised" onClick={() => show(i, a[i].cells[p].at)}>{both}</button> : both}
                </td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {main && (
        <p className="mt-4 text-xs leading-relaxed text-dim">
          沿同一条路线继续加快，前轮先用满是推头（正数），后轮先用满是甩尾（负数），相差 {NEUTRAL * 100}% 以内算中性。
          入弯读弯度打到四分之三的那一刻，弯中读弯心，出弯读弯度回掉四分之一的那一刻。点一格可以看回放里的那一刻。
        </p>
      )}
    </div>
  );
}
