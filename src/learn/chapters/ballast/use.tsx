import { Art, line, Show, Span, Vec } from "../../kit/draw.tsx";
import { during, since, until } from "../../kit/scrub.ts";
import { engine } from "../../model/gap.ts";
import { WHEELBASE as L } from "../../model/reference.ts";
import { once } from "../../kit/format.ts";
import { EVERY, withBars } from "../arb/index.ts";
import { at, CG, Four, quote, Side, Steel, Top, type Num, type Spot } from "./car.tsx";
import { backOf, brakeFollows, HEIGHT, KG, labCar, table } from "./lab.ts";
import { STEEL, thick, TUNGSTEN } from "./numbers.ts";

/** 中速弯的平衡：放最前、放最后，弯中和入弯，还有刹车跟着挪的入弯 */
export const flips = once(() => { const [f, a] = [-50, 50].map((p) => labCar(KG, p)) as [ReturnType<typeof labCar>, ReturnType<typeof labCar>], row = (c: typeof f) => table(c)[1]!; return { mid: [row(f).mid, row(a).mid], entry: [row(f).entry, row(a).entry], follow: [row(brakeFollows(f)).entry, row(brakeFollows(a)).entry] } as const; });
/** entry：弯中和入弯反过来；刹车的比例跟着挪，差别就没了 */
export function Entry() {
  const s: Spot = { x: 230, k: 92, side: 150, top: 0 }, r = at(s, L), one: Num = (t) => until(t, 0), two: Num = (t) => since(t, 1), X = (v: number) => 190 + (v + 0.04) * 3700, all = flips(), y = [300, 400, 500];
  const Row = ({ i, name, v }: { i: number; name: string; v: readonly number[] }) => { const [f, a] = v as [number, number], c = Math.abs(X(f) - X(a)) < 60; return <g><text x={40} y={y[i]! + 6}>{name}</text><path className="line soft" d={line([X(f), y[i]!], [X(a), y[i]!])} /><circle className="now" cx={X(f)} cy={y[i]!} r={9} /><circle className="ring" cx={X(a)} cy={y[i]!} r={8} />{c ? <text x={Math.max(X(f), X(a)) + 18} y={y[i]! + 6}>只差 {quote("inGapB")}</text> : <><text x={X(f)} y={y[i]! - 18} textAnchor="middle">{i ? quote("foreIn") : quote("foreMid")}</text><text x={X(a) + (a > f ? 24 : -24)} y={y[i]! - 18} textAnchor="middle">{i ? quote("aftIn") : quote("aftMid")}</text></>}</g>; };
  return (
    <Art label="中速弯的平衡。弯中：放在最前更偏转向不足；入弯：放在最后更偏转向不足。刹车的比例跟着前轴的重量挪，入弯的差别几乎没有了">
      <Side s={s} /><Steel x={at(s, CG + backOf(-50))} y={s.side - 24} /><rect className="steelring" x={at(s, CG + backOf(50)) - 17} y={s.side - 32} width={34} height={16} rx={2} />
      <Show on={one}><text x={at(s, CG + backOf(-50)) - 6} y={190} textAnchor="middle">最前</text><text x={at(s, CG + backOf(50)) + 6} y={190} textAnchor="middle">最后</text></Show>
      <Show on={two}><Vec from={[s.x, s.side + 14]} to={[s.x + 126, s.side + 14]} /><Vec from={[r, s.side + 14]} to={[r + 54, s.side + 14]} /><text x={s.x - 44} y={s.side + 52}>前轮刹 {quote("split")}，定死的</text><text x={r + 14} y={s.side + 52}>后轮</text></Show>
      <text className="dim" x={X(0) - 8} y={246} textAnchor="end">← 转向过度</text><text className="dim" x={X(0) + 8} y={246}>转向不足 →</text><path className="mark" d={line([X(0), 262], [X(0), 530])} />
      <Row i={0} name="弯中" v={all.mid} /><Row i={1} name="入弯" v={all.entry} />
      <Show on={two}><Row i={2} name="刹车跟着挪" v={all.follow} /></Show>
      <text className="dim" x={40} y={552}>红点：放最前　空圈：放最后</text><Four on={[[1], [1]]} />
    </Art>
  );
}

