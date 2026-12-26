import { Art, line, Show, Vec } from "../../kit/draw.tsx";
import { degree, pct } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { since, until } from "../../kit/scrub.ts";
import { rollAngle, simple, SOFT, STOCK, toSetup } from "./model.ts";

/* 放回整车：完整计算同不同意，弹簧还管着什么，坐进游戏里先动哪一个。数都从 numbers.ts 取，和正文是同一份 */
const { quote } = kit("spring"), value = (s: string) => parseFloat(s.replace("−", "-")), one = (t: number) => until(t, 0), two = (t: number) => since(t, 1);

/** 横着变了多少：太短就只点一个点，不留一个光尖 */
const Move = ({ from, to, y }: { from: number; to: number; y: number }) => <>{Math.abs(to - from) > 16 && <Vec className="b" from={[from, y]} to={[to - Math.sign(to - from) * 7, y]} />}<circle className="now" cx={to} cy={y} r={6} /></>;

const CORNERS = [
  { name: "慢弯 20 m", b: [quote("a20"), quote("b20"), quote("c20")], g: [quote("la20"), quote("lb20"), quote("lc20")] },
  { name: "中速弯 55 m", b: [quote("a55"), quote("b55"), quote("c55")], g: [quote("la55"), quote("lb55"), quote("lc55")] },
  { name: "快弯 130 m", b: [quote("a130"), quote("b130"), quote("c130")], g: [quote("la130"), quote("lb130"), quote("lc130")] },
] as const;
/** agree：三个弯里，放软前弹簧以后平衡走到哪里，拧硬前杆以后回没回来 */
export function Agree() {
  const X = (b: number) => 572 + b * 24;
  return (
    <Art h={560} label={CORNERS.map((c) => `${c.name}：原始 ${c.b[0]}，只放软前弹簧 ${c.b[1]}，再拧硬前杆 ${c.b[2]}`).join("；")}>
      <text x={X(0) - 12} y={30} textAnchor="end">← 后轴先滑</text><text x={X(0) + 12} y={30}>前轴先滑 →</text><path className="even" d={line([X(0), 14], [X(0), 520])} />
      {CORNERS.map((c, i) => { const y = 66 + i * 156, was = X(value(c.b[0])); return (
        <g key={c.name}><text x={16} y={y + 14}>{c.name}</text><text x={16} y={y + 38} className="dim">原始</text><text x={250} y={y + 38} textAnchor="end" className="dim">{c.b[0]}</text><path className="line a" d={line([was, y - 6], [was, y + 116])} />
          {[1, 2].map((k) => <g key={k}><path className="thin" d={line([260, y + 33 + k * 32], [690, y + 33 + k * 32])} /><Move from={was} to={X(value(c.b[k]!))} y={y + 33 + k * 32} /><text x={16} y={y + 38 + k * 32}>{k === 1 ? "放软前弹簧" : "再拧硬前杆"}</text><text x={250} y={y + 38 + k * 32} textAnchor="end">{c.b[k]}</text></g>)}</g>); })}
      <text x={X(0)} y={546} textAnchor="middle" className="dim">平衡，完整计算</text>
    </Art>
  );
}

/** jobs：换前弹簧，车头沉多少、轮子压得多不稳；再比弹簧和杆各能把平衡拉多远 */
export function Jobs() {
  const rows = [[quote("kLow"), quote("hzLow"), quote("sinkLow"), quote("diveLow"), quote("shakeLow")], [quote("ksF"), quote("hzF"), quote("sinkNow"), quote("diveNow"), quote("shakeNow")], [quote("kHigh"), quote("hzHigh"), quote("sinkHigh"), quote("diveHigh"), quote("shakeHigh")]] as const;
  const X = (i: number) => 256 + i * 168, sink = (name: string, note: string, y: number, k: 2 | 3) => { const was = y + parseFloat(rows[1]![k]) * 5; return (
    <g><text x={16} y={y + 20}>{name}<tspan className="dim" x={16} dy="1.3em">{note}</tspan></text><path className="span dash" d={line([222, y], [700, y])} />
      {rows.map((r, i) => { const h = parseFloat(r[k]) * 5; return <g key={i}><rect className="front" x={X(i) - 34} y={y} width={68} height={Math.min(h, was - y)} />{h > was - y && <rect className="more" x={X(i) - 34} y={was} width={68} height={h - (was - y)} />}<text x={X(i) + 44} y={y + 26}>{r[k]}</text></g>; })}<path className="line a" d={line([222, was], [700, was])} /></g>); };
  const B = (b: number) => 345 + b * 40, reach = (name: string, a: string, b: string, y: number, as: string) => <g><text x={16} y={y + 24}>{name}</text><rect className={as} x={B(value(a))} y={y} width={B(value(b)) - B(value(a))} height={36} />{value(a) < 0 ? <text x={B(value(a)) - 10} y={y + 24} textAnchor="end">{a}</text> : <text x={B(value(a))} y={y - 10} textAnchor="middle">{a}</text>}<text x={B(value(b)) + 10} y={y + 24}>{b}</text></g>, was = value(quote("B"));
  return (
    <Art h={560} label={`前弹簧 ${rows.map((r) => `${r[0]}：200 km/h 沉 ${r[2]}，刹车沉 ${r[3]}，接地力波动 ${r[4]}`).join("；")}。后一屏：两根弹簧能把平衡从 ${quote("springLow")} 拉到 ${quote("springHigh")}，两根杆从 ${quote("barLow")} 到 ${quote("barHigh")}`}>
      <Show on={one}>
        {rows.map((r, i) => <g key={i}><text x={X(i)} y={26} textAnchor="middle">{["软", "原始", "硬"][i]} {r[0].split(" ")[0]}<tspan className="say-more"> N/mm</tspan></text><text x={X(i)} y={50} textAnchor="middle" className="dim">{r[1]}</text></g>)}
        {sink("200 km/h", "空气把车头压低", 90, 2)}{sink("刹车 1 g", "车头沉下去", 242, 3)}
        <text x={16} y={410}>粗糙路面<tspan className="dim" x={16} dy="1.3em">压地忽重忽轻</tspan></text><path className="span dash" d={line([190, 450], [700, 450])} />
        {rows.map((r, i) => { const a = parseFloat(r[4]) * 2.6, w = (k: number) => line(...Array.from({ length: 61 }, (_, j): [number, number] => [X(i) - 60 + j * 2, 450 - k * Math.sin((j / 60) * 6 * Math.PI)])); return <g key={i}><path className={i === 1 ? "line" : "line b"} d={w(a)} /><text x={X(i)} y={528} textAnchor="middle">上下 {r[4]}</text></g>; })}
        {[-1, 1].map((k) => <path key={k} className="line a" d={line([190, 450 + k * parseFloat(rows[1][4]) * 2.6], [700, 450 + k * parseFloat(rows[1][4]) * 2.6])} />)}
      </Show>
      <Show on={two}>
        <text x={B(0) - 12} y={96} textAnchor="end">← 后轴先滑</text><text x={B(0) + 12} y={96}>前轴先滑 →</text><path className="even" d={line([B(0), 80], [B(0), 400])} />
        {reach("两根弹簧", quote("springLow"), quote("springHigh"), 150, "front")}{reach("两根杆", quote("barLow"), quote("barHigh"), 260, "rear")}
        <path className="line a" d={line([B(was), 128], [B(was), 340])} /><text x={B(was)} y={366} textAnchor="middle" className="dim">原始 {quote("B")}</text><text x={B(0)} y={430} textAnchor="middle" className="dim">平衡，小模型</text>
      </Show>
    </Art>
  );
}

