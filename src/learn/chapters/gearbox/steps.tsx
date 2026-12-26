import { Art, Letter, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { num, once } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { during } from "../../kit/scrub.ts";
import { peakRpm, powerAt, REDLINE, topOf, WHEEL } from "../power/index.ts";
import { Axes, FEW, map, ROAD } from "./axes.tsx";
import { between, labCar, topKmh } from "./lab.ts";
import { curveOf, hole } from "./lines.ts";
import { boxOf, lowest, pick, RATIOS, run, spread, STOCK_BOX, TOP, topFor } from "./model.ts";

/* 步子和“最高速度”：缺口有多深，该放在哪里，整张图一起挪，直道末端定多少 */
const { Mark } = kit("gearbox"), step = (i: number) => (t: number) => during(t, i), L = ({ s }: { s: "om" | "omp" | "ca" | "sp" | "dv" }) => <Letter s={`gearbox/${s}`} />, k0 = (x: number) => `${x / 1e3}`;

/** top：山顶附近像一条抛物线；前后各离开半步，缺多少 */
export function Top() {
  const a = step(0), b = step(1), g = map([-0.3, 0.2], [0.83, 1.01], 470, 80), most = powerAt(peakRpm()), P = (x: number) => powerAt(peakRpm() * Math.exp(x)) / most, para = (x: number) => 1 - 3 * x * x, end = Math.log(REDLINE / peakRpm()), u = -0.2, wide = Math.log(RATIOS[0]! / RATIOS[1]!) / 2, half = wide / 2;
  const two = (w: number, y: number) => <><circle className="here" cx={g.X(-w)} cy={g.Y(para(w))} r={6} /><circle className="here" cx={g.X(w)} cy={g.Y(para(w))} r={6} /><path className="span dash" d={line([g.X(-w), g.Y(para(w))], [g.X(-w), y]) + line([g.X(w), g.Y(para(w))], [g.X(w), y])} /><Span from={[g.X(-w), y]} to={[g.X(w), y]} /></>;
  return (
    <Art label="功率曲线的顶部，横轴是转速除以功率最高的转速，纵轴是功率占最大值的几成。最高点附近和一条抛物线几乎重合；步子小一半，缺口浅到四分之一">
      <Axes g={g} ys={[0.85, 0.9, 0.95, 1]} side="功率占最大值的几成" sayY={(y) => `${Math.round(y * 100)}%`} />
      <g className="axis">{[0.75, 0.9, 1, 1.1, 1.2].map((r) => <g key={r}><path className="base" d={line([g.X(Math.log(r)), 470], [g.X(Math.log(r)), 476])} /><text x={g.X(Math.log(r))} y={498} textAnchor="middle">{r}</text></g>)}</g>
      <path className="line" d={g.draw(P, -0.3, end)} /><path className="span dash" d={g.draw(para, -0.215, 0.2)} />
      <Mark s="om" at={[696, 530]} anchor="end" after={<> ÷ <L s="omp" /></>} />
      <Mark s="Pm" on={a} at={[g.X(0), g.Y(1) - 20]} anchor="middle"><circle className="here" cx={g.X(0)} cy={g.Y(1)} r={6} /></Mark>
      <Mark s="omp" on={a} at={[g.X(0) + 10, 456]} after={` = ${peakRpm()} 转/分`}><path className="span dash" d={line([g.X(0), g.Y(1)], [g.X(0), 470])} /></Mark>
      <Show on={a}><circle className="here" cx={g.X(u)} cy={g.Y(para(u))} r={6} /><path className="span dash" d={line([g.X(u), g.Y(1)], [g.X(0), g.Y(1)])} /></Show>
      <Mark s="ca" on={a} at={[g.X(u) - 12, g.Y(0.965)]} anchor="end" after={<> (ln <L s="om" />/<L s="omp" />)²</>}><Span from={[g.X(u), g.Y(1)]} to={[g.X(u), g.Y(para(u))]} /></Mark>
      <Show on={a}><text className="dim" x={84} y={574}>虚线是抛物线，实线是真的功率曲线</text></Show>
      <Show on={b}>{two(wide, 416)}{two(half, 250)}<path className="span dash" d={line([g.X(-0.29), g.Y(1)], [g.X(0.19), g.Y(1)])} /></Show>
      <Mark s="sp" on={b} at={[g.X(0), 448]} anchor="middle" before="ln " say="一整步" />
      <Show on={b}><text x={g.X(0)} y={282} textAnchor="middle">步子小一半</text><Span from={[g.X(wide + 0.02), g.Y(1)]} to={[g.X(wide + 0.02), g.Y(para(wide))]} /></Show>
      <Show on={b}><Span from={[g.X(half + 0.016), g.Y(1)]} to={[g.X(half + 0.016), g.Y(para(half))]} /><text className="dim" x={84} y={574}>竖的两段是缺口：深的是浅的四倍</text></Show>
    </Art>
  );
}

const VT = topOf(WHEEL) * 3.6, pain = (v: number) => v / (1 - (v / VT) ** 3) ** 2, want = (v: number) => Math.cbrt(v) * (1 - (v / VT) ** 3) ** (2 / 3);
const EVEN = once(() => { const box = spread(1); return { box, holes: [0, 1, 2, 3, 4].map((k) => hole(box, k)), line: Array.from({ length: 400 }, (_, i): P2 => { const v = 75 + i * 0.52; return [v, pick(box, v).share]; }) }; });
/** cost：同样少一点功率，哪个车速最疼；所以每一步的车速差该差不多 */
export function Cost() {
  const a = step(0), b = step(1), g = map([0, 300], [0, 5], 470, 90), unit = pain(100), y = (v: number) => pain(v) / unit, s = map([0, 300], [0.9, 1], 226, 86), w = map([0, 300], [0, 1.4], 470, 320), mean = want(150), box = EVEN();
  const slab = (v: number) => <g key={v}><path className="lost" d={`${g.draw(y, v, v + 14, 10)}${line([g.X(v + 14), g.Y(0)], [g.X(v), g.Y(0)]).replace("M", "L")}Z`} /><text x={g.X(v) - 8} y={g.Y(y(v + 7)) - 10} textAnchor="end">{num(y(v + 7), 1)} 份</text></g>;
  return (
    <Art label="同样少百分之一的功率，车速越高多花的时间越多；所以高速的步子要小。算出来最好的车速差从 100 到 200 公里每小时几乎不变">
      <Show on={a}><Axes g={g} xs={FEW} ys={[0, 1, 2, 3, 4]} name={ROAD} side="少一成功率，多花几份时间" /><path className="line" d={g.draw(y, 5, 206)} />{slab(100)}{slab(190)}</Show>
      <Mark s="vt" on={a} at={[g.X(VT) - 10, 150]} anchor="end"><path className="span dash" d={line([g.X(VT), 470], [g.X(VT), 100])} /></Mark>
      <Show on={b}><Axes g={s} ys={[0.9, 1]} side="送出最大功率的几成" sayY={(v) => `${v * 100}%`} /><path className="line" d={s.at(box.line)} />
        <path className="span dash" d={[1, 2, 3].map((k) => line([s.X(box.holes[k]!.v), s.Y(1 - box.holes[k]!.short)], [s.X(box.holes[k]!.v), 262])).join("")} /><Span from={[s.X(box.holes[2]!.v), 256]} to={[s.X(box.holes[3]!.v), 256]} />
        <Axes g={w} xs={FEW} name={ROAD} side="算出来最好的车速差" /><rect className="good" x={w.X(100)} y={320} width={w.X(200) - w.X(100)} height={150} /><path className="line b" d={w.draw((v) => want(v) / mean, 1, VT * 0.9999, 160)} /><text x={w.X(150)} y={w.Y(0.5)} textAnchor="middle">几乎是平的</text></Show>
      <Mark s="dv" on={b} anchor="middle" at={[s.X((box.holes[1]!.v + box.holes[2]!.v) / 2), 288]}><Span from={[s.X(box.holes[1]!.v), 256]} to={[s.X(box.holes[2]!.v), 256]} /></Mark>
      <Mark s="dv" on={b} anchor="middle" at={[s.X((box.holes[2]!.v + box.holes[3]!.v) / 2), 288]} />
    </Art>
  );
}

const LAB = once(() => [220, 235, 250, 265, 280, 290, 300, 315, 330, 340].map((top) => { const c = labCar({ "gear.top": top }); return { top, real: topKmh(c), t: between(c, 100, 200) }; }));
/** slide：六条曲线一起挪；再看车真的跑多快 */
export function Slide() {
  const a = step(0), b = step(1), g = map([0, 340], [0, 20e3], 470, 90), to = 335, s = map([215, 345], [215, 345], 340, 60), all = LAB(), four = all.filter((x) => [220, 250, 290, 340].includes(x.top));
  return (
    <Art label="最高速度从 290 改到 335，六条推力曲线一起往右下挪。车真的最高车速先跟着涨，到 281 就不再涨；100 到 200 公里每小时的时间几乎一样">
      <Show on={a}><Axes g={g} xs={FEW} ys={[0, 5e3, 10e3, 15e3]} side="后轮推力（kN）" sayY={k0} /><text className="dim" x={696} y={568} textAnchor="end">{ROAD}</text><path className="line faint" d={g.draw((v) => (WHEEL * 3.6) / v, 73, 340)} />{boxOf(to).map((tip) => <path key={tip} className="line b" d={g.at(curveOf(tip))} />)}{STOCK_BOX.map((tip) => <path key={tip} className="line a" d={g.at(curveOf(tip))} />)}
        <path className="key-a" d={line([400, 126], [436, 126])} /><text x={448} y={133}>原始 {TOP}</text><path className="key-b" d={line([400, 166], [436, 166])} /><text x={448} y={173}>改成 {to}</text><Vec from={[g.X(TOP), 440]} to={[g.X(to), 440]} /></Show>
      <Mark s="vs" on={a} anchor="middle" at={[g.X(115), 568]} say="6 挡转到红线时的车速"><Span from={[g.X(0), 534]} to={[g.X(TOP), 534]} /><path className="span dash" d={line([g.X(TOP), 400], [g.X(TOP), 534])} /></Mark>
      <Show on={b}><Axes g={s} xs={[220, 250, 290, 340]} ys={[220, 250, 280, 340]} side="车真的能跑多快（km/h）" /><path className="line faint" d={line([s.X(220), s.Y(220)], [s.X(340), s.Y(340)])} /><text className="dim" x={s.X(312)} y={s.Y(334)} textAnchor="end">滑块写的</text><path className="line" d={s.at(all.map((x): P2 => [x.top, x.real]))} />{four.map((x) => <circle key={x.top} className="here" cx={s.X(x.top)} cy={s.Y(x.real)} r={6} />)}
        <text x={s.X(224)} y={s.Y(292)}>齿轮拦着</text><text x={s.X(340)} y={s.Y(262)} textAnchor="end">空气拦着</text>
        <text x={44} y={440}>100 → 200 km/h</text>{four.map(({ top, t }) => <g key={top}><rect className="front" x={s.X(top) - 21} y={546 - t * 11} width={42} height={t * 11} /><text x={s.X(top)} y={582} textAnchor="middle">{t.toFixed(2)}</text></g>)}<text className="dim" x={696} y={440} textAnchor="end">秒</text></Show>
      <Mark s="vs" on={b} at={[696, 400]} anchor="end" say="滑块上的“最高速度”" />
    </Art>
  );
}

const ROADS = once(() => [500, 1000, 1500].map((m) => { const low = lowest(m), end = run(boxOf(low), m).end; return { m, low, end, rule: topFor(end) }; }));
/** tenth：三种直道，末端车速、最低可以定到、末端的 1.1 倍 */
export function Tenth() {
  const g = map([210, 345], [0, 1], 500, 60, 160), top = 120;
  return (
    <Art label={ROADS().map((r) => `${r.m} 米的直道，末端 ${r.end.toFixed(0)}，最低可以定到 ${r.low}，末端的 1.1 倍是 ${r.rule.toFixed(0)}`).join("；")}>
      <g className="axis">{[220, 250, 280, 310, 340].map((x) => <g key={x}><path d={line([g.X(x), 70], [g.X(x), 500])} /><text x={g.X(x)} y={528} textAnchor="middle">{x}</text></g>)}<text x={696} y={558} textAnchor="end">km/h</text></g>
      {ROADS().map(({ m, low, end, rule }, i) => { const y = top + i * 140; return (
        <g key={m}><text x={44} y={y + 22}>{m} m</text>
          <rect className="good strong" x={g.X(low)} y={y} width={g.X(340) - g.X(low)} height={26} /><path className="span" d={line([g.X(low), y - 5], [g.X(low), y + 31])} />
          <path className="line soft" d={line([g.X(210), y + 13], [g.X(end), y + 13])} /><circle className="here" cx={g.X(end)} cy={y + 13} r={7} /><Vec from={[g.X(end), y + 48]} to={[g.X(rule), y + 48]} className="b" /><path className="line b" d={line([g.X(rule), y - 8], [g.X(rule), y + 56])} />
          <text x={g.X(rule) + 10} y={y + 60}>× 1.1 = {rule.toFixed(0)}</text><text x={g.X(end)} y={y - 12} textAnchor="middle">{end.toFixed(0)}</text></g>); })}
      <text x={44} y={60}>直道</text><text className="dim" x={44} y={594}>白点：末端车速；亮的一段：慢不到 0.02 秒</text>
    </Art>
  );
}
