import { useEffect, useLayoutEffect, useRef } from "react";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { num, once, pct, share } from "../../kit/format.ts";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { REF, WHEELBASE } from "../../model/reference.ts";
import { hands, usePassed } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { benchStrokes, benchView, PUSH } from "./bench.ts";
import { turnBalance } from "./corner.ts";
import { crossing, entry, idealShare, MAX, MIN, moment, STOCK, WET } from "./model.ts";
import { skid, type Spot } from "./spin.ts";
import { hardest, loadAt } from "./straight.ts";
import { turnNow } from "./start.ts";
import "./style.css";

const { use, put } = hands("brake"), Rigs = live(() => import("./Bench.tsx"));
const I = ({ children }: { children: string }) => <tspan fontStyle="italic">{children}</tspan>;
const Sub = ({ of, at }: { of: string; at: string }) => <><I>{of}</I><tspan dy={4} fontSize="10">{at}</tspan></>;
const kn = (x: number) => `${(x / 1000).toFixed(1)} kN`, split = (f: number) => `前 ${f}，后 ${100 - f}`;

/** bench：踏板推在杆的哪一处 */
export function Bench() {
  const front = use((s) => s.bench), [ref, w] = useWidth(), wide = w > 560;
  return (
    <div ref={ref}>
      <div data-tall={!wide || undefined} className="rigs"><Rigs key={String(wide)} className="fillbox" front={front} wide={wide} still={<Sketch view={benchView(wide)} label="踏板推平衡杆，两头各顶一个主缸" strokes={benchStrokes(front, wide)} />} /></div>
      <p className="key"><i className="a" />{split(STOCK)}<i className="b" />{split(front)}<span>每一套左边是前轮，右边是后轮。横着的箭头是制动力</span></p>
      <Range name="踏板推在杆的哪里" value={front} from={STOCK} min={MIN} max={MAX} step={1} show={split} onChange={(bench) => put({ bench })} />
      <Reads><Read name="前轴">{kn((PUSH * front) / 100)}</Read><Read name="后轴">{kn((PUSH * (100 - front)) / 100)}</Read><Read name="合计">{kn(PUSH)}</Read></Reads>
    </div>
  );
}