const BOTH = { "spring.f": 380, "spring.r": 210 };
/** use：前后一起硬，和只放软前面，各改了什么；同一个改动在三个弯里快了还是慢了 */
export function Use() {
  const ways = [{ name: "前后一起硬两成多", setup: BOTH, f: 7, r: 7 }, { name: "只放软前面", setup: toSetup({ ...STOCK, f: SOFT }), f: -7, r: 0 }], A = (rad: number) => 240 + (degree(rad) - 0.8) * 900, B = (b: number) => 330 + b * 4200;
  const X = (g: number) => 150 + (g - 1.3) * 1500;
  return (
    <Art h={580} label="前后一起硬两成多，车身少歪，平衡几乎不动；只放软前弹簧，平衡往甩尾走。后一屏：放软前弹簧以后，慢弯最多能到几个 g 变高，中速弯和快弯变低">
      <Show on={one}>
        {ways.map(({ name, setup }, i) => { const y = 30 + i * 270, a = [A(rollAngle(1)), A(rollAngle(1, setup))] as const, b = [B(simple().balance), B(simple(setup).balance)] as const; return (
          <g key={name}><text x={16} y={y}>{name}</text>
            <text x={16} y={y + 60} className="dim">1 g 时车身歪</text><path className="thin" d={line([200, y + 55], [690, y + 55])} /><path className="line a" d={line([a[0], y + 34], [a[0], y + 76])} /><Move from={a[0]} to={a[1]} y={y + 55} /><text x={a[1]} y={y + 98} textAnchor="middle">{degree(rollAngle(1, setup)).toFixed(2)}°</text>
            <text x={16} y={y + 160} className="dim">平衡</text><path className="thin" d={line([200, y + 155], [690, y + 155])} /><path className="line a" d={line([b[0], y + 134], [b[0], y + 176])} /><Move from={b[0]} to={b[1]} y={y + 155} /><text x={b[1]} y={y + 198} textAnchor="middle">{pct(simple(setup).balance)}</text>
            <path className="even" d={line([B(0), y + 138], [B(0), y + 172])} /><text x={B(0) - 10} y={y + 190} textAnchor="end" className="dim">后轴先滑</text></g>); })}
      </Show>
      <Show on={two}><text x={16} y={30} className="dim">最多能到几个 g，完整计算</text>
        {CORNERS.map((c, i) => { const y = 76 + i * 150, was = X(value(c.g[0])); return (
          <g key={c.name}><text x={16} y={y + 10}>{c.name}</text><path className="line a" d={line([was, y + 16], [was, y + 106])} /><text x={was} y={y + 6} textAnchor="middle" className="dim">原始 {c.g[0]}</text>
            {[1, 2].map((k) => { const x = X(value(c.g[k]!)), left = x < was || x > 560; return <g key={k}><path className="thin" d={line([X(1.3), y + 38 + (k - 1) * 44], [X(1.65), y + 38 + (k - 1) * 44])} /><Move from={was} to={x} y={y + 38 + (k - 1) * 44} /><text x={left ? x - 14 : x + 14} y={y + 43 + (k - 1) * 44} textAnchor={left ? "end" : "start"}>{k === 1 ? "放软前弹簧" : "再拧硬前杆"} {c.g[k]}</text></g>; })}</g>); })}
      </Show>
    </Art>
  );
}
