import { Art, It, line, Show, Span, Sub, Vec } from "../../kit/draw.tsx";
import { during, since, until } from "../../kit/scrub.ts";
import { REF, TYRE, WHEELBASE as L } from "../../model/reference.ts";
import { at, Bar, CG, dash, Four, Mark, quote, Rear, Side, Steel, Top, type Num, type Spot } from "./car.tsx";
import { extra, full, HEIGHT, KG, LAM, pull, small } from "./lab.ts";
import { ARM, laden, loss } from "./model.ts";

/* 四个数怎么变，抓地扣在哪里，放低能要回来多少 */

/** four：m_b、x_b、h_b 从哪里量；重心朝它挪；两根轴各多压多少 */
export function FourNumbers() {
  const s: Spot = { x: 190, k: 110, side: 200, top: 450 }, back = 0.7, high = 0.3, BIG = 8, part = KG / (REF.mass + KG), g = at(s, CG), b = at(s, CG + back), Y = (h: number) => s.side - s.k * h, gn = at(s, CG + BIG * part * back), hn = Y(REF.cgHeight + BIG * part * (high - REF.cgHeight)), gy = Y(REF.cgHeight), by = Y(high), r = at(s, L);
  const one: Num = (t) => until(t, 0), two: Num = (t) => during(t, 1), three: Num = (t) => since(t, 2), all = 84, f = (all * (ARM.r - back)) / L, rr = all - f;
  return (
    <Art label="同一辆车，上面从左边看，下面从上往下看，车头朝左。钢板重 m_b，在原来的重心后面 x_b，离地 h_b；装上以后重心朝钢板挪 Δx，重心高变成 h′；前后两根轴各多压 δW_f 和 δW_r">
      <Side s={s} /><Top s={s} /><Four on={[[0, 1, 2, 3], [0, 1, 2], [1]]} y={590} />
      <Show><Steel x={b} y={by} /><Steel x={b} y={s.top} w={34} h={46} />
        <circle className="was" cx={g} cy={gy} r={6} /><circle className="was" cx={g} cy={s.top} r={6} /></Show>
      <Show on={one}><text x={g - 14} y={s.top + 6} textAnchor="end">原来的重心</text>{dash([g, gy], [g, 246])}{dash([b, by], [b, 246])}{dash([b, by], [628, by])}</Show>
      <Mark s="mb" on={one} at={[b + 26, s.top + 6]} say="钢板" />
      <Mark s="xb" on={one} at={[b + 12, 246]} say="往后是正"><Span from={[g, 240]} to={[b, 240]} /></Mark>
      <Mark s="hb" on={one} at={[640, (by + s.side) / 2 + 6]}><Span from={[628, by]} to={[628, s.side]} /></Mark>
      <Show on={two}><circle className="now" cx={gn} cy={hn} r={6} /><circle className="now" cx={gn} cy={s.top} r={6} />{dash([g, gy], [g, 294])}{dash([gn, hn], [gn, 246])}{dash([b, by], [b, 294])}{dash([gn, hn], [628, hn])}{dash([g, gy], [62, gy])}</Show>
      <Mark s="dx" on={two} anchor="end" at={[g - 12, 246]} say="重心挪了"><Vec from={[g, 240]} to={[gn, 240]} /></Mark>
      <Mark s="xb" on={two} at={[b + 12, 294]}><Span from={[g, 288]} to={[b, 288]} /></Mark>
      <Mark s="h" on={two} anchor="end" at={[50, (gy + s.side) / 2 + 6]}><Span from={[62, gy]} to={[62, s.side]} /></Mark>
      <Mark s="hn" on={two} at={[640, (hn + s.side) / 2 + 6]}><Span from={[628, hn]} to={[628, s.side]} /></Mark>
      <Mark s="mb" on={three} at={[b + 12, 48]} after={<It> g</It>} say="钢板的重量"><Vec from={[b, 34]} to={[b, by - 10]} /></Mark>
      <Mark s="dWf" on={three} anchor="end" at={[s.x - 14, 238]} say=""><Vec from={[s.x, 206 + f]} to={[s.x, 204]} /></Mark>
      <Mark s="dWr" on={three} at={[r + 14, 238]} say="后轴多压"><Vec from={[r, 206 + rr]} to={[r, 204]} /></Mark>
      <Show on={three}>{dash([b, by], [b, 306])}{dash([s.x, 228], [s.x, 306])}<text className="dim say-more" x={s.x - 78} y={238} textAnchor="end">前轴多压</text></Show>
      <Mark s="lf" on={three} anchor="middle" at={[(s.x + b) / 2, 328]} after={<> + <It>x</It><Sub>b</Sub></>}><Span from={[s.x, 300]} to={[b, 300]} /></Mark>
      <Mark s="lr" on={three} at={[r + 14, 318]} after={<> − <It>x</It><Sub>b</Sub></>}><Span from={[b, 300]} to={[r, 300]} /></Mark>
    </Art>
  );
}