/** cross：侧面看，两根轴各压多少、各出多少；过了检查再给出交点 */
export function Cross() {
  const d = use((s) => s.d), passed = usePassed("brake/cross"), [ref, w] = useWidth(), beta = STOCK / 100, N = loadAt(d), X = REF.mass * 9.81 * d;
  const h = 250, L = Math.min(300, w * 0.5), scale = L / WHEELBASE, ground = 150, cx = w * 0.46, xf = cx - L * (1 - REF.frontWeight), xr = xf + L, cg = ground - REF.cgHeight * scale * 1.15, r = 0.34 * scale, up = 62 / 14200, along = Math.min(110, w * 0.24) / 15000;
  const s = Math.min(scale / 110, 1);
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`减速 ${d.toFixed(2)} g，前轴压着 ${num(N.f)} 牛、出 ${num(beta * X)} 牛，后轴压着 ${num(N.r)} 牛、出 ${num((1 - beta) * X)} 牛`}>
          <text x={0} y={14} className="dim">← 车往这边开</text>
          <path className="thin" d={`M${Math.max(0, xf - L * 0.42)} ${ground}H${Math.min(w, xr + L * 0.5)}`} />
          <path className="body" d={`M${xf - 88 * s} ${ground - 18 * s}Q${xf - 92 * s} ${ground - 58 * s} ${xf - 50 * s} ${ground - 68 * s}L${xf + 70 * s} ${ground - 82 * s}L${xf + 125 * s} ${ground - 124 * s}H${xr - 65 * s}L${xr + 45 * s} ${ground - 86 * s}L${xr + 78 * s} ${ground - 80 * s}V${ground - 24 * s}Z`} />
          {[xf, xr].map((x) => <circle key={x} className="body" cx={x} cy={ground - r} r={r} style={{ fill: "var(--ink)" }} />)}
          <circle className="dot" cx={cx} cy={cg} r={4} /><text x={cx + 8} y={cg - 6}>重心</text><path className="size" d={`M${cx} ${cg + 5}V${ground}`} /><text x={cx + 6} y={ground - 8}><I>h</I></text>
          {([[xf, N.f, beta * X, "f"], [xr, N.r, (1 - beta) * X, "r"]] as const).map(([x, load, brake, a]) => (
            <g key={a}><Arrow className="soft" x1={x} y1={ground + 4 + load * up} x2={x} y2={ground + 3} /><Arrow x1={x + 6} y1={ground} x2={x + 6 + brake * along} y2={ground} />
              <text x={x - 9} y={ground + 50} textAnchor="end"><Sub of="N" at={a} /></text><text x={x + 12} y={ground + 20}><Sub of="X" at={a} /></text>
              <text x={x} y={h - 22} textAnchor="middle" className="dim">压着 {num(load)} N</text><text x={x} y={h - 4} textAnchor="middle" className="dim">制动力 {num(brake)} N</text></g>))}
        </svg>
      </div>
      <Range name="减速度" value={d} min={0} max={2} step={0.01} show={(x) => `${x.toFixed(2)} g`} onChange={(d) => put({ d })} />
      {passed && <><Plot label="理想的比例随减速度上升，固定的 70% 是一条横线，两条线在 1.35 g 相交" height={280} x={{ min: 0, max: 2.2, ticks: [0, 0.5, 1, 1.5, 2], name: "减速度 d（g）" }} y={{ min: 0.45, max: 0.9, ticks: [0.5, 0.6, 0.7, 0.8, 0.9], name: "前轴出几成", show: (x) => share(x) }}>
        {({ X, Y, curve }) => <>
          <path className="line" d={curve(idealShare)} /><path className="line b" d={`M${X(0)} ${Y(beta)}H${X(2.2)}`} />
          <path className="mark" d={`M${X(crossing(beta))} ${Y(beta)}V${Y(0.45)}`} /><circle className="here" cx={X(crossing(beta))} cy={Y(beta)} r={5} />
          <text x={X(0.35)} y={Y(idealShare(0.35)) + 24}>理想的比例</text><text x={X(0.5)} y={Y(beta) - 10} textAnchor="middle">左边：前轮先锁</text><text x={X(1.83)} y={Y(beta) + 22} textAnchor="middle">右边：后轮先锁</text>
          <circle className="now" cx={X(d)} cy={Y(beta)} r={4} />
        </>}
      </Plot><p className="key"><i />两根轴一样吃力<i className="b" />装在车上的，固定 {STOCK}%</p></>}
    </>
  );
}

