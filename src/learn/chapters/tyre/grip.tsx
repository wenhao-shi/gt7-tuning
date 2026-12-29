import { A, Art, Letter, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { during, path, since } from "../../kit/scrub.ts";
import { Car, Hairs, HT, Limits, LF, LR, Mark, of, Piece, Way } from "./car.tsx";
import { sideLeft } from "./model.ts";
import { before, full, pushed, unevenLoss } from "./numbers.ts";

const only = (from: number, to = from) => (t: number) => during(t, from, to);

/** jobs：四块接地面各干什么活 */
export function Jobs() {
  const C: P2 = [380, 310], k = 96, at = (x: number, y: number): P2 => [C[0] + x * k, C[1] + y * k];
  return (
    <Art label="从上面看一辆左转的车：四个轮子都把车往弯心拉，只有两个后轮还往前推">
      <Way /><Car at={C} k={k} />
      {[-HT, HT].map((x) => <g key={x}><Vec from={at(x, -LF)} to={[at(x, -LF)[0] - 110, at(x, -LF)[1]]} /><Vec from={at(x, LR)} to={[at(x, LR)[0] - 110, at(x, LR)[1]]} /><Vec className="b" from={at(x, LR)} to={[at(x, LR)[0], at(x, LR)[1] - 100]} /></g>)}
      <text x={at(1.08, -LF)[0]} y={at(0, -LF)[1] - 4}>前轮</text><text x={at(1.08, -LF)[0]} y={at(0, -LF)[1] + 30} className="dim">只管拐弯</text>
      <text x={at(1.08, LR)[0]} y={at(0, LR)[1] - 4}>后轮</text><text x={at(1.08, LR)[0]} y={at(0, LR)[1] + 30} className="dim">拐弯，还推车</text>
    </Art>
  );
}

/** bristles：两块接地面比着看；两个方向各错开多少；每根毛都朝同一个方向出力 */
export function Bristles() {
  const T: P2 = [330, 90], LONG = 430, sx = 0.22, tan = Math.tan(0.33), up = LONG * (1 - sx), across = up * tan, R: P2 = [T[0] + across, T[1] + LONG * sx], low: P2 = [T[0], T[1] + LONG];
  const top = 120, tall = 380, slid = 0.4, way: P2 = [0.6, 0.8], bend = (u: number) => Math.min(6 * slid * u, 6 * u * (1 - u)) * 44, O: P2 = [650, 440], len = 230, tip: P2 = [O[0] - len * way[1], O[1] - len * way[0]];
  return (
    <Art label="从上面看接地面：只拐弯时刷毛往弯心歪，又推车又拐弯时刷毛斜着往前歪">
      <Way />
      <Show on={only(0)}>
        {([[90, "只拐弯", [0, 1]], [430, "又推又拐", [0.75, 0.66]]] as [number, string, P2][]).map(([x, name, w]) => <g key={name}><rect className="contact" x={x} y={top} width={190} height={tall} rx={16} /><Hairs x={x} y={top} w={190} h={tall} bend={(u) => 60 * u} way={w} /><text x={x + 95} y={top - 26} textAnchor="middle">{name}</text><text x={x + 95} y={top + tall + 34} textAnchor="middle" className="dim">后端</text></g>)}
        <text x={355} y={top + 20} textAnchor="middle" className="dim">前端</text><text x={355} y={590} textAnchor="middle" className="dim">灰点：毛根　白点：毛尖</text>
      </Show>
      <Show on={only(1)}>
        <path className="span dash" d={line(low, [T[0], R[1]], R)} /><Vec from={low} to={R} /><text x={T[0] + across * 0.5 + 34} y={400}>真正走的方向</text>
        <circle className="tip0" cx={T[0]} cy={T[1]} r={6} /><circle className="root" cx={R[0]} cy={R[1]} r={7} /><text x={R[0] + 18} y={R[1] + 8}>毛根</text><text x={T[0] - 16} y={T[1] - 12} textAnchor="end">毛尖</text>
        <Span from={[90, T[1]]} to={[90, low[1]]} /><text x={106} y={330} className="dim">送出</text><text x={106} y={362} className="dim">1 m 胎面</text>
        <text x={T[0] - 16} y={350} textAnchor="end">1 − <Letter s={of("sx")} /></text>
      </Show>
      <Mark s="al" on={only(1)} anchor="middle" at={[T[0] + 34, 306]}><Turn at={low} r={180} from={Math.PI / 2} to={Math.PI / 2 - 0.33} /></Mark>
      <Mark s="sx" on={only(1)} anchor="end" at={[T[0] - 44, (T[1] + R[1]) / 2 + 10]}><Span from={[T[0] - 26, T[1]]} to={[T[0] - 26, R[1]]} /></Mark>
      <Mark s="sy" on={only(1)} anchor="middle" at={[T[0] + across / 2, T[1] - 42]}><Span from={[T[0], T[1] - 26]} to={[R[0], T[1] - 26]} /></Mark>
      <Mark s="sig" on={only(1)} at={[T[0] + across * 0.5 + 16, T[1] + 40]}><path className="hair" d={line(T, R)} /></Mark>
      <Show on={only(2)}>
        <rect className="contact" x={120} y={top} width={190} height={tall} rx={16} /><rect className="sliding" x={120} y={top + tall * (1 - slid)} width={190} height={tall * slid} />
        <Hairs x={120} y={top} w={190} h={tall} bend={bend} way={way} slid={slid} /><text x={215} y={top - 26} textAnchor="middle" className="dim">前端</text><text x={215} y={top + tall + 34} textAnchor="middle" className="dim">后端</text>
        <text x={104} y={top + tall * 0.3} textAnchor="end">粘住</text><Vec className="b" from={O} to={tip} /><text x={tip[0] - 6} y={tip[1] - 54} >合力</text><text x={tip[0] - 6} y={tip[1] - 20} className="dim">和每根毛同方向</text>
      </Show>
      <Mark s="t" on={only(2)} at={[346, top + tall * (1 - slid / 2) + 8]} after=" 在滑"><Span from={[330, top + tall * (1 - slid)]} to={[330, top + tall]} /></Mark>
      <Mark s="Fx" on={only(2)} at={[O[0] + 12, (O[1] + tip[1]) / 2 + 8]}><Vec className="soft" from={O} to={[O[0], tip[1]]} /></Mark><Mark s="Fy" on={only(2)} anchor="middle" at={[(O[0] + tip[0]) / 2, O[1] + 36]}><Vec className="soft" from={O} to={[tip[0], O[1]]} /></Mark>
    </Art>
  );
}

/** round：摩擦圆的定义；放大左上那一块，推力加倍，亏四倍 */
const PUSH = Math.sqrt(1 - 0.9 ** 2);
export function Round() {
  const cx = (t: number) => path(t, [370, 640]), cy = (t: number) => path(t, [310, 510]), R = (t: number) => path(t, [205, 440]), at = (side: number, ahead: number) => (t: number): P2 => [cx(t) - side * R(t), cy(t) - ahead * R(t)], ray = (a: number) => (t: number): P2 => [cx(t) + Math.cos(a) * R(t), cy(t) - Math.sin(a) * R(t)];
  return (
    <Art label="摩擦圆：正中是零，往上是朝前推，往左是朝弯心，半径是 μN，力的箭尖不能出圈。放大以后：推力加倍，侧面少掉的变成四倍">
      <Show on={only(0)}><Way /><rect className="contact" x={335} y={240} width={70} height={140} rx={12} /></Show>
      <A as="circle" className="ring" cx={(t: number) => cx(t)} cy={(t: number) => cy(t)} r={(t: number) => R(t)} clipPath="url(#tyre-round)" />
      <clipPath id="tyre-round"><rect x={0} y={0} width={720} height={600} /></clipPath>
      <A className="cross" d={(t: number) => line([Math.max(30, cx(t) - R(t) * 1.1), cy(t)], [Math.min(700, cx(t) + R(t) * 1.1), cy(t)]) + line([cx(t), Math.max(40, cy(t) - R(t) * 1.1)], [cx(t), Math.min(580, cy(t) + R(t) * 1.1)])} />
      <Show on={only(0)}>
        <text x={370} y={66} textAnchor="middle">朝前</text><text x={132} y={318} textAnchor="end">朝弯心</text><text x={608} y={318} className="dim">朝弯外</text><text x={370} y={570} textAnchor="middle" className="dim">朝后</text><text x={382} y={342} className="dim">0</text>
        <Vec className="b" from={at(0, 0)} to={at(0.62, 0.55)} /><path className="thin tied" d={line([370 - 0.62 * 205, 310], [370 - 0.62 * 205, 310 - 0.55 * 205], [370, 310 - 0.55 * 205])} />
        <text x={370 - 0.62 * 205 + 6} y={310 - 0.55 * 205 - 14}>合力</text>
      </Show>
      <Mark s="mu" on={only(0)} at={[478, 372]} after={<Letter s={of("N")} />}><Vec className="soft" from={at(0, 0)} to={ray(-Math.PI / 5)} /></Mark>
      <Mark s="Fx" on={only(0)} at={[384, 262]}><Vec className="soft" from={at(0, 0)} to={at(0, 0.55)} /></Mark>
      <Mark s="Fy" on={only(0)} anchor="middle" at={[300, 344]}><Vec className="soft" from={at(0, 0)} to={at(0.62, 0)} /></Mark>
      <Show on={(t) => since(t, 1)}>
        <path className="line a" d={line([200, 60], [200, 510])} /><text x={214} y={78} className="dim">不推时，侧面到这里</text>
        {[PUSH / 2, PUSH].map((x, i) => { const y = 510 - 440 * x, X = 640 - 440 * sideLeft(1, x); return <g key={x}><path className="span dash" d={line([X, y], [640, y])} /><path className="gap" d={line([200, y], [X, y])} /><circle className="now" cx={X} cy={y} r={7} /><text x={X + 16} y={y + 30}>{i ? "推 2 份，亏 4 份" : "推 1 份，亏 1 份"}</text></g>; })}
        <text x={628} y={498} textAnchor="end" className="dim">0</text>
      </Show>
      <Mark s="Fx" on={(t) => since(t, 1)} at={[674, 510 - 220 * PUSH + 8]}><Span from={[660, 510]} to={[660, 510 - 440 * PUSH]} /></Mark>
      <Mark s="Fy" on={(t) => since(t, 1)} anchor="middle" at={[430, 568]} say="还剩的侧面"><Span from={[640, 534]} to={[640 - 440 * 0.9, 534]} /></Mark>
    </Art>
  );
}

/** rear：一根轴的两个圆；两根轴的极限；钱花在哪里、亏在哪个轮子上 */
export function Rear() {
  const f = full(), s = 205 / f.most.ro, each = f.each * s, Y = 330, circles = [{ x: 130, g: f.most.ri, id: "Fi", name: "内侧后轮" }, { x: 450, g: f.most.ro, id: "Fo", name: "外侧后轮" }] as const, k = 640 / f.P, b = 0.95;
  const parts = [["空气", f.air, "pale"], ["前轮的拖拽", f.front, ""], ["后轮自己的", f.rear, "dark"]] as const; let x0 = 40;
  return (
    <Art label="后轴用满时：内侧后轮的圆小，外侧后轮的圆大，两个轮子往前推得一样多，内侧亏掉的侧向力多">
      <Show on={only(0)}><Way />{circles.map(({ x, g, name }) => { const r = g * s, left = sideLeft(g, f.each) * s; return <g key={name}><circle className="ring" cx={x} cy={Y} r={r} /><path className="cross" d={line([x - r, Y], [x + r, Y]) + line([x, Y - r], [x, Y + r])} /><path className="span dash" d={line([x, Y - each], [x - left, Y - each])} /><path className="gap" d={line([x - r, Y], [x - left, Y])} /><Vec className="b" from={[x, Y]} to={[x - left, Y - each]} /><text x={x} y={Y + r + 34} textAnchor="middle">{name}</text></g>; })}</Show>
      {circles.map(({ x, g, id }) => <Mark key={id} s={id} on={only(0)} at={id === "Fi" ? [x + g * s * 0.8 + 12, Y + g * s * 0.6 + 16] : [x + g * s * 0.55 + 16, Y + g * s * 0.41]}><Vec className="soft" from={[x, Y]} to={[x + g * s * 0.8, Y + g * s * 0.6]} /></Mark>)}
      {circles.map(({ x, id }) => <Mark key={id} s="P" on={only(0)} at={[x + 12, id === "Fi" ? Y - f.most.ri * s - 12 : Y - each - 6]} after="/2"><Vec from={[x, Y]} to={[x, Y - each]} /></Mark>)}
      <Show on={only(1)}>
        <Limits top={110} from={1.3} to={1.46} marks={[1.3, 1.35, 1.4, 1.45]} rows={[{ id: "nf", name: "前轴", now: pushed().f }, { id: "nr", name: "后轴", was: before().r, now: pushed().r }]} />
        <text x={0} y={480} className="dim">蓝虚线：不推车时</text><text x={0} y={516} className="dim">红线：推着车</text>
      </Show>
      <Show on={only(2)}>
        <text x={40} y={60}>两个后轮要推的</text>
        {parts.map(([name, v, tone], i) => { const x = x0, w = v * k; x0 += w; return <g key={name}><Piece x={x} y={80} w={w - 2} h={50} tone={tone} /><text x={i === 2 ? x + w : i === 1 ? x + 4 : x} y={i === 1 ? 202 : 166} textAnchor={i === 2 ? "end" : "start"} className={i === 1 ? "" : "dim"}>{name}{i === 1 ? ` ${Math.round((v / f.P) * 100)}%` : ""}</text></g>; })}
        <text x={40} y={286}>侧面亏掉的</text><Piece x={40} y={306} w={f.inner * b - 2} h={50} tone="b" /><Piece x={40 + f.inner * b} y={306} w={f.outer * b} h={50} />
        <text x={40} y={392}>内侧 {f.inner.toFixed(0)} N</text><text x={40 + (f.inner + f.outer) * b} y={392} textAnchor="end">外侧 {f.outer.toFixed(0)} N</text>
        <text x={40} y={468} className="dim">比一比：左右压得不均亏掉的</text><Piece x={40} y={488} w={unevenLoss() * b} h={34} tone="dark" /><text x={40 + unevenLoss() * b + 12} y={513} className="dim">{unevenLoss().toFixed(0)} N</text>
      </Show>
      <Mark s="P" on={only(2)} anchor="end" at={[680, 60]} after={` = ${f.P.toFixed(0)} N`} />
    </Art>
  );
}
