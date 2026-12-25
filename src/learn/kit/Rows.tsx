import { useWidth } from "./controls.tsx";

export interface Row {
  id: string; name: string;
  /** 条从哪里到哪里；两头一样就只画一根短线 */
  from: number; to: number;
  /** 写在旁边的数 */
  say: string;
  /** line 是一个位置，不是一段；quiet 是陪衬的一条；b 是正在讲的那一条，红的 */
  tone?: "line" | "quiet" | "b";
  /** 前面多空一点，分组用 */
  gap?: boolean;
}
/** 一头尖的条，从 a 到 b，高 14 */
const point = (a: number, b: number, y: number) => { const neck = b - Math.sign(b - a) * Math.min(7, Math.abs(b - a)); return `M${a} ${y}H${neck}L${b} ${y + 7}L${neck} ${y + 14}H${a}Z`; };
/**
 * 横着的几条，每条一个名字、一个数，共用一根竖着的零线。
 * 宽屏：名字在左边一栏，数紧跟在条的右边。窄屏：名字和数单独占一行，条在它们下面，所以字不会压到条、零线和屏幕边上。
 */
export function Rows({ label, min, max, rows, sides, joined, aimed, tied }: {
  label: string; min: number; max: number; rows: Row[];
  /** 零线两边各是什么意思 */
  sides?: [string, string];
  /** 上一条的终点就是下一条的起点，用细线连起来 */
  joined?: boolean;
  /** 条的一头画成尖的，指着往哪边走。条很短、或者窄屏上没有连线时，也看得出先后 */
  aimed?: boolean;
  /** 连线画得亮一点，窄屏上也画 */
  tied?: boolean;
}) {
  const [ref, w] = useWidth(), wide = w > 520, left = wide ? 152 : 0, right = wide ? 62 : 1, H = wide ? 30 : 46, top = sides ? 30 : 6;
  const X = (v: number) => left + ((v - min) / (max - min)) * (w - left - right), tops: number[] = [];
  let y = top;
  for (const r of rows) { if (r.gap) y += wide ? 12 : 16; tops.push(y); y += H; }
  /** 条的上边，相对这一行 */
  const bar = wide ? 7 : 22;
  return (
    <div ref={ref}>
      <svg width={w} height={y + 4} viewBox={`0 0 ${w} ${y + 4}`} role="img" aria-label={label}>
        <path className="mark" d={`M${X(0)} ${top - 6}V${y}`} />
        {sides && <><text x={X(0) - 10} y={12} textAnchor="end" className="dim">← {sides[0]}</text><text x={X(0) + 10} y={12} className="dim">{sides[1]} →</text></>}
        {rows.map((r, i) => { const y = tops[i]!, a = X(Math.min(r.from, r.to)), b = X(Math.max(r.from, r.to)); return (
          <g key={r.id}>
            {joined && (wide || tied) && i < rows.length - 1 && !(aimed && rows[i + 1]!.gap) && <path className={tied ? "thin tied" : "thin"} d={`M${X(r.to)} ${y + bar + 14}V${tops[i + 1]! + bar}`} />}
            {r.tone === "line" ? <path className="line" d={`M${X(r.to)} ${y + bar - (aimed && !wide ? 0 : 3)}v${aimed && !wide ? 14 : 20}`} /> : aimed && r.from !== r.to ? <path className={r.tone === "b" ? "move b" : "move"} d={point(X(r.from), X(r.to), y + bar)} /> : r.from !== r.to && <rect className={r.tone === "quiet" ? "move thinbar" : "move"} x={a} y={y + bar} width={Math.max(2, b - a)} height={14} />}
            <text x={0} y={wide ? y + 19 : y + 14} className={r.tone ? "" : "soft"}>{r.name}</text>
            <text x={wide ? b + 9 : X(0) > w - 60 ? X(0) - 8 : w} y={wide ? y + 19 : y + 14} textAnchor={wide ? "start" : "end"}>{r.say}</text>
          </g>); })}
      </svg>
    </div>
  );
}
