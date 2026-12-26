import { Art, line, Show, type P2 } from "../../kit/draw.tsx";
import { once } from "../../kit/format.ts";
import { during } from "../../kit/scrub.ts";
import { limits } from "../../model/car.ts";
import { at } from "../../model/gap.ts";
import { grow } from "../../model/grow.ts";
import { Bar, dash, Mark, quote, type Num } from "./car.tsx";
import { fades, mean, rough, TERMS } from "./model.ts";

/* path：估一步的大小，要用路上的 e */

/** 换进第 n 章时，一根轴的极限从哪里走到哪里，e 沿路是多少，另一根轴在哪里快用满 */
const trip = (upTo: number, a: "f" | "r") => {
  const old = limits(grow(TERMS.slice(0, upTo), at())), m = grow(TERMS.slice(0, upTo + 1), at()), now = limits(m), from = old[a], to = now[a], lo = Math.min(from, to), hi = Math.max(from, to);
  return { from: fades(m, a, from), to: fades(m, a, to), at: [from, to] as const, mean: mean(m, a, from, to), curve: Array.from({ length: 49 }, (_, i): P2 => { const n = lo + ((hi - lo) * i) / 48; return [n, fades(m, a, n)]; }) };
};
export const trips = once(() => { const say = rough(), row = (id: "push" | "air") => say.find((r) => r.covers.includes(id))!; return { push: { ...trip(4, "r"), ...row("push"), mean: trip(4, "r").mean }, air: { ...trip(6, "f"), ...row("air"), mean: trip(6, "f").mean } }; });
const ROWS = [["kept", "用原来的"], ["says", "用起点的"], ["along", "沿路平均"], ["is", "实际"]] as const;
export function Path() {
  const { push, air } = trips();
  return (
    <Art label={`推车换进来，后轴的极限往下走，e 沿路先鼓起来再落回去；下压力换进来，前轴的极限往上走，e 先掉到负的再回到零。沿路取平均估出来的，最接近实际`}>
      <One id="push" s="er" d={push} on={(t) => during(t, 0)} x={[1.325, 1.41]} y={[0, 5.4]} ticks={[0, 1, 2, 3, 4, 5]} axle="后轴" other="前轴快用满" says={[quote("pushKept"), quote("pushSays"), quote("pushAlong"), quote("pushIs")]} zero={680} k={4300} />
      <One id="air" s="ef" d={air} on={(t) => during(t, 1)} x={[1.385, 1.51]} y={[-0.6, 0.2]} ticks={[-0.6, -0.4, -0.2, 0, 0.2]} axle="前轴" other="后轴快用满" says={[quote("airKept"), quote("airSays"), quote("airAlong"), quote("airIs")]} zero={190} k={11000} />
    </Art>
  );
}
function One({ s, d, on, x: [x0, x1], y: [y0, y1], ticks, axle, other, says, zero, k }: { id: string; s: "ef" | "er"; d: ReturnType<typeof trips>["push"]; on: Num; x: P2; y: P2; ticks: number[]; axle: string; other: string; says: string[]; zero: number; k: number }) {
  const X = (n: number) => 70 + ((n - x0) / (x1 - x0)) * 620, Y = (e: number) => 300 - ((e - y0) / (y1 - y0)) * 232, [from, to] = d.at, right = to > from, avg = Y(d.mean), wall = X(d.curve.reduce((p, q) => (Math.abs(q[1]) > Math.abs(p[1]) ? q : p))[0]);
  return (
    <>
      <Show on={on}>
        <g className="axis">{ticks.map((e) => <g key={e}><path className={e ? undefined : "base"} d={line([70, Y(e)], [690, Y(e)])} /><text x={60} y={Y(e) + 7} textAnchor="end">{e < 0 ? `−${-e}` : e}</text></g>)}<text x={690} y={336} textAnchor="end">{axle}的极限（g）{right ? "往右走 →" : "← 往左走"}</text></g>
        {dash([wall, 62], [wall, 300])}<text x={wall} y={52} textAnchor="middle">{other}</text>
        <path className="line b" d={line(...d.curve.map(([n, e]): P2 => [X(n), Y(e)]))} /><path className="mark" d={line([X(from), avg], [X(to), avg])} />
        <circle className="was" cx={X(from)} cy={Y(d.from)} r={7} /><circle className="now" cx={X(to)} cy={Y(d.to)} r={7} />
        <text x={X(from) + (right ? -14 : 14)} y={Y(d.from) + 8} textAnchor={right ? "end" : "start"}>起点</text><text x={X(to) + (right ? 14 : -14)} y={Y(d.to) + 8} textAnchor={right ? "start" : "end"}>终点</text>
        {ROWS.map(([key, name], i) => { const y = 392 + i * 50, v = d[key], b = zero + v * k * (right ? 1 : 1); return <g key={key}><text x={right ? 0 : 0} y={y + 22}>{name}</text><Bar a={zero} b={b} y={y} h={30} c={key === "is" ? "more" : key === "along" ? "front" : "rear"} /><text x={b + (v > 0 ? 12 : -12)} y={y + 23} textAnchor={v > 0 ? "start" : "end"}>{says[i]}</text></g>; })}
        <path className="mark" d={line([zero, 380], [zero, 586])} />
      </Show>
      <Mark s={s} on={on} at={[72, 30]} say={`${axle}每快一成，多亏几成`} />
      <Mark s={s} on={on} anchor={right ? "end" : "start"} at={right ? [X(1.49), avg + 32] : [X(1.336), avg - 12]} before="平均 "></Mark>
    </>
  );
}