const TOP = TYRE.mu0 * (1 + TYRE.s);
/** loss：内侧轮被搬走 η；a 里扣掉两份；加了 100 kg，两份各多一截 */
export function Loss() {
  const n = small(REF).f, was = loss(REF, "f", LAM, n), car = laden(REF, { kg: KG, back: 0, height: REF.cgHeight }), m = small(car).f, now = loss(car, "f", LAM, m), FROM = 1.2, X = (v: number) => 60 + ((v - FROM) / (TOP - FROM)) * 600, y = 432;
  const one: Num = (t) => until(t, 0), two: Num = (t) => since(t, 1), x = 360, g = 176, k = 112, tank = [60, 400] as const, left = tank[0] + (tank[1] - tank[0]) * (1 - was.moved);
  const Cut = ({ y, own, uneven, h = 40 }: { y: number; own: number; uneven: number; h?: number }) => <><rect className="front" x={60} y={y} width={X(TOP - own - uneven) - 60} height={h} /><rect className="piece" x={X(TOP - own - uneven)} y={y} width={X(TOP - own) - X(TOP - own - uneven) - 2} height={h} /><rect className="piece" x={X(TOP - own)} y={y} width={X(TOP) - X(TOP - own)} height={h} /></>;
  return (
    <Art label="从车后面看前轴。内侧轮原来压着 W/2，过弯时被搬走 η。能出的力从 a 里扣掉自己太重和左右不匀两份，剩下的是极限。加了 100 公斤，两份都多扣一截">
      <Rear x={x} y={g} k={k} /><Four on={[[], [0]]} />
      <Show on={one}>
        <text x={x - 88 - 24} y={g + 30} textAnchor="end">内侧轮</text><text x={x + 112} y={g + 30}>外侧轮</text>
        <rect className="front" x={tank[0]} y={254} width={left - tank[0]} height={34} /><rect className="hollow" x={left} y={254} width={tank[1] - left} height={34} /><text x={tank[1] + 16} y={278}>内侧轮压着的</text>
        <Cut y={y} own={was.own} uneven={was.uneven} />
        <text x={(X(TOP - was.own) + X(TOP)) / 2} y={y - 14} textAnchor="middle">自己太重</text><text x={(X(n) + X(TOP - was.own)) / 2} y={y - 14} textAnchor="middle">左右不匀</text>
      </Show>
      <Mark s="mo" on={one} anchor="middle" at={[(left + tank[1]) / 2, 236]} say="被搬走几成"><Span from={[left, 245]} to={[tank[1], 245]} /></Mark>
      <Mark s="D" on={one} anchor="middle" at={[(left + tank[1]) / 2, 278]} />
      <Mark s="W" on={one} anchor="middle" at={[(tank[0] + tank[1]) / 2, 328]} after="/2" say="停着时"><Span from={[tank[0], 300]} to={[tank[1], 300]} /></Mark>
      <Mark s="nl" on={one} at={[62, y + 74]} before="剩下 " />
      <Mark s="b" on={one} anchor="middle" at={[(X(n) + X(TOP - was.own)) / 2, y + 74]} before="½" after={<><It>Wη</It>²</>} /><Mark s="b" on={one} anchor="middle" at={[(X(TOP - was.own) + X(TOP)) / 2 - 10, y + 74]} before="½" after={<It>W</It>} />
      <Mark s="a" on={one} at={[X(TOP) + 12, y + 26]} />
      <Show on={two}>
        <Steel x={x} y={g - k * REF.cgHeight} w={54} h={16} /><text x={x + 112} y={g - k * REF.cgHeight + 6}>100 kg</text>
        <text x={60} y={252}>不加</text><rect className="ghost" x={60} y={266} width={X(TOP) - 60} height={40} /><path className="line a" d={line([X(n), 266], [X(n), 306]) + line([X(TOP - was.own), 266], [X(TOP - was.own), 306])} />
        <text x={(X(TOP - was.own) + X(TOP)) / 2} y={252} textAnchor="middle">自己太重</text><text x={(X(n) + X(TOP - was.own)) / 2} y={252} textAnchor="middle">左右不匀</text>
        <text x={60} y={378}>加 100 kg</text><Cut y={392} own={now.own} uneven={now.uneven} />
        <Bar a={X(TOP - now.own)} b={X(TOP - was.own)} y={392} h={40} c="more" /><Bar a={X(m)} b={X(m) + (now.uneven - was.uneven) * (X(1) - X(0))} y={392} h={40} c="more" />
        {dash([X(n), 306], [X(n), 482])}<path className="span" d={line([X(m), 432], [X(m), 482])} /><text x={X(m) - 12} y={486} textAnchor="end">极限低了</text>
      </Show>
      <Mark s="nl" on={two} at={[X(n) + 14, 486]} after={` 少 ${quote("real")}`}><Vec from={[X(n), 470]} to={[X(m), 470]} /></Mark>
      <text className="dim" x={60} y={544}>横条从 {FROM} g 画起，到 {TOP.toFixed(2)} g</text>
    </Art>
  );
}

