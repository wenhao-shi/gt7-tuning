import { useId, type ReactNode } from "react";
import { A, arc, Art, Letter, line, Show, Span, Turn, Vec, type P2 } from "../../kit/draw.tsx";
import { once, share } from "../../kit/format.ts";
import { InTime, Play, Says } from "../../kit/Play.tsx";
import { during, since } from "../../kit/scrub.ts";
import { feather, reach, skid, stiffness, type Spot } from "./spin.ts";
import { LF, LR, Mark, of, TopCar, TopWheel } from "./car.tsx";

/* 锁死以后。这几张都从上面看，车往右走；ψ 往左歪是正，也就是图里往上歪 */
type Num = (t: number) => number;
const only = (i: number, to = i): Num => (t) => during(t, i, to), rad = (deg: number) => (deg * Math.PI) / 180;
const Go = () => <><text x={20} y={34} className="dim">从上面看，车往右走 →</text></>;
/** 从 p 往 a 度（往上为正）走 n 格 */
const out = ([x, y]: P2, a: number, n: number): P2 => [x + n * Math.cos(rad(a)), y - n * Math.sin(rad(a))];

/** lock：锁死的轮子朝哪边都一样；歪一点，两种轮子各出多少侧向力；刹掉多少，歪一点推回来的力还剩多少 */
export function Lock() {
  const ps = 16, one: P2 = [250, 190], two: P2 = [250, 460], k = 190, O: P2 = [120, 500], R = 390, keep = (u: number) => stiffness(u) / stiffness(0), at = (u: number, v = keep(u)): P2 => [O[0] + u * R, O[1] - v * R], used = feather(0.7).use, end = at(1), stop = at(1, 1 / stiffness(0)), pts: [number, string][] = [[0.6, `用掉六成，剩 ${share(keep(0.6))}`], [used, `用掉 ${share(used, 1)}`]];
  return (
    <Art label="第一步，三个锁死的轮子朝着不同的方向，地面的力都一样大，都正对着来路往后；第二步，轮子歪了 ψ，锁死的只有很小一份力垂直于轮子，还在滚的有很大一份；第三步，刹车用掉越多，歪一点推回来的力越少；用满了还有四成不到，轮子停住就几乎没有了">
      <Show on={only(0)}><Go />
        {[0, 35, 90].map((turn, i) => { const y = 150 + i * 160; return <g key={turn}><path className="smear wide" d={line([80, y], [420, y])} /><g transform={`translate(430 ${y}) rotate(${90 - turn})`}><TopWheel x={0} y={0} k={150} locked /></g><path className="span dash" d={line([490, y], [690, y])} /></g>; })}
        <text x={560} y={124}>朝着正前</text><text x={560} y={284}>歪了一点</text><text x={560} y={444}>横着</text><Vec from={[430, 310]} to={[240, 310]} /><Vec from={[430, 470]} to={[240, 470]} />
      </Show>
      <Mark s="Fl" on={only(0)} at={[236, 124]} after={<> = <Letter s={of("mu")} /><Letter s={of("N")} /></>}><Vec from={[430, 150]} to={[240, 150]} /></Mark>

      <Show on={only(1)}><Go />{[one, two].map((p, i) => <g key={i}><path className="span dash" d={line(p, [p[0] + 330, p[1]])} /><path className="span dash" d={line(p, out(p, ps, 330))} />{i === 0 && <path className="smear wide" d={line([60, p[1]], p)} />}<g transform={`translate(${p[0]} ${p[1]}) rotate(${90 - ps})`}><TopWheel x={0} y={0} k={k} locked={i === 0} /></g></g>)}<text x={60} y={one[1] - 74}>锁死</text><text x={60} y={two[1] - 90}>还在滚</text><text x={596} y={one[1] + 6} className="dim">走的方向</text><text x={576} y={one[1] - 100} className="dim">朝着的方向</text></Show>
      {[one, two].map((p, i) => <Mark key={i} s="psi" on={only(1)} at={[p[0] + 284, p[1] - 32]}><Turn at={p} r={270} from={0} to={rad(ps)} /></Mark>)}
      <Mark s="Fl" on={only(1)} anchor="end" at={[one[0] - 116, one[1] + 42]}><Vec from={one} to={[one[0] - 200, one[1]]} /></Mark>
      <Mark s="Fs" on={only(1)} at={[one[0] - 30, one[1] - 78]} say="只有一点"><Vec className="b" from={one} to={out(one, ps + 90, 200 * Math.sin(rad(ps)))} /></Mark>
      <Mark s="Fs" on={only(1)} at={[two[0] - 24, two[1] - 138]} say="很大"><Vec className="b" from={two} to={out(two, ps + 90, 140)} /></Mark>
      <Mark s="Fx" on={only(1)} anchor="end" at={[two[0] - 126, two[1] + 74]} say="刹车"><Vec from={two} to={out(two, ps + 180, 130)} /></Mark>

      <Mark s="sb" on={only(1)} anchor="end" at={[two[0] + 262, two[1] - 118]}><Span from={out(out(two, ps, 256), ps + 90, 22)} to={out(out(two, ps, 326), ps + 90, 22)} /></Mark>

      <Show on={(t) => since(t, 2)}>
        <path className="line" d={line(...Array.from({ length: 81 }, (_, i) => at(1 - (1 - i / 80) ** 3)))} /><path className="span dash" d={line(end, stop)} /><path className="base" d={line([O[0], O[1] - R - 30], O, [O[0] + R + 60, O[1]])} />
        {pts.map(([u, name], i) => { const p = at(u); return <g key={name}><path className="span dash" d={line([p[0], O[1]], p)} /><path className={i ? "gap" : "gap calm"} d={line([p[0], O[1]], p)} /><circle className="here" cx={p[0]} cy={p[1]} r={8} />{i === 0 ? <text x={p[0] + 18} y={p[1] - 8}>{name}</text> : <><text x={p[0] + 20} y={p[1] - 24}>{name}</text><text x={p[0] + 20} y={p[1] + 8}>剩 {share(keep(u))}</text></>}</g>; })}
        {[end, stop].map((p, i) => <g key={i}><circle className="here" cx={p[0]} cy={p[1]} r={8} /><text x={p[0] + 20} y={p[1] + (i ? 2 : 14)}>{i ? "停住" : "用满"}，剩 {share((O[1] - p[1]) / R)}</text></g>)}
        <text x={O[0] - 100} y={O[1] - R - 52}>歪一点，推回来多少</text>
      </Show>
      <Mark s="Fx" on={(t) => since(t, 2)} at={[O[0] + R + 40, O[1] + 42]} say="刹车" /><Mark s="Fs" on={(t) => since(t, 2)} anchor="end" at={[O[0] - 14, O[1] - R + 40]} after={<>/<Letter s={of("psi")} /></>} />
    </Art>
  );
}

