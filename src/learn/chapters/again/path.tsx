import { Art, line, Show, type P2 } from "../../kit/draw.tsx";
import { once, pts } from "../../kit/format.ts";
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
export const trips = once(() => ({ ...rough().find((r) => r.covers.includes("push"))!, ...trip(4, "r") }));
/** 每一步是哪一章的 */
const STEP: Record<string, string> = { "squash,lean": "轮胎压扁，重心歪出", links: "摆臂传走", camber: "轮子不直", push: "后轮推车", slant: "车头车轮斜着", diff: "差速器", air: "下压力", toe: "束角" };
const ROWS = [["kept", "用原来的"], ["says", "用起点的"], ["along", "沿路平均"], ["is", "实际"]] as const;
export function Path() {
  const push = trips(), rows = rough(), Z = 350, X = (v: number) => Z + v * 100 * 27, two: Num = (t) => during(t, 1);
  return (
    <Art label={`推车换进来，后轴的极限往下走，e 沿路先鼓起来再落回去，沿路取平均估出来的最接近实际。八步里，估的和实际：${rows.map((r) => `${STEP[r.covers.join()]} ${pts(r.says)} 和 ${pts(r.is)}`).join("；")}`}>
      <Push d={push} on={(t) => during(t, 0)} />
      <Show on={two}>
        <text x={Z - 10} y={24} textAnchor="end" className="dim">← 往甩尾</text><text x={Z + 10} y={24} className="dim">往推头 →</text><text x={650} y={24} textAnchor="end">估的</text><text x={716} y={24} textAnchor="end">实际</text>
        <path className="even" d={line([Z, 40], [Z, 580])} />
        {rows.map((r, i) => { const y = 54 + i * 66, far = r.covers.includes("push"); return <g key={r.covers.join()}><text x={0} y={y + 30}>{STEP[r.covers.join()]}</text><Bar a={Z} b={X(r.says)} y={y} h={20} c="hollow" /><Bar a={Z} b={X(r.is)} y={y + 22} h={20} c={far ? "more" : "front"} /><text x={650} y={y + 30} textAnchor="end">{pts(r.says)}</text><text x={716} y={y + 30} textAnchor="end">{pts(r.is)}</text></g>; })}
      </Show>
    </Art>
  );
}
/** 推车那一步：上面是后轴的 e，极限往左走；下面是四种估法和实际 */
function Push({ d, on }: { d: ReturnType<typeof trips>; on: Num }) {
  const X = (n: number) => 70 + ((n - 1.325) / 0.085) * 620, Y = (e: number) => 300 - (e / 5.4) * 232, [from, to] = d.at, avg = Y(d.mean), wall = X(d.curve.reduce((p, q) => (q[1] > p[1] ? q : p))[0]), zero = 680, says = [quote("pushKept"), quote("pushSays"), quote("pushAlong"), quote("pushIs")];
  return (
    <>
      <Show on={on}>
        <g className="axis">{[0, 1, 2, 3, 4, 5].map((e) => <g key={e}><path className={e ? undefined : "base"} d={line([70, Y(e)], [690, Y(e)])} /><text x={60} y={Y(e) + 7} textAnchor="end">{e}</text></g>)}<text x={690} y={336} textAnchor="end">后轴的极限（g）← 往左走</text></g>
        {dash([wall, 62], [wall, 300])}<text x={wall} y={52} textAnchor="middle">前轴快用满</text>
        <path className="line b" d={line(...d.curve.map(([n, e]): P2 => [X(n), Y(e)]))} /><path className="mark" d={line([X(from), avg], [X(to), avg])} />
        <circle className="was" cx={X(from)} cy={Y(d.from)} r={7} /><circle className="now" cx={X(to)} cy={Y(d.to)} r={7} />
        <text x={X(from) + 14} y={Y(d.from) + 8}>起点</text><text x={X(to) - 14} y={Y(d.to) + 8} textAnchor="end">终点</text>
        {ROWS.map(([key, name], i) => { const y = 392 + i * 50, b = zero + d[key] * 4300; return <g key={key}><text x={0} y={y + 22}>{name}</text><Bar a={zero} b={b} y={y} h={30} c={key === "is" ? "more" : key === "along" ? "front" : "rear"} /><text x={b - 12} y={y + 23} textAnchor="end">{says[i]}</text></g>; })}
        <path className="mark" d={line([zero, 380], [zero, 586])} />
      </Show>
      <Mark s="er" on={on} at={[72, 30]} say="后轴每快一成，多亏几成" />
      <Mark s="er" on={on} at={[X(1.346), avg - 12]} before="平均 " />
    </>
  );
}