/** plates：一块多大；叠起来多高；钢和钨 */
export function Plates() {
  const one: Num = (t) => until(t, 0), two: Num = (t) => since(t, 1), g = 500, k = 1150, FLOOR = 0.075, Y = (h: number) => g - k * h, each = [thick(10, STEEL), thick(10, TUNGSTEN)], w = 200, cx = [240, 520];
  const Stack = ({ x, h }: { x: number; h: number }) => <g>{Array.from({ length: 10 }, (_, i) => <rect key={i} className="plate" x={x - w / 2} y={Y(FLOOR + h * (i + 1))} width={w} height={k * h} />)}</g>;
  return (
    <Art label="一块 10 公斤的钢板 250 乘 180 毫米，厚 29 毫米；十块叠成 100 公斤。放在底板上，钢的重心正好落在 0.21 米的分界附近，钨的低得多">
      <Show on={one}>
        <rect className="plate" x={70} y={70} width={375} height={270} rx={3} />{([[0.12, 0.16], [0.88, 0.16], [0.5, 0.5], [0.12, 0.84], [0.88, 0.84]] as const).map(([u, v], i) => <circle key={i} className="hole" cx={70 + 375 * u} cy={70 + 270 * v} r={9} />)}
        <Span from={[70, 366]} to={[445, 366]} /><text x={257} y={396} textAnchor="middle">250 mm</text><Span from={[470, 70]} to={[470, 340]} /><text x={484} y={212}>180 mm</text><text x={257} y={262} textAnchor="middle" className="dim">五颗螺栓</text>
        <rect className="plate" x={70} y={450} width={375} height={thick(10, STEEL) * 1500} /><Span from={[470, 450]} to={[470, 450 + thick(10, STEEL) * 1500]} /><text x={484} y={478}>厚 {quote("one")}</text><text className="dim" x={70} y={530}>一块 10 kg，上面是俯看，下面是侧看</text>
      </Show>
      <Show on={two}>
        <path className="ground" d={line([40, g], [690, g])} /><path className="floorline" d={line([70, Y(FLOOR)], [690, Y(FLOOR)])} /><text x={60} y={g + 34} className="dim">地面</text><text x={690} y={Y(FLOOR) + 34} textAnchor="end" className="dim">底板，离地约 7.5 cm</text>
        <Stack x={cx[0]!} h={each[0]!} /><Stack x={cx[1]!} h={each[1]!} />{cx.map((x, i) => <circle key={x} className="now" cx={x} cy={Y(FLOOR + each[i]! * 5)} r={8} />)}
        <path className="span dash" d={line([40, Y(HEIGHT)], [690, Y(HEIGHT)])} />
        <text x={cx[0]} y={Y(FLOOR + each[0]! * 10) - 14} textAnchor="middle">钢 100 kg</text><text x={cx[1]} y={Y(FLOOR + each[1]! * 10) - 78} textAnchor="middle">钨 100 kg</text><text x={cx[1]! + 170} y={Y(HEIGHT) - 12} textAnchor="end">分界 {quote("even")}</text>
        <Span from={[cx[0]! - w / 2 - 14, Y(FLOOR + each[0]! * 5)]} to={[cx[0]! - w / 2 - 14, Y(FLOOR)]} /><text x={cx[0]! - w / 2 - 24} textAnchor="end" y={Y(FLOOR + each[0]! * 2.2)}>{quote("midS")}</text><Span from={[cx[1]! + w / 2 + 14, Y(FLOOR + each[1]! * 5)]} to={[cx[1]! + w / 2 + 14, Y(FLOOR)]} /><text x={cx[1]! + w / 2 + 22} y={Y(FLOOR + each[1]! * 2)}>{quote("midW")}</text>
      </Show>
      <Four on={[[], [2]]} />
    </Art>
  );
}

/** 只动两根防倾杆也调到中性的那几种里，极限最高的 */
export const bars = once(() => Math.max(...EVERY.map((b) => engine(withBars(b))).filter((x) => Math.abs(x.balance) < 0.0025).map((x) => x.limit)));
/** use：往哪边挪；两种调到中性的办法 */
export function Use() {
  const s: Spot = { x: 190, k: 112, side: 210, top: 450 }, one: Num = (t) => during(t, 0), two: Num = (t) => since(t, 1), mid = at(s, L / 2), X = (v: number) => 60 + ((v - 1.38) / 0.1) * 600, rows = [["原来：车尾先滑一点", Number(quote("lim0")), "rear"], ["加 200 kg 推到最前：中性", Number(quote("lim200")), "more"], ["只动两根防倾杆：中性", bars(), "front"]] as const;
  return (
    <Art label="先放在正中。弯中车尾先滑就往前放，车头推就往后放。为了平衡去加配重，极限要掉一大截；只动防倾杆不用">
      <Show on={one}>
        <Side s={s} /><Top s={s} /><Steel x={mid} y={s.side - 24} /><Steel x={mid} y={s.top} w={34} h={48} />
        <Vec from={[mid - 26, s.side - 24]} to={[at(s, 0.1), s.side - 24]} /><Vec from={[mid + 26, s.side - 24]} to={[at(s, L - 0.1), s.side - 24]} /><Vec from={[mid - 26, s.top]} to={[at(s, 0.1), s.top]} /><Vec from={[mid + 26, s.top]} to={[at(s, L - 0.1), s.top]} />
        <text x={mid - 24} y={262} textAnchor="end">← 车尾先滑，往前</text><text x={mid + 24} y={262}>车头推，往后 →</text>
        <text className="dim" x={at(s, 0)} y={304} textAnchor="middle">−50</text><text className="dim" x={mid} y={304} textAnchor="middle">0</text><text className="dim" x={at(s, L)} y={304} textAnchor="middle">50</text>
      </Show>
      <Show on={two}>
        <text className="dim" x={60} y={36}>中速弯的极限（g），从 1.38 画起</text>
        {rows.map(([name, v, c], i) => { const y = 120 + i * 140; return <g key={name}><text x={60} y={y - 16}>{name}</text><rect className={c} x={60} y={y} width={X(v) - 60} height={44} /><text x={X(v) + 14} y={y + 29}>{v.toFixed(3)}</text></g>; })}
        <path className="line a" d={line([X(rows[0][1]), 108], [X(rows[0][1]), 456])} />
      </Show>
      <Four on={[[1], [0, 1]]} />
    </Art>
  );
}