/** 三个弯里极限低几成，直道多花几成时间 */
export const COSTS = () => { const car = laden(REF, { kg: KG, back: 0, height: REF.cgHeight }); return [...[["慢弯", 20], ["中速弯", 55], ["快弯", 130]].map(([name, r]) => ({ name: `${name}：极限低`, by: 1 - full(car, r as number).limit / full(REF, r as number).limit })), { name: "直道：加速多花时间", by: pull(KG) / pull(0) - 1 }]; };
/** cost：弯里亏一点，直道亏足 */
export function Cost() {
  const X = (v: number) => 60 + v * 7600, part = KG / REF.mass;
  return (
    <Art h={600} label="加 100 公斤：慢弯、中速弯、快弯的极限各低百分之几，直道加速的时间多百分之几；车重多了百分之七">
      {COSTS().map(({ name, by }, i) => { const y = 78 + i * 114; return <g key={name}><text x={72} y={y - 14}>{name}</text><rect className="more" x={60} y={y} width={X(by) - 60} height={38} /><text x={X(by) + 14 > 620 ? X(by) - 12 : X(by) + 14} y={y + 26} textAnchor={X(by) + 14 > 620 ? "end" : "start"} className={X(by) + 14 > 620 ? "in" : undefined}>{(by * 100).toFixed(1)}%</text></g>; })}
      <path className="line a" d={line([60, 60], [60, 478])} /><path className="span dash" d={line([X(part), 60], [X(part), 478])} /><text x={X(part)} y={512} textAnchor="end">车重多了 {quote("part")}</text><text className="dim" x={60} y={512}>0：不加</text>
      <Four on={[[0]]} />
    </Art>
  );
}