/** 一辆歪了 ψ 的车，画在画布上：c 是重心，k 一米几格 */
function Tilted({ c, k, psi, locked }: { c: P2; k: number; psi: number; locked: "f" | "r" }) { return <g transform={`translate(${c[0]} ${c[1]}) rotate(${90 - psi})`}><TopCar k={k} locked={locked} /></g>; }
/** yaw：两辆车各受哪些力矩；然后比一比扳回来的本事是锁死那根轴的几倍 */
export function Yaw() {
  const k = 62, ps = 13, cars = [{ c: [310, 170] as P2, locked: "r" as const, name: "后轴锁死" }, { c: [310, 440] as P2, locked: "f" as const, name: "前轴锁死" }];
  const rows = [["60%", 0.6], ["80%", 0.8], ["70%", 0.7], ["69.4%", 0.694]] as const, L = 150, X = (v: number) => L + (v / 31) * 500, y = (i: number) => 96 + i * 108;
  return (
    <Art label="上面一辆后轴锁死：前轴的侧向力在重心前面，把车头越推越歪；下面一辆前轴锁死：后轴的侧向力在重心后面，把车头扳回来。然后是还在滚的那根轴，每歪一弧度的侧向力是锁死那根轴摩擦力的几倍">
      <Show on={only(0)}><Go />{cars.map(({ c, locked, name }) => <g key={name}><path className="span dash" d={line([c[0] - 200, c[1]], [c[0] + 330, c[1]])} /><path className="span dash" d={line(c, out(c, ps, 320))} /><Tilted c={c} k={k} psi={ps} locked={locked} /><circle className="dot" cx={c[0]} cy={c[1]} r={7} /><text x={20} y={c[1] - 84}>{name}</text><text x={700} y={c[1] + 96} textAnchor="end">{locked === "r" ? "越推越歪" : "扳回来"}</text></g>)}</Show>
      {cars.map(({ c, locked }) => { const f = out(c, ps, LF * k), r = out(c, ps + 180, LR * k), roll = locked === "r" ? f : r, lock = locked === "r" ? r : f, grow = locked === "r"; return (
        <g key={locked}>
          <Mark s="psi" on={only(0)} at={[c[0] + 306, c[1] - 26]}><Turn at={c} r={290} from={0} to={rad(ps)} /></Mark>
          <Mark s="C" on={only(0)} after={<Letter s={of("psi")} />} at={[roll[0] - 6, roll[1] - 122]} anchor="end"><Vec from={roll} to={out(roll, ps + 90, 118)} /></Mark>
          <Mark s="Fl" on={only(0)} anchor={grow ? "end" : "middle"} at={grow ? [lock[0] - 104, lock[1] + 44] : [lock[0] - 66, lock[1] - 14]}><Vec from={lock} to={[lock[0] - 130, lock[1]]} /></Mark>
          <Mark s="Iz" on={only(0)} at={[c[0] + 26, c[1] + 104]} anchor="middle"><Turn className="b" at={c} r={78} from={rad(grow ? -70 : 20)} to={rad(grow ? 10 : -60)} /></Mark>
          <Mark s={grow ? "lf" : "lr"} on={only(0)} anchor="middle" at={grow ? [(c[0] + f[0]) / 2 - 12, (c[1] + f[1]) / 2 + 56] : [(c[0] + r[0]) / 2 + 30, (c[1] + r[1]) / 2 + 52]}><Span from={out(c, ps - 90, 24)} to={out(grow ? f : r, ps - 90, 24)} /></Mark>
        </g>); })}

      <Show on={(t) => since(t, 1)}>
        <text x={0} y={40}>还在滚的那根轴，本事是锁死那根的几倍</text>
        {rows.map(([name, b], i) => { const { first, times } = feather(b); return <g key={name}><text x={0} y={y(i) + 24}>{name}</text><text x={0} y={y(i) + 58} className="dim">{first === "f" ? "前轮先锁" : "后轮先锁"}</text><rect className={first === "r" ? "rear" : "front"} x={L} y={y(i)} width={X(times) - L} height={36} /><text x={X(times) + 12 > 620 ? X(times) - 12 : X(times) + 12} y={y(i) + 26} textAnchor={X(times) + 12 > 620 ? "end" : "start"} className={X(times) + 12 > 620 ? "on" : undefined}>{times < 9.5 ? times.toFixed(1) : times.toFixed(0)} 倍</text><text x={L + 120} y={y(i) + 68} className={first === "r" ? "warned" : "dim"}>{first === "r" ? "本事在前轴，推着车头走" : "本事在后轴，扳得回来"}</text></g>; })}
        <path className="cap" d={line([X(1), 88], [X(1), 462])} /><text x={X(1) - 40} y={532} className="dim">竖线大约 1 倍：两边打平</text>
      </Show>
    </Art>
  );
}

