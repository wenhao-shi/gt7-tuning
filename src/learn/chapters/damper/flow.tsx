import { Art, It, Letter, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { during, since } from "../../kit/scrub.ts";
import { Strut, type F } from "./corner.tsx";
import { CUT } from "./inside.ts";
import { FRONT } from "./model.ts";
import { AT_KNEE, HOLE, holeOnly, KNEE, PIPE, twoLines, withValve } from "./oil.ts";

/* 油怎么过孔，力跟着速度怎么涨，减振器离车轮多远 */
const { Mark } = kit("damper"), it = (s: string) => <It>{s}</It>, step = (i: number): F => (t) => during(t, i), v = { p: <Letter s="damper/dp" />, Q: <Letter s="damper/Q" />, Ah: <Letter s="damper/Ah" />, Fd: <Letter s="damper/Fd" />, vd: <Letter s="damper/vd" /> };
/** 打着转的油 */
const Swirl = ({ x, y, s }: { x: number; y: number; s: 1 | -1 }) => <path className="line soft" d={`M${x} ${y}q38 ${s * 6} 36 ${s * 32}t-36 ${s * 12}t12 ${-s * 25}`} />;
/** 一片只在上头夹住的薄钢片，尖端离开孔口 gap */
const leaf = (x: number, y: number, long: number, gap: number) => line(...Array.from({ length: 17 }, (_, i): P2 => { const u = i / 16; return [x + gap * u ** 1.7, y + long * u]; }));

/** holes：活塞推油；细长的孔；短的孔；压着薄片的孔 */
export function Holes() {
  const a = step(0), b = step(1), c = step(2), d: F = (t) => since(t, 3), solid = (x: number, y: number, w: number, h: number) => <rect className="solid" x={x} y={y} width={w} height={h} />;
  const py = 176, pb = 62, px = 236, u = (r: number) => 150 * (1 - (r / pb) ** 2), mm = 7.6, hole = Math.sqrt((4 * HOLE) / Math.PI) * 1000 * mm, pipe = PIPE * 1000 * mm, thick = 2 * CUT.half * 1000 * mm, sy = 500;
  const Shim = ({ x, y, gap, push, big }: { x: number; y: number; gap: number; push: number; big?: boolean }) => <>
    {solid(x - 34, y - 96, 34, 70)}{solid(x - 34, y + 26, 34, 70)}<path className="line a" d={line([x + 5, y - 58], [x + 5, y + 44])} /><path className="shim" d={leaf(x + 5, y - 58, 102, gap)} /><circle className="dot" cx={x + 5} cy={y - 62} r={5} />
    <Vec from={[x - 54 - push, y]} to={[x - 48, y]} />
    <Mark s="dp" on={d} anchor="middle" at={[x - 54 - push / 2, y - 18]} before={big ? "2" : undefined} />
    <Mark s="Ah" on={d} before={big ? "2" : undefined} anchor="middle" at={[x + 14 + gap / 2, y + 84]}><Span from={[x, y + 54]} to={[x + 5 + gap, y + 54]} /></Mark>
  </>;
  return (
    <Art label="活塞往下走，把油从孔里挤到上面；细长的孔靠油层之间互相拖；短的孔把油加速，冲出去打成漩涡；孔口压一片薄钢片，压差越大缝越大">
      <Show on={a}>
        {solid(96, 60, 26, 440)}{solid(438, 60, 26, 440)}{solid(122, 262, 224, 60)}{solid(376, 262, 62, 60)}<rect className="solid rodbody" x={262} y={60} width={36} height={202} />
        {[0, 1, 2].map((i) => <Vec key={i} className="soft" from={[361 + (i - 1) * 30, 410 - (i % 2) * 22]} to={[361 + (i - 1) * 9, 340]} />)}<Vec from={[361, 322]} to={[361, 206]} />
        <text className="dim" x={142} y={470}>油被挤着</text><text className="dim" x={142} y={110}>油松着</text>
      </Show>
      <Mark s="vd" on={a} at={[212, 176]} anchor="end"><Vec from={[230, 130]} to={[230, 214]} /></Mark>
      <Mark s="Fd" on={a} at={[300, 34]} say="推活塞杆的力"><Vec from={[280, 6]} to={[280, 56]} /></Mark>
      <Mark s="Ap" on={a} anchor="middle" at={[234, 366]}><Span from={[122, 336]} to={[346, 336]} /></Mark>
      <Mark s="Ah" on={a} at={[388, 246]}><Span from={[346, 252]} to={[376, 252]} /></Mark>
      <Mark s="Q" on={a} at={[350, 196]} anchor="end" />
      <Mark s="dp" on={a} at={[534, 300]} say="下面比上面高多少"><Span from={[518, 170]} to={[518, 420]} /><path className="span dash" d={line([464, 170], [518, 170]) + line([464, 420], [518, 420])} /></Mark>

      <Show on={b}>{solid(96, py - pb - 30, 500, 30)}{solid(96, py + pb, 500, 30)}<path className="line soft" d={line(...Array.from({ length: 31 }, (_, i): P2 => { const r = -pb + (2 * pb * i) / 30; return [px + u(r), py + r]; }))} /><path className="span dash" d={line([px, py - pb], [px, py + pb])} />
        {[-46, -23, 0, 23, 46].map((r) => <Vec key={r} className="soft" from={[px, py + r]} to={[px + u(r) - 1, py + r]} />)}<path className="span dash" d={line([96, py], [640, py])} />
        <Span from={[470, py]} to={[470, py + pb]} /><text x={480} y={py + pb / 2 + 10}>{it("b")}</text><Span from={[424, py]} to={[424, py + 30]} /><text x={434} y={py + 26}>{it("x")}</text><ellipse className="ringlit" cx={596} cy={py} rx={15} ry={pb} /></Show>
      <Mark s="Lh" on={b} anchor="middle" at={[346, py + pb + 78]}><Span from={[96, py + pb + 48]} to={[596, py + pb + 48]} /></Mark>
      <Mark s="dp" on={b} anchor="middle" at={[52, py - 38]}><Vec from={[14, py - 18]} to={[88, py - 18]} /><Vec from={[14, py + 18]} to={[88, py + 18]} /></Mark>
      <Mark s="Ah" on={b} at={[622, py - 18]} say="孔的断面" />
      <Mark s="eta" on={b} at={[372, 474]} after=" × 速度差 ÷ 距离" say=""><rect className="face" x={110} y={420} width={180} height={26} /><rect className="face" x={110} y={478} width={180} height={26} /><Vec from={[200, 408]} to={[312, 408]} /><Vec className="soft" from={[200, 520]} to={[242, 520]} /><Span from={[330, 433]} to={[330, 491]} /></Mark>
      <Show on={b}><text className="dim" x={372} y={508}>每单位面积互相拖多大力</text><text className="dim" x={110} y={560}>两层油，一层快一层慢</text></Show>

      <Show on={c}>{solid(250, 40, 30, 114)}{solid(250, 198, 30, 114)}{[-56, 0, 56].map((r) => <Vec key={r} className="soft" from={[96, py + r]} to={[222, py + r * 0.34]} />)}<Vec from={[254, py]} to={[400, py]} /><Swirl x={372} y={py + 16} s={1} /><Swirl x={372} y={py - 16} s={-1} />
        <text x={416} y={py + 6}>{v.Q} ÷ {v.Ah} 这么快</text></Show>
      <Mark s="Q" on={c} at={[92, py + 6]} anchor="end" />
      <Mark s="Ah" on={c} anchor="end" at={[238, py + 58]}><Span from={[242, py - 22]} to={[242, py + 22]} /></Mark>
      <Mark s="ro" on={c} at={[566, 74]} say="1 m³ 油有多重"><path className="face" d={`${line([500, 58], [540, 58], [540, 98], [500, 98])}Z${line([500, 58], [514, 44], [554, 44], [540, 58])}Z${line([554, 44], [554, 84], [540, 98], [540, 58])}Z`} /></Mark>
      <Show on={c}>
        <path className="thin" d="M40 350H680" /><text className="dim" x={60} y={386}>按同一个比例画</text>
        <rect className="track" x={120} y={sy - 58} width={thick} height={116} /><path className="span dash" d={`M120 ${sy - 58}v116M${120 + thick} ${sy - 58}v116`} /><text className="dim" x={120} y={sy + 84}>活塞这么厚</text>
        <circle className="here" cx={84} cy={sy} r={hole / 2} /><text x={84} y={sy - 24} textAnchor="middle">短孔</text>
        <rect className="front" x={120} y={sy - hole / 2} width={pipe} height={hole} /><text x={120 + pipe} y={sy - 24} textAnchor="end">一样粗的长管</text>
      </Show>

      <Show on={d}><Shim x={300} y={150} gap={34} push={62} /><Shim x={300} y={420} gap={68} push={124} big /><text className="dim" x={438} y={156}>压差小，缝窄</text><text className="dim" x={438} y={426}>压差大一倍，</text><text className="dim" x={438} y={456}>缝也宽一倍</text></Show>
    </Art>
  );
}

/** curve：力跟着活塞的速度怎么涨。横轴 0 到 300 mm/s，竖轴 0 到 2.4 kN */
export function Curve() {
  const x0 = 104, x1 = 690, y0 = 486, y1 = 40, top = 2400, X = (s: number) => x0 + ((x1 - x0) * s) / 0.3, Y = (f: number) => y0 - ((y0 - y1) * f) / top, draw = (f: (s: number) => number, a: number, b: number) => line(...Array.from({ length: 81 }, (_, i): P2 => { const s = a + ((b - a) * i) / 80; return [X(s), Y(f(s))]; })), k3 = 3 * KNEE;
  return (
    <Art label="力随活塞速度的变化：只有孔时越来越陡，加上阀片越来越平；实验室用两段直线，阀门打开以前斜率是 c_d，以后减半">
      <path className="thin" d={`M${x0} ${y1}V${y0}H${x1}`} />{[1, 2].map((f) => <g key={f}><path className="grid" d={`M${x0} ${Y(f * 1000)}H${x1}`} /><text className="dim" x={x0 - 10} y={Y(f * 1000) + 6} textAnchor="end">{f} kN</text></g>)}
      <path className="line soft" d={draw(holeOnly, 0, KNEE * Math.sqrt(top / AT_KNEE))} /><text className="dim" x={X(0.094)} y={Y(2200)}>只有孔</text>
      <path className="line" d={draw(withValve, KNEE, 0.3)} /><text x={X(0.3)} y={Y(withValve(0.3)) + 62} textAnchor="end">孔加阀片</text>
      <path className="line b" d={draw(twoLines, 0, KNEE) + draw(twoLines, KNEE, 0.3)} /><text x={X(0.215)} y={Y(twoLines(0.24)) - 16} textAnchor="end">实验室用的</text>
      <path className="span dash" d={line([X(KNEE), y0], [X(KNEE), Y(AT_KNEE)], [x0, Y(AT_KNEE)]) + line([X(k3), y0], [X(k3), Y(twoLines(k3))], [x0, Y(twoLines(k3))])} />
      <Mark s="vk" at={[X(KNEE) + 8, y0 - 10]} />
      <Mark s="cd" at={[X(KNEE) + 10, Y(AT_KNEE) + 40]}><path className="span" d={line([X(KNEE * 0.35), Y(AT_KNEE * 0.35)], [X(KNEE * 0.9), Y(AT_KNEE * 0.35)], [X(KNEE * 0.9), Y(AT_KNEE * 0.9)])} /></Mark>
      <Mark s="cd" before="½ " at={[X(0.18) + 10, Y(twoLines(0.16)) + 14]}><path className="span" d={line([X(0.14), Y(twoLines(0.14))], [X(0.18), Y(twoLines(0.14))], [X(0.18), Y(twoLines(0.18))])} /></Mark>
      <Mark s="vd" at={[x1, y0 + 34]} anchor="end" before="活塞的速度 " after="（mm/s）" /><text className="dim" x={X(KNEE)} y={y0 + 28} textAnchor="middle">40</text><text className="dim" x={X(k3)} y={y0 + 28} textAnchor="middle">120</text>
      <Mark s="Fd" at={[x0, 22]} anchor="middle" />
      <Span from={[X(KNEE), y0 + 50]} to={[X(k3), y0 + 50]} /><text x={(X(KNEE) + X(k3)) / 2} y={y0 + 82} textAnchor="middle">快到三倍</text>
      <Span from={[x0 + 14, Y(AT_KNEE)]} to={[x0 + 14, Y(twoLines(k3))]} /><text x={x0 + 24} y={Y((AT_KNEE + twoLines(k3)) / 2) - 12}>力到两倍</text>
    </Art>
  );
}

/** lever：车轮抬 1，减振器只短 1/i。长短按真的运动比画 */
export function Lever() {
  const P: P2 = [90, 420], LONG = 430, at = LONG / FRONT.i, up = 92, q = Math.asin(up / LONG), on = (r: number, turn: number): P2 => [P[0] + r * Math.cos(turn), P[1] - r * Math.sin(turn)], w0 = on(LONG, 0), w1 = on(LONG, q), d0 = on(at, 0), d1 = on(at, q), roof = 196, spot = { x: d1[0], y: 0, k: 1 };
  return (
    <Art label="从车前面看，摆臂一头装在车身上，一头是车轮，减振器接在中间。车轮抬 1，减振器只短 1/i；减振器出的力传到车轮，也只剩 1/i">
      <rect className="mass still" x={40} y={148} width={at + 110} height={48} /><path className="ground" d={line([P[0], 196], [P[0], P[1]])} /><text className="on" x={70} y={179}>车身，夹住不动</text>
      <path className="span dash" d={line(P, w0)} /><rect className="ghost" x={w0[0] - 4} y={w0[1] - 78} width={56} height={156} rx={8} />
      <path className="arm" d={line(P, w1)} /><circle className="dot" cx={P[0]} cy={P[1]} r={7} /><rect className="patch" x={w1[0] - 4} y={w1[1] - 78} width={56} height={156} rx={8} />
      <Strut spot={spot} x={0} low={() => -d1[1]} high={() => -roof} /><circle className="dot" cx={d1[0]} cy={d1[1]} r={6} />
      <Mark s="i" before="1/" anchor="end" at={[d0[0] - 34, (d0[1] + d1[1]) / 2 + 30]}><Span from={[d0[0] - 24, d0[1]]} to={[d0[0] - 24, d1[1]]} /></Mark>
      <Span from={[w0[0] + 74, w0[1]]} to={[w0[0] + 74, w1[1]]} /><text x={w0[0] + 86} y={(w0[1] + w1[1]) / 2 + 6}>走 1</text>
      <Mark s="cd" anchor="end" at={[d1[0] - 34, 262]} after={<> = {v.Fd} ÷ {v.vd}</>} />
      <Mark s="Fd" at={[d1[0] + 14, d1[1] + 104]}><Vec from={[d1[0], d1[1] + 14]} to={[d1[0], d1[1] + 124]} /></Mark>
      <Mark s="Fd" at={[w1[0] + 64, w1[1] + 172]} after={<>/{it("i")}</>}><Vec from={[w1[0] + 24, w1[1] + 88]} to={[w1[0] + 24, w1[1] + 88 + 110 / FRONT.i]} /></Mark>
      <Mark s="cw" at={[716, 128]} anchor="end" say="" after=" = 车轮处的力 ÷ 速度"><path className="span dash" d={line([w1[0] + 24, 140], [w1[0] + 24, w1[1] - 82])} /></Mark>
    </Art>
  );
}
