import { useContext, useEffect, useState } from "react";
import { useSeen } from "../../kit/controls.tsx";
import { Art, line, Show } from "../../kit/draw.tsx";
import { once, pts } from "../../kit/format.ts";
import { Room } from "../../kit/room.tsx";
import { during, since } from "../../kit/scrub.ts";
import { at, CAUSES, engine, type CauseId } from "../../model/gap.ts";
import { dash, type Num } from "./car.tsx";
import { ledger, pull, SETS, span } from "./model.ts";

/* pairs：先后随便排，每一步能差多少；哪几对互相牵得最紧 */

export const PAIRS: [CauseId, CauseId][] = [["push", "diff"], ["squash", "diff"], ["links", "diff"], ["links", "squash"], ["lean", "camber"]];
const SHORT: Record<CauseId, string> = { links: "摆臂传走", squash: "轮胎压扁", lean: "重心歪出", camber: "轮子不直", push: "后轮推车", slant: "车头车轮斜着", diff: "差速器", air: "下压力", toe: "束角" };
/** 全部组合都算过以后，再从里面取最小、最大和平均 */
export const orders = once(() => ({ spans: CAUSES.map((c) => span(c)), pairs: PAIRS.map(([x, y]) => pull(x, y)) }));
/** 离得还远就开始算，一小段一小段，页面不会卡住。没算完时先不画带子，名字和原来的那一格照样在 */
function useOrders(near: boolean) {
  const room = useContext(Room), [done, setDone] = useState(0), all = SETS.length;
  useEffect(() => { if (!near || done >= all) return; const t = setTimeout(() => { const to = Math.min(done + 6, all); for (let i = done; i < to; i++) engine(at(), SETS[i]!); setDone(to); }, 12); return () => clearTimeout(t); }, [near, done, all]);
  return room || typeof document === "undefined" || done >= all ? orders() : undefined;
}
/** 带子两头的数。会压到零线的，挪到零线另一边 */
const WIDE = 92, left = (x: number, zero: number) => (x > zero && x - WIDE < zero ? zero - 10 : x - 8), right = (x: number, zero: number) => (x < zero && x + WIDE > zero ? zero + 10 : x + 8);
export function Pairs() {
  const [ref, near] = useSeen("4000px"), all = useOrders(near), book = ledger(), one: Num = (t) => during(t, 0), X = (v: number) => 380 + v * 100 * 17.4, P = (v: number) => 440 + v * 100 * 58;
  return (
    <div className="fillup" ref={ref}><Art label={all ? `所有先后里，每一步最小和最大动几点：${all.spans.map((s) => `${SHORT[s.id]} ${pts(s.lo)} 到 ${pts(s.hi)}`).join("，")}。互相牵得最紧的：${PAIRS.map(([x, y], i) => `${SHORT[x]}和${SHORT[y]}平均 ${pts(all.pairs[i]!.mean)}`).join("，")}` : "九件事各自动几点"}>
      <Show on={one}>
        <text x={X(0) - 10} y={24} textAnchor="end" className="dim">← 往甩尾</text><text x={X(0) + 10} y={24} className="dim">往推头 →</text><path className="even" d={line([X(0), 40], [X(0), 580])} />
        {book.map((r, i) => { const s = all?.spans.find((x) => x.id === r.id), y = 56 + i * 58, flips = s && s.lo < -0.001 && s.hi > 0.001 && Math.min(-s.lo, s.hi) > 0.001; return (
          <g key={r.id}><text x={0} y={y + 24}>{SHORT[r.id]}</text>
            {s && <><rect className={flips ? "more" : "rear"} x={X(s.lo)} y={y + 4} width={Math.max(3, X(s.hi) - X(s.lo))} height={26} /><text x={left(X(s.lo), X(0))} y={y + 25} textAnchor="end">{pts(s.lo)}</text><text x={right(X(s.hi), X(0))} y={y + 25}>{pts(s.hi)}</text></>}
            <path className="even" d={line([X(r.by), y - 4], [X(r.by), y + 38])} />
          </g>); })}
      </Show>
      {[{ on: (t: number) => during(t, 1), rows: [0, 1, 2] }, { on: (t: number) => since(t, 2), rows: [3, 4] }].map(({ on, rows }, g) => (
        <Show key={g} on={on}>
          <text x={P(0) - 10} y={24} textAnchor="end" className="dim">← 更往甩尾</text><text x={P(0) + 10} y={24} className="dim">更往推头 →</text><path className="even" d={line([P(0), 40], [P(0), 560])} />
          {rows.map((i, j) => { const [x, y] = PAIRS[i]!, p = all?.pairs[i], top = 76 + j * (g ? 240 : 168); return (
            <g key={i}><text x={0} y={top + 6}>{SHORT[x]} 和 {SHORT[y]}</text>
              {p && <><rect className="rear" x={P(p.lo)} y={top + 28} width={P(p.hi) - P(p.lo)} height={30} />{dash([P(0), top + 78], [P(p.mean), top + 78])}<circle className="here" cx={P(p.mean)} cy={top + 43} r={10} /><text x={left(P(p.lo), P(0))} y={top + 51} textAnchor="end">{pts(p.lo)}</text><text x={right(P(p.hi), P(0))} y={top + 51}>{pts(p.hi)}</text><text {...(Math.abs(P(p.mean) - P(0)) > 80 ? { x: P(p.mean), textAnchor: "middle" } : p.mean < 0 ? { x: P(0) - 10, textAnchor: "end" } : { x: P(0) + 10 })} y={top + 104}>平均 {pts(p.mean)}</text></>}
            </g>); })}
        </Show>))}
    </Art></div>
  );
}