export const END = 1.1, SPEED = 120 / 3.6, STEP = 0.002;
const runs = once(() => ([[0.6, "后轮锁死"], [0.8, "前轮锁死"]] as const).map(([b, name]) => ({ name, share: b, ...skid(b, rad(1), SPEED, END, STEP) })));
const spot = (path: Spot[], t: number) => path[Math.min(path.length - 1, Math.max(0, Math.round(t / STEP)))]!;
/** 一格画面，跟着车一起往前走。车歪了多少、往旁边漂了多少都是真的比例 */
function Follow({ x, run, children }: { x: number; run: ReturnType<typeof runs>[number]; children?: ReactNode }) {
  const id = useId(), k = 50, S = 348, c: P2 = [x + 176, 262], { path, first, name } = run, here = (t: number) => spot(path, t), place = (p: Spot, a: number, s: number, now: Spot): P2 => [c[0] + (p.x - now.x + a * Math.cos(p.psi) - s * 0.85 * Math.sin(p.psi)) * k, c[1] - (p.y + a * Math.sin(p.psi) + s * 0.85 * Math.cos(p.psi)) * k], axle = first === "f" ? LF : -LR;
  const stripes = (t: number) => { const by = ((here(t).roll * k * 0.12) % 14) + 14; return by % 14; };
  return (
    <g><clipPath id={id}><rect x={x} y={70} width={S} height={320} /></clipPath><text x={x + 8} y={40}>{name}</text>
      <g clipPath={`url(#${id})`}>
        <A className="lane" d={(t: number) => { const by = (here(t).x * k) % 116; return Array.from({ length: 5 }, (_, i) => line([x + i * 116 - by, 372], [x + i * 116 - by + 50, 372])).join(""); }} /><path className="span dash" d={line([x, c[1]], [x + S, c[1]])} />
        {([-1, 1] as const).map((s) => <A key={s} className="smear" d={(t: number) => { const now = here(t); return line(...Array.from({ length: 24 }, (_, i) => place(spot(path, Math.max(0, t - i * 0.006)), axle, s, now))); }} />)}
        <A as="g" transform={(t: number) => { const p = here(t); return `translate(${c[0]} ${(c[1] - p.y * k).toFixed(1)}) rotate(${(90 - (p.psi * 180) / Math.PI).toFixed(2)})`; }}>
          <TopCar k={k} locked={first} />
          {([["f", -LF], ["r", LR]] as const).filter(([a]) => a !== first).flatMap(([a, y]) => [-0.85, 0.85].map((s) => <g key={a + s}><rect className="wheel" x={(s - 0.15) * k} y={(y - 0.34) * k} width={0.3 * k} height={0.68 * k} rx={3} />{[0, 1].map((i) => <A key={i} className="tread" d={(t: number) => { const Y = (y - 0.24) * k + ((stripes(t) + i * 14) % 28); return line([(s - 0.1) * k, Y], [(s + 0.1) * k, Y]); }} />)}</g>))}
        </A>
      </g>
      {children}
    </g>
  );
}
/** spin：都从 120 km/h 直着刹过了头，车头都先歪 1°，方向盘不动 */
export function Spin() {
  const [back, front] = runs() as [ReturnType<typeof runs>[number], ReturnType<typeof runs>[number]], X = (t: number) => 90 + (t / END) * 590, Y = (d: number) => 660 - (d / 105) * 190, turn = (r: typeof back) => (t: number) => (spot(r.path, t).psi * 180) / Math.PI, when = (d: number) => reach(back.path, d), curve = (r: typeof back) => line(...Array.from({ length: 61 }, (_, i): P2 => { const t = (i / 60) * END; return [X(t), Y(Math.min(105, turn(r)(t)))]; }));
  return (
    <Play name="车头歪了 1° 以后" length={END} rest={when(45)} slow={4} hold={1.2}>
      <Art h={730} label="两辆车都往右走，车头都先歪 1°。后轮锁死的越转越快，不到一秒歪了 45°，一秒出头横过来；前轮锁死的自己摆正，笔直往前滑">
        <InTime>
          <Follow x={0} run={back}><text x={340} y={40} textAnchor="end">歪了 <Says>{(t) => `${turn(back)(t).toFixed(0)}°`}</Says></text></Follow>
          <Follow x={372} run={front}><text x={712} y={40} textAnchor="end">歪了 <Says>{(t) => `${Math.abs(turn(front)(t)).toFixed(0)}°`}</Says></text></Follow>
          <g className="axis">{[10, 45, 90].map((d) => <g key={d}><path d={line([90, Y(d)], [680, Y(d)])} /><text x={82} y={Y(d) + 6} textAnchor="end">{d}°</text></g>)}{[0, 0.4, 0.8].map((t) => <text key={t} x={X(t)} y={690} textAnchor="middle">{t}</text>)}<path className="base" d={line([90, 660], [680, 660])} /><text x={0} y={440}>车头歪了多少</text><text x={680} y={722} textAnchor="end">过了几秒</text></g>
          <path className="line" d={curve(back)} /><path className="line soft" d={curve(front)} />
          {[10, 45, 90].map((d) => <circle key={d} className="hollow" cx={X(when(d))} cy={Y(d)} r={5} />)}
          <text x={X(0.7)} y={Y(66)} textAnchor="end">后轮锁死</text><text x={680} y={Y(0) - 12} textAnchor="end">前轮锁死</text>
          <A as="circle" className="here" r={7} cx={(t: number) => X(t)} cy={(t: number) => Y(Math.min(105, turn(back)(t)))} /><A as="circle" className="here" r={7} cx={(t: number) => X(t)} cy={(t: number) => Y(turn(front)(t))} />
        </InTime>
      </Art>
    </Play>
  );
}