const bests = once(() => ({ dry: curveOf(1), wet: curveOf(WET) }));
const curveOf = (wet: number) => Array.from({ length: MAX - MIN + 1 }, (_, i) => hardest((MIN + i) / 100, wet).d);
/** rain：干地和雨天，各刹到有一头锁死 */
export function Rain() {
  const front = use((s) => s.rain), passed = usePassed("brake/rain"), [ref, w] = useWidth(), L = 44, full = w - L - 56;
  const rows = [{ name: "干地", ...hardest(front / 100) }, { name: "雨天", ...hardest(front / 100, WET) }];
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={206} viewBox={`0 0 ${w} 206`} role="img" aria-label={rows.map((r) => `${r.name}：前轴用掉 ${share(r.use.f)}，后轴用掉 ${share(r.use.r)}`).join("；")}>
          {rows.map(({ name, use, first }, i) => { const top = i * 106; return (
            <g key={name}><text x={0} y={top + 14}>{name}</text><text x={L} y={top + 14} className="dim">刹到{first === "f" ? "前" : "后"}轮正要锁死时，各用掉几成抓地</text>
              {(["f", "r"] as const).map((a, k) => { const y = top + 26 + k * 32; return <g key={a}><text x={0} y={y + 16}>{a === "f" ? "前轴" : "后轴"}</text><rect className="track" x={L} y={y} width={full} height={22} rx={3} /><rect className="bar" x={L} y={y} width={full * use[a]} height={22} rx={3} /><text x={L + full + 8} y={y + 16}>{share(use[a])}</text></g>; })}
            </g>); })}
        </svg>
      </div>
      <Range name="前轴出几成" value={front} from={STOCK} min={MIN} max={MAX} step={1} show={(x) => `${x}%`} onChange={(rain) => put({ rain, turn: null })} />
      <Reads>{rows.map((r, i) => <Read key={r.name} name={`${r.name}最多减速`} was={`${STOCK}% 时 ${hardest(STOCK / 100, i ? WET : 1).d.toFixed(2)}`}>{r.d.toFixed(2)} g</Read>)}</Reads>
      {passed && <Plot label="最大减速度随前轴比例变化，干地的尖在 69% 附近，雨天的尖在 61% 附近" height={260} x={{ min: MIN, max: MAX, ticks: [50, 60, 70, 80], name: "前轴出几成", show: (x) => `${x}%` }} y={{ min: 0.4, max: 1.6, ticks: [0.4, 0.8, 1.2, 1.6], name: "最多减速几个 g", show: (x) => x.toFixed(1) }}>
        {({ X, Y }) => (["dry", "wet"] as const).map((k, i) => { const all = bests()[k], y = all[front - MIN]!; return <g key={k}><path className={i ? "line soft" : "line"} d={all.map((v, j) => `${j ? "L" : "M"}${X(MIN + j).toFixed(1)} ${Y(v).toFixed(1)}`).join("")} /><text x={X(51)} y={Y(all[1]!) + 20}>{i ? "雨天" : "干地"}：后轮先锁</text><text x={X(84)} y={Y(all.at(-1)!) + 18} textAnchor="end">前轮先锁</text><circle className="now" cx={X(front)} cy={Y(y)} r={5} /></g>; })}
      </Plot>}
    </>
  );
}

const END = 1.2, SPEED = 120 / 3.6, TILT = Math.PI / 180, STEP = 0.002;
const runs = once(() => [60, 80].map((front) => ({ front, ...skid(front / 100, TILT, SPEED, END, STEP) })));
const lf = WHEELBASE * (1 - REF.frontWeight), lr = WHEELBASE * REF.frontWeight;
const spotAt = (path: Spot[], t: number) => path[Math.min(path.length - 1, Math.round(t / STEP))]!;
/** 俯视的车，车头朝右，原点在重心。k 是每米几个像素 */
function Car({ k, locked, ghost }: { k: number; locked: "f" | "r"; ghost?: boolean }) {
  return <><rect className="body" x={(-lr - 0.95) * k} y={-0.98 * k} width={(WHEELBASE + 1.95) * k} height={1.96 * k} rx={0.5 * k} style={ghost ? { fill: "none" } : { fill: "var(--ink)" }} /><path className="car" d={`M${(lf - 0.25) * k} ${-0.72 * k}L${(lf - 0.7) * k} ${-0.6 * k}V${0.6 * k}L${(lf - 0.25) * k} ${0.72 * k}`} />
    {([["f", lf], ["r", -lr]] as const).map(([a, x]) => [-1, 1].map((s) => <rect key={a + s} className={a === locked ? "tyre locked" : "tyre"} x={(x - 0.35) * k} y={(s * 0.85 - 0.15) * k} width={0.7 * k} height={0.3 * k} />))}</>;
}
/** 力的箭头，每帧直接改它的形状 */
const shaft = (x: number, y: number, fx: number, fy: number) => { const n = Math.hypot(fx, fy); if (n < 4) return ["", ""]; const u = fx / n, v = fy / n, s = Math.min(7, n), bx = x + fx - u * s, by = y + fy - v * s; return [`M${x} ${y}L${bx} ${by}`, `M${x + fx} ${y + fy}L${bx - v * s * 0.5} ${by + u * s * 0.5}L${bx + v * s * 0.5} ${by - u * s * 0.5}Z`]; };

