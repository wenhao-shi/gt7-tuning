import { Art, line, Show, usePx, Vec, type P2 } from "../../kit/draw.tsx";
import { buildPath } from "../../../engine/index.ts";
import { cornerOf } from "./lap.ts";
import { kit } from "../../kit/kit.tsx";
import { throttle } from "./driver.ts";
import { Axes, first, lean, Mini, only } from "./map.tsx";
import { carOf } from "./model.ts";

const { quote } = kit("choose"), LOOSE = { "diff.accel": 5 }, value = (s: string) => Number(s.replace("−", "-").replace("%", ""));
/** 方向回到这几成的时候，低速弯里各能接住多快、车手要多快 */
const { marks, step } = buildPath(cornerOf("slow")), LONG = marks.end - marks.exit;
export const BACK = Array.from({ length: Math.ceil(marks.end / step) }, (_, i) => (i * step - marks.exit) / LONG).filter((d) => d > 0.04 && d <= 0.52);
/** both：加速灵敏度减到 5，两种弯的弯中各往零走；然后是出弯能接住的油 */
export function Both() {
  const rows = [{ name: "低速弯弯中", was: quote("B1"), now: quote("diffSlow"), y: 190 }, { name: "高速弯弯中", was: quote("B7"), now: quote("diffFast"), y: 420 }], X = (b: number) => 440 + b * 38, px = usePx(), low = Math.max(24, 18 * px);
  const old = BACK.map((d) => throttle("slow", d)), now = BACK.map((d) => throttle("slow", d, carOf(LOOSE))), U = (d: number) => 90 + (d / 0.5) * 600, W = (a: number) => 480 - (a / 7) * 380, curve = (f: (i: number) => number) => line(...BACK.map((d, i): P2 => [U(d), W(f(i))]));
  return (
    <Art h={600} label={`加速灵敏度从 36 减到 5。低速弯弯中从 ${rows[0]!.was} 到 ${rows[0]!.now}，高速弯弯中从 ${rows[1]!.was} 到 ${rows[1]!.now}。出弯方向刚回一点时，后轮能接住的加速从 ${old[0]!.most.toFixed(1)} 减到 ${now[0]!.most.toFixed(1)} m/s²，车手只要 ${old[0]!.asks.toFixed(1)}`}>
      <Show on={only(0)}>
        <path className="mark" d={line([X(0), 90], [X(0), 520])} /><text className="dim" x={X(0)} y={74} textAnchor="middle">两根轴一起用满</text>
        {rows.map((r) => { const a = X(value(r.was)), b = X(value(r.now)); return <g key={r.name}><Mini x={62} y={r.y} long={120} warn={first(value(r.was))} turn={lean(value(r.was))} /><text x={0} y={r.y - 84}>{r.name}</text>
          <path className="thin" d={line([X(-8), r.y], [X(5), r.y])} /><path className="line a" d={line([a, r.y - 26], [a, r.y + 26])} /><path className="line b" d={line([b, r.y - 26], [b, r.y + 26])} /><Vec className="b" from={[a, r.y]} to={[b, r.y]} />
          <text className="dim" x={a} y={r.y - 38} textAnchor="middle">{r.was}</text><text x={b} y={r.y + 32 + low * 0.6} textAnchor="middle">{r.now}</text></g>; })}
        <text className="dim" x={X(-8)} y={570}>← 车尾先滑</text><text className="dim" x={716} y={570} textAnchor="end">车头先滑 →</text>
      </Show>
      <Show on={only(1)}>
        <Axes x={[90, 700]} y={[480, 90]} xs={[0, 0.1, 0.2, 0.3, 0.4, 0.5].map((d) => [U(d), d ? `${(d * 10).toFixed(0)} 成` : "0"])} ys={[0, 2, 4, 6].map((a) => [W(a), String(a)])} side="能加多快（m/s²）" name="低速弯出弯，方向回了几成" />
        <path className="line" d={curve((i) => old[i]!.asks)} /><path className="line b" d={curve((i) => now[i]!.most)} /><path className="line a" d={curve((i) => old[i]!.most)} />
        <path className="line a" d={line([110, W(6.4) - 5], [150, W(6.4) - 5])} /><text x={160} y={W(6.4)}>原来能接住的</text><path className="line b" d={line([110, W(6.4) + low * 1.2 - 5], [150, W(6.4) + low * 1.2 - 5])} /><text x={160} y={W(6.4) + low * 1.2}>松开后能接住的</text><text className="dim" x={U(0.49)} y={W(2.6)} textAnchor="end">车手要的</text>
        <path className="mark" d={line([U(0.05), 480], [U(0.05), W(old[0]!.most) - 6])} />
      </Show>
    </Art>
  );
}
