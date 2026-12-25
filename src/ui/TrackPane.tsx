import { useMemo } from "react";
import { balanceTable, drive, NEUTRAL, PACE, PHASES, sampleAt, type BalanceCell, type Phase } from "../engine/index.ts";
import { CORNERS, GT3, PHASE } from "../library/index.ts";
import { cellWords, points, shiftOf, signed } from "./explain.ts";
import { clock, useLab } from "./store.ts";
import { Key } from "./Timeline.tsx";

const ARROW = { understeer: "↑", none: "", oversteer: "↓" }, TOWARD = { understeer: "往推头", none: "几乎不变", oversteer: "往甩尾" };

function Shift({ a, b, full }: { a: BalanceCell; b: BalanceCell; full: boolean }) {
  const { toward, by } = shiftOf(a.balance, b.balance);
  if (toward === "none") return <span className="text-dim">{full ? TOWARD.none : "不变"}</span>;
  return <span className="whitespace-nowrap">{ARROW[toward]}{full ? ` ${TOWARD[toward]} ` : <span className="sr-only">{TOWARD[toward]}</span>}<span className="font-num">{by.toFixed(1)}</span></span>;
}
const Line = ({ which, cell }: { which: "a" | "b"; cell: BalanceCell }) => (
  <span className="flex items-center gap-2 whitespace-nowrap">
    <Key which={which} label={false} /><span className="sr-only">{which === "a" ? "原始" : "改后"}</span>
    {cellWords(cell)}<span className="font-num ml-auto">{signed(cell.balance)}</span>
  </span>
);

const pct = (x: number) => `${Math.round(x * 100)}%`;
const { body: { value: body }, tyre: { value: tyre } } = GT3;
/** 数字靠什么得出，以及表里看不出什么。数值直接取自资料库 */
const BASIS: [string, string][] = [
  ["制动分配", `前轮 ${pct(body.brakeFront)}，假设。入弯一列受它影响最大`],
  ["差速器", "扭矩数值是假设，没有查到真实 GT3 的数据。出弯一列受它影响最大"],
  ["下压力和阻力", "由另一辆车的一次仿真推断，可信度低。高速弯受它影响最大"],
  ["弯道", `半径 ${CORNERS.map((c) => c.radius).join("、")} 米，都转 ${CORNERS[0].angle}°，假设。换个转角，数字也会变，低速弯出弯最明显`],
  ["车身", `前轴承担车重的 ${pct(body.frontWeight)}、重心高 ${body.cgHeight} 米、车头转动的惯性，都是假设`],
  ["轮胎", `摩擦系数 ${tyre.mu0}，以及压得越重、抓地效率越低的程度，都是假设`],
  ["中性的范围", `正负 ${pct(NEUTRAL)} 以内，假设`],
];
const LIMITS = [
  "每格只是一个阶段里的一个点。同一个阶段里，前一刻和后一刻可能差很多。",
  "读数位置固定：入弯读方向打到四分之三时，弯中读弯道正中，出弯读方向回掉四分之一时。",
  `车速是原始设定在回放里过弯道正中的速度。回放车速的平方是极限的 ${pct(PACE)}，表里的百分比不受这个比例影响。`,
];