/** spin：同样踩过了头，一辆锁后轮，一辆锁前轮 */
export function Spin() {
  const t = use((s) => s.t), [ref, w] = useWidth(), k = w / 39, h = Math.max(6.6 * k, 78), root = useRef<HTMLDivElement>(null), frame = useRef(0);
  const paint = (at: number) => runs().forEach(({ path }, i) => {
    const g = root.current?.querySelector(`[data-run="${i}"]`); if (!g) return;
    const p = spotAt(path, at), deg = (-p.psi * 180) / Math.PI, per = (3.4 * k) / 14000;
    g.querySelector("[data-now]")!.setAttribute("transform", `translate(${(p.x + 3) * k} ${h / 2 - p.y * k}) rotate(${deg})`);
    for (const [a, x] of [["f", lf], ["r", -lr]] as const) { const f = p[a], [line, tip] = shaft(x * k, 0, f[0] * per, -f[1] * per), [A, B] = g.querySelectorAll(`[data-force="${a}"] path`); A!.setAttribute("d", line!); B!.setAttribute("d", tip!); }
    root.current!.querySelector(`[data-say="${i}"]`)!.textContent = `${Math.abs((p.psi * 180) / Math.PI).toFixed(0)}°`;
  });
  useLayoutEffect(() => { paint(t); });
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const play = () => {
    cancelAnimationFrame(frame.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { put({ t: END }); return; }
    const from = performance.now(), slider = root.current!.querySelector("input")!;
    const go = (now: number) => { const at = Math.min(END, Math.max(0, now - from) / 2000); paint(at); slider.value = String(at); if (at < END) frame.current = requestAnimationFrame(go); else put({ t: END }); };
    frame.current = requestAnimationFrame(go);
  };
  return (
    <div ref={root} className="play">
      <div ref={ref}>
        {runs().map(({ front, first, path }, i) => (
          <div key={front}><p className="say">{front}% 给前轮，<strong>{first === "r" ? "后轮锁死" : "前轮锁死"}</strong></p>
            <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={first === "r" ? "后轮锁死：车头越转越快，最后横过来" : "前轮锁死：车头自己摆正，笔直往前滑"}>
              <path className="trace" d={path.filter((_, j) => j % 20 === 0).map((p, j) => `${j ? "L" : "M"}${(p.x + 3) * k} ${h / 2 - p.y * k}`).join("")} />
              {[0, 0.3, 0.6, 0.9, 1.2].map((at) => { const p = spotAt(path, at); return <g key={at} className="ghost" transform={`translate(${(p.x + 3) * k} ${h / 2 - p.y * k}) rotate(${(-p.psi * 180) / Math.PI})`}><Car k={k} locked={first} ghost /></g>; })}
              <g data-run={i}><g data-now><Car k={k} locked={first} />{(["f", "r"] as const).map((a) => <g key={a} data-force={a} className="arrow"><path /><path className="tip" /></g>)}</g></g>
            </svg></div>))}
      </div>
      <p className="key">淡的轮廓每隔 0.3 秒画一次。琥珀色的轮子锁死了，箭头是一根轴受的力</p>
      <Range name="踩过头以后" value={t} min={0} max={END} step={0.02} show={(x) => `${x.toFixed(2)} 秒`} onChange={(t) => { cancelAnimationFrame(frame.current); put({ t }); }} />
      <Reads>{runs().map((r, i) => <Read key={r.front} name={`${r.first === "r" ? "后" : "前"}轮锁死，车头歪了`}><span data-say={i} /></Read>)}</Reads>
      <button type="button" onClick={play}>放一遍，慢一倍</button>
    </div>
  );
}

const NAMES = ["低速弯", "中速弯", "高速弯"], GRID = [50, 55, 60, 65, 70, 75, 80, 85];
/** 三个弯在完整计算里的线，和小模型的一条 */
const lines = once(() => ({ lab: NAMES.map((_, c) => GRID.map((f) => entry(f)[c]!)), mine: GRID.map((f) => { const { d, n } = moment(f, 1); return turnBalance(f / 100, d, n); }) }));
/** corner：三个弯入弯的平衡 */
export function Corner() {
  const front = use(turnNow), passed = usePassed("brake/corner"), [ref, w] = useWidth(), now = entry(front), was = entry(STOCK), wide = w > 520, left = wide ? 70 : 0, H = wide ? 40 : 54;
  const X = (v: number) => left + ((v + 0.25) / 0.45) * (w - left - 60), top = 30;
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={top + 3 * H + 4} viewBox={`0 0 ${w} ${top + 3 * H + 4}`} role="img" aria-label={NAMES.map((n, i) => `${n}入弯 ${pct(now[i]!)}`).join("，")}>
          <rect className="band" x={X(-0.02)} y={top - 6} width={X(0.02) - X(-0.02)} height={3 * H + 6} /><path className="mark" d={`M${X(0)} ${top - 6}V${top + 3 * H}`} />
          <text x={X(0) - 12} y={12} textAnchor="end" className="dim">← 后轴先滑</text><text x={X(0) + 12} y={12} className="dim">前轴先滑 →</text>
          {NAMES.map((name, i) => { const y = top + i * H + (wide ? 18 : 32), a = X(was[i]!), b = X(now[i]!); return (
            <g key={name}><text x={0} y={wide ? y + 5 : y - 14}>{name}</text><path className="thin" d={`M${left} ${y}H${w - 60}`} />{Math.abs(a - b) > 1 && <path className="moved" d={`M${a} ${y}H${b}`} />}<path className="line a" d={`M${a} ${y - 11}v22`} /><circle className="now" cx={b} cy={y} r={6} /><text x={w} y={wide ? y + 5 : y - 14} textAnchor="end">{pct(now[i]!)}</text></g>); })}
        </svg>
      </div>
      <p className="key"><i className="a" />{split(STOCK)}<i className="b dot" />{split(front)}<span>中间浅色的一条是 ±2%，算中性</span></p>
      <Range name="前轴出几成" value={front} from={STOCK} min={MIN} max={MAX} step={1} show={(x) => `${x}%`} onChange={(turn) => put({ turn })} />
      {passed && <><Plot label="前轴比例越大，三个弯入弯都越偏向转向不足；高速弯的线整条低一截" height={290} x={{ min: MIN, max: MAX, ticks: [50, 60, 70, 80], name: "前轴出几成", show: (x) => `${x}%` }} y={{ min: -0.25, max: 0.25, ticks: [-0.2, -0.1, 0, 0.1, 0.2], name: "入弯的平衡 B", show: (x) => pct(x, 0) }}>
        {({ X, Y }) => { const path = (v: number[]) => v.map((y, j) => `${j ? "L" : "M"}${X(GRID[j]!)} ${Y(y)}`).join(""), { lab, mine } = lines(); return <>
          <path className="mark" d={`M${X(MIN)} ${Y(0)}H${X(MAX)}`} /><path className="line faint" d={path(mine)} /><text x={X(80)} y={Y(mine[6]!) - 8} textAnchor="end" className="dim">小模型，中速弯</text>
          {lab.map((v, i) => <g key={i}><path className={i === 1 ? "line soft" : "line"} d={path(v)} /><circle className="now" cx={X(front)} cy={Y(now[i]!)} r={4} /></g>)}
          <text x={X(51)} y={Y(lab[0]![1]!) - 14}>低速弯</text><text x={X(59)} y={Y(lab[1]![2]!) + 19} className="dim">中速弯</text><text x={X(56)} y={Y(lab[2]![1]!) + 20}>高速弯</text>
        </>; }}
      </Plot></>}
    </>
  );
}
