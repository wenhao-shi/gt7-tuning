import { Art, Letter, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { once, pct, share } from "../../kit/format.ts";
import { during } from "../../kit/scrub.ts";
import { G, REF, TYRE } from "../../model/reference.ts";
import { grip } from "../../model/tyre.ts";
import { bends, gaps } from "./entry.ts";
import { entry, moment, STOCK } from "./model.ts";
import { loadAt } from "./straight.ts";
import { Go, LF, LR, Mark, of, TopCar } from "./car.tsx";

type Num = (t: number) => number;
const only = (i: number, to = i): Num => (t) => during(t, i, to), beta = STOCK / 100, weight = REF.mass * G;
const Way = () => <text x={20} y={30} className="dim">← 弯心在这边，车头朝上</text>;

/** 默认比例，中速弯入弯那一刻：减速 d、横向 n；后轴一个轮子的制动力和两个轮子各最多出多少，压着的重量取自完整计算；左右平分制动力，不算差速器 */
const now = once(() => { const { d, n, frame } = moment(STOCK, 1), [, , a, b] = frame.wheels; return { d, n, X: -(a!.fx + b!.fx) / 2, most: [grip(TYRE, Math.min(a!.load, b!.load)), grip(TYRE, Math.max(a!.load, b!.load))] as const, N: loadAt(d) }; });
/** turn：后轴左右两个轮子各有一个圆；然后两根轴各要什么 */
export function Turning() {
  const { d, n, X, most, N } = now(), k = 172 / most[1], cs: P2[] = [[150, 290], [500, 290]];
  const L = 268, S = (v: number) => (v / 0.72) * 440, car: P2 = [110, 292], K = 78, axles = [{ name: "前轴", y: car[1] - LF * K - 54, side: (n * LR) / (LF + LR), brake: beta * d, was: LR / (LF + LR), load: N.f / weight, s: "Xf" }, { name: "后轴", y: car[1] + LR * K - 34, side: (n * LF) / (LF + LR), brake: (1 - beta) * d, was: LF / (LF + LR), load: N.r / weight, s: "Xr" }] as const;
  return (
    <Art label={`后轴的两个轮子刹得一样重，内侧的圆小，剩给侧面的少得多。然后：刹车把后轴压着的从 ${share(axles[1].was)} 减到 ${share(axles[1].load)}，侧向要出的一点没少`}>
      <Show on={only(0)}><Way />{cs.map(([x, y], i) => <g key={i}><circle className="ring" cx={x} cy={y} r={most[i]! * k} /><circle className="dot" cx={x} cy={y} r={5} /><text x={x} y={y - most[i]! * k - 16} textAnchor="middle">{i ? "外侧后轮，压得重" : "内侧后轮，压得轻"}</text></g>)}</Show>
      {cs.map(([x, y], i) => { const F = Math.sqrt(most[i]! ** 2 - X ** 2) * k, down = X * k; return (
        <g key={i}><Show on={only(0)}><path className="span dash" d={line([x - F, y], [x - F, y + down], [x, y + down])} /></Show>
          <Mark s="Fx" on={only(0)} at={[x + 10, y + down + 14]}><Vec from={[x, y]} to={[x, y + down]} /></Mark>
          <Mark s="Fs" on={only(0)} anchor={i ? "middle" : "end"} at={i ? [x - F / 2, y - 14] : [x - most[0]! * k - 10, y + 6]}><Vec className="b" from={[x, y]} to={[x - F, y]} /></Mark>
          <Mark s="Fax" on={only(0)} at={[x + most[i]! * k * (i ? 0.4 : 0.71) + (i ? 0 : 12), y - most[i]! * k * 0.55 + (i ? 28 : 6)]}><Span from={[x, y]} to={[x + most[i]! * k * Math.SQRT1_2, y - most[i]! * k * Math.SQRT1_2]} /></Mark></g>); })}
      <Show on={only(0)}><text x={360} y={540} textAnchor="middle">左右刹得一样重，内侧先吃紧</text></Show>

      <Show on={only(1)}><Way /><g transform={`translate(${car[0]} ${car[1]})`}><TopCar k={K} steer={9} /></g>
        {axles.map((a) => <g key={a.name}><text x={L} y={a.y - 22}>{a.name}</text>
          <rect className="front" x={L} y={a.y} width={S(a.side)} height={30} /><text className="in" x={L + 10} y={a.y + 21}>侧向 {a.side.toFixed(2)}</text>
          <rect className="front" x={L} y={a.y + 38} width={S(a.brake)} height={30} /><text className="in" x={L + 10} y={a.y + 59}>制动 {a.brake.toFixed(2)}</text>
          <rect className="rear" x={L} y={a.y + 76} width={S(Math.min(a.load, a.was))} height={30} />{a.load > a.was && <rect className="more" x={L + S(a.was)} y={a.y + 76} width={S(a.load - a.was)} height={30} />}<path className="line a" d={line([L + S(a.was), a.y + 70], [L + S(a.was), a.y + 112])} /><text className="on" x={L + 10} y={a.y + 97}>压着 {a.load.toFixed(2)}</text>
          <Go tone="b" from={[L + S(a.was), a.y + 124]} to={[L + S(a.load), a.y + 124]} /></g>)}
        <text x={L} y={560} className="dim">都除以全车的重量</text></Show>
      {axles.map((a) => <g key={a.name}><Mark s="n" on={only(1)} at={[4, (a.name === "前轴" ? car[1] - LF * K : car[1] + LR * K) - 12]}><Vec from={[50, a.name === "前轴" ? car[1] - LF * K : car[1] + LR * K]} to={[4, a.name === "前轴" ? car[1] - LF * K : car[1] + LR * K]} /></Mark><Mark s={a.s} on={only(1)} at={[car[0] + 12, (a.name === "前轴" ? car[1] - LF * K : car[1] + LR * K) + 40]}><Vec from={[car[0], a.name === "前轴" ? car[1] - LF * K : car[1] + LR * K]} to={[car[0], (a.name === "前轴" ? car[1] - LF * K : car[1] + LR * K) + 12 + a.brake * 90]} /></Mark></g>)}
    </Art>
  );
}

export const NAMES = ["低速弯", "中速弯", "高速弯"];
/** corner：三个弯入弯时，哪一头先滑、差多少 */
export function BendsArt({ front }: { front: number }) {
  const e = entry(front), was = entry(STOCK), X = (v: number) => 196 + ((v + 0.25) / 0.45) * 400;
  return (
    <Art h={372} label={NAMES.map((name, i) => `${name}入弯 ${pct(e[i]!)}，默认 ${pct(was[i]!)}`).join("；")}>
      <rect className="neutral" x={X(-0.02)} y={48} width={X(0.02) - X(-0.02)} height={316} /><path className="mark" d={line([X(0), 48], [X(0), 364])} />
      <text x={X(0) - 14} y={26} textAnchor="end">← 车尾先滑</text><text x={X(0) + 14} y={26}>车头先滑 →</text>
      {NAMES.map((name, i) => { const y = 104 + i * 104, v = e[i]!, w = was[i]!, slip = v < -0.0205 ? "r" : v > 0.0205 ? "f" : undefined; return (
        <g key={name}><text x={0} y={y + 7}>{name}</text><g transform={`translate(134 ${y - 2}) rotate(${slip === "r" ? -26 : slip === "f" ? 10 : -4})`}><TopCar k={17} warn={slip} /></g>
          <path className="thin" d={line([X(-0.25), y], [X(0.2), y])} /><Go tone="b" from={[X(w), y + 26]} to={[X(v), y + 26]} /><path className="line a" d={line([X(w), y + 14], [X(w), y + 34])} /><circle className="now" cx={X(v)} cy={y} r={11} /><circle className="was open" cx={X(w)} cy={y} r={11} /><text x={720} y={y + 7} textAnchor="end">{pct(v)}</text></g>); })}
    </Art>
  );
}

/** gap：默认 70%，三个弯差在哪里；然后一件件拿掉 */
export function Gap() {
  const rows = bends(), X = (v: number) => 310 + v * 900, D = (d: number) => 470 + d * 205, left = gaps(), Y = (i: number) => 96 + i * 112, P = (p: number) => 250 + (p / 15) * 370;
  return (
    <Art h={540} label={`默认 70%。${rows.map((r, i) => `${NAMES[i]}平衡 ${pct(r.b)}，减速 ${r.d.toFixed(2)} g`).join("；")}。低速弯和高速弯的差距，拿掉空气、拿掉横摆惯量、两样都拿掉以后各剩多少`}>
      <Show on={only(0)}>
        <text x={X(0) - 10} y={44} textAnchor="end" className="dim">← 车尾先滑</text><path className="mark" d={line([X(0), 60], [X(0), 460])} /><text x={D(0)} y={44} className="dim">减速几个 g</text>
        {rows.map((r, i) => { const y = 110 + i * 130; return <g key={i}><text x={0} y={y + 26}>{NAMES[i]}</text><rect className={r.b < 0 ? "more" : "front"} x={Math.min(X(0), X(r.b))} y={y} width={Math.abs(X(r.b) - X(0))} height={38} /><text x={X(0) + 10} y={y + (r.b < 0 ? 26 : -12)}>{pct(r.b)}</text><rect className={i === 2 ? "front" : "rear"} x={D(0)} y={y} width={D(r.d) - D(0)} height={38} /><text x={D(0)} y={y - 12}>{r.d.toFixed(2)}</text></g>; })}
      </Show>
      <Show on={only(1)}>
        <text x={0} y={40} className="dim">低速弯比高速弯高出几个百分点</text><path className="mark" d={line([P(0), 66], [P(0), 520])} />
        {left.map(({ name, v }, i) => <g key={name}><text x={0} y={Y(i) + 27}>{name}</text><rect className={i ? "rear" : "front"} x={Math.min(P(0), P(v))} y={Y(i)} width={Math.abs(P(v) - P(0))} height={40} />{i > 0 && i < 3 && <path className="line a" d={line([P(left[0]!.v), Y(i) - 4], [P(left[0]!.v), Y(i) + 44])} />}<text x={v < 0 ? P(0) + 12 : P(v) + 12} y={Y(i) + 27}>{v.toFixed(1).replace("-", "−")}</text></g>)}
        <text x={P(0) + 12} y={Y(3) + 74} className="dim">反过来，高速弯更高</text>
      </Show>
    </Art>
  );
}
export { Letter, of };