/** even：左右不匀的那一份随高度变，和车用同一把竖着的尺子 */
export function Even() {
  const k = 250, g = 440, c = 256, Y = (h: number) => g - k * h, x0 = 590, X = (v: number) => x0 + v * 1900, H = REF.cgHeight, curve = Array.from({ length: 25 }, (_, i) => i * 0.05).map((h): [number, number] => [X(extra(h).uneven), Y(h)]);
  return (
    <Art label="从车后面看。配重离地的高度和右面那条线共用一把尺子。放在 0.21 米，左右不匀的那一份和不加时一样；更低就少扣，更高就多扣">
      <Rear x={c} y={g} k={k} /><Four on={[[2]]} />
      <path className="line a" d={line([x0, Y(1.24)], [x0, g])} /><path className="line b" d={line(...curve)} />
      {dash([c, Y(H)], [X(extra(H).uneven), Y(H)])}{dash([c, Y(HEIGHT)], [x0, Y(HEIGHT)])}
      <circle className="was" cx={c} cy={Y(H)} r={6} /><Steel x={c} y={Y(HEIGHT)} w={70} h={18} /><circle className="now" cx={x0} cy={Y(HEIGHT)} r={6} />
      <text x={c} y={Y(H) - 16} textAnchor="middle">原来的重心</text>
      <Mark s="hb" at={[c + 72, (Y(HEIGHT) + g) / 2 + 6]} after={` = ${quote("even")}`}><Span from={[c + 60, Y(HEIGHT)]} to={[c + 60, g]} /></Mark>
      <Mark s="h" anchor="end" at={[c - 72, (Y(H) + g) / 2 + 6]}><Span from={[c - 60, Y(H)]} to={[c - 60, g]} /></Mark>
      {dash([c - 60, Y(H)], [c, Y(H)])}
      <text x={x0 - 4} y={Y(1.24) - 18} textAnchor="middle">左右不匀的那一份</text>
      <text x={x0 - 10} y={g + 34} textAnchor="end">← 少扣</text><text x={x0 + 10} y={g + 34}>多扣 →</text><text className="dim" x={x0} y={g + 72} textAnchor="middle">蓝虚线：不加时</text>
    </Art>
  );
}

/** back：亏掉的里面，放低要回来几成 */
export function Back() {
  const hi = laden(REF, { kg: KG, back: 0, height: REF.cgHeight }), lo = laden(REF, { kg: KG, back: 0, height: 0.1 }), rows = [{ name: "小模型", f: (c: typeof REF) => small(c).limit, say: quote("backSmall") }, { name: "完整计算，中速弯", f: (c: typeof REF) => full(c).limit, say: quote("backFull") }], X = (v: number) => 60 + v * 18500;
  return (
    <Art h={600} label="放在重心的高度一共亏掉多少，放到离地 0.1 米要回来几成：小模型说六成多，完整计算只有三成">
      <Four on={[[2]]} />
      {rows.map(({ name, f, say }, i) => { const all = f(REF) - f(hi), left = f(REF) - f(lo), y = 130 + i * 210; return (
        <g key={name}><text x={72} y={y - 58}>{name}</text><rect className="more" x={60} y={y} width={X(left) - 60} height={56} /><rect className="hollow" x={X(left)} y={y} width={X(all) - X(left)} height={56} />
          <text x={(X(left) + X(all)) / 2} y={y + 34} textAnchor="middle">{say}</text><text x={X(left) + 4} y={y - 16}>要回来的</text>
          <text x={72} y={y + 88}>剩下的 {left.toFixed(3)} g</text></g>); })}
      <path className="line a" d={line([60, 116], [60, 412])} /><text className="dim" x={60} y={494}>蓝虚线：不加时。整条：放在重心的高度一共亏的</text>
    </Art>
  );
}