/** 转向特性总表：三个弯 × 三个阶段，原始、改后和变化各一行。点一格，去看回放里的那一刻 */
export function TrackPane({ main }: { main: boolean }) {
  const { cars, cornerIndex, selectCorner, set } = useLab();
  const rows = useMemo(() => {
    const b = balanceTable(cars.b, CORNERS);
    return balanceTable(cars.a, CORNERS).map(({ corner, cells }, i) => ({
      corner, a: cells, b: b[i].cells, kmh: sampleAt(drive(cars.a, corner), cells.mid.at).speed * 3.6,
    }));
  }, [cars]);
  const show = (row: number, at: number) => {
    selectCorner(row);
    set({ view: "motion" });
    const { frames } = useLab.getState().cmp.a;
    clock.t = frames.find((f) => f.s >= at)!.t;
  };
  const small = (a: BalanceCell, b: BalanceCell) => (
    <span className="flex items-center gap-2 whitespace-nowrap">
      <span className="max-sm:hidden">
        {([["a", a], ["b", b]] as const).map(([k, c]) => (
          <span key={k} className="flex items-center gap-1.5"><Key which={k} label={false} />{cellWords(c, false)}</span>
        ))}
      </span>
      <Shift a={a} b={b} full={false} />
    </span>
  );
  const large = (row: number, p: Phase, a: BalanceCell, b: BalanceCell) => (
    <button onClick={() => show(row, a.at)}
      className="group block w-full rounded border border-line px-3 py-1.5 text-left hover:bg-raised">
      <Line which="a" cell={a} /><Line which="b" cell={b} />
      <span className="mt-0.5 flex justify-between gap-2">
        <Shift a={a} b={b} full />
        <span className="text-xs whitespace-nowrap text-dim group-hover:text-text">
          <span className="sr-only">{CORNERS[row].name}{PHASE[p]}，</span>看回放 ›
        </span>
      </span>
    </button>
  );
  return (
    <div className={`h-full overflow-auto ${main ? "px-6 pt-24 pb-5 text-sm" : "px-4 pt-9 pb-3 text-xs"}`}>
      {!main && <p className="absolute top-3 right-4 text-dim">↑ <span className="max-sm:hidden">往</span>推头 ↓ <span className="max-sm:hidden">往</span>甩尾</p>}
      <table className={`w-full ${main ? "min-w-[620px] table-fixed" : ""}`}>
        <thead><tr className="text-left text-dim">
          <th className={main ? "w-24" : ""}><span className="sr-only">弯道</span></th>
          {PHASES.map((p) => <th key={p} className={`pb-1 font-normal ${main ? "pl-3" : ""}`}>{PHASE[p]}</th>)}
        </tr></thead>
        <tbody>
          {rows.map(({ corner, a, b, kmh }, i) => (
            <tr key={corner.id} className={main ? "" : "border-t border-line"}>
              <th className={`pr-2 text-left font-normal whitespace-nowrap ${main ? "" : "py-1"}`}>
                <span className={main || i === cornerIndex ? "font-semibold" : "text-dim"}>{corner.name}</span>
                {main && <span className="block text-xs text-dim">约 {kmh.toFixed(0)} km/h</span>}
              </th>
              {PHASES.map((p) => <td key={p} className={main ? "py-1 pl-2" : "py-1"}>{main ? large(i, p, a[p], b[p]) : small(a[p], b[p])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {main && (
        <div className="mt-3 space-y-1.5 text-xs leading-relaxed text-dim">
          <p>
            <b className="font-semibold text-text">怎么看：</b>
            继续加快时，前轮先用完抓地是推头（正数），后轮先用完是甩尾（负数），{points(NEUTRAL)}% 以内算中性。
            数字是后轮比前轮多出或少了多少余地，按车速的平方算。“后轮空转”是有后轮先打滑，不等于车尾甩出去。
          </p>
          <p>
            <b className="font-semibold text-text">有多可信：</b>
            制动分配、差速器、轮胎、重心和弯道尺寸是假设，下压力是推断。箭头说的变化方向比较可靠，单格写推头还是甩尾只能参考，接近 0 的尤其如此。
          </p>
          <details>
            <summary className="w-fit cursor-pointer text-text underline underline-offset-4">逐项看假设，以及这张表看不出什么</summary>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              {BASIS.map(([name, what]) => <div key={name} className="contents"><dt className="text-text">{name}</dt><dd>{what}</dd></div>)}
            </dl>
            <ul className="mt-3 list-disc space-y-1 pl-4">{LIMITS.map((x) => <li key={x}>{x}</li>)}</ul>
          </details>
        </div>
      )}
    </div>
  );
}
