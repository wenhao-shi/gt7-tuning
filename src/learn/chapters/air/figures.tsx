import type { ReactNode } from "react";
import { AIR_DENSITY } from "../../../engine/index.ts";
import { AXLE_Z, HALF } from "../../../assembly/index.ts";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { pct, pts } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { Rows } from "../../kit/Rows.tsx";
import { Story } from "../../kit/Story.tsx";
import { RADIUS, TYRE } from "../../model/reference.ts";
import { axleGrip } from "../../model/tyre.ts";
import { hands, usePassed } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { bestGap, FLOOR, narrowing, nearness } from "./floor.ts";
import { ACTS, strokes, viewOf, type Act } from "./flow.ts";
import { FAST, full, nameOf, perG, pressed, RANGE, relative, simple, SLOW, STOCK, top, WEIGHT, type Wings } from "./model.ts";
import { GT3 } from "../../../library/index.ts";
import "./style.css";

const { m } = kit("air"), { use, put } = hands("air");
const View = live(() => import("./Parts.tsx"));
const I = ({ children }: { children: string }) => <tspan fontStyle="italic">{children}</tspan>;
const Sub = ({ children }: { children: string }) => <><tspan dy={4} fontSize="10">{children}</tspan><tspan dy={-4}>{"\u200b"}</tspan></>;

/** flow：左，沿着流线，一小段空气被前后的压强差推快；右，横着流线，一小团空气被外侧的压强推着拐弯 */
export function Flow() {
  const [ref, w] = useWidth(), wide = w > 560, c = wide ? w / 2 : w, h = 230, cy = 112;
  const x0 = 24, x1 = c - 30, at = (x: number) => { const t = (x - x0) / (x1 - x0), s = t * t * (3 - 2 * t); return 62 - 34 * s; };
  const edge = (s: number) => Array.from({ length: 31 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / 30; return `${i ? "L" : "M"}${x.toFixed(1)} ${(cy + s * at(x)).toFixed(1)}`; }).join("");
  const a = c * 0.42, b = c * 0.56, ox = c / 2, oy = 34, arc = (r: number) => `M${ox - r * Math.sin(1)} ${oy + r * Math.cos(1)}A${r} ${r} 0 0 0 ${ox + r * Math.sin(1)} ${oy + r * Math.cos(1)}`;
  return (
    <div ref={ref} className={wide ? "side" : "side stacked"}>
      <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="一股空气从宽处流到窄处，中间一小段，后面的压强 P 大，前面的压强小，所以越来越快">
        <text x={12} y={18}>沿着流线</text>
        <path className="line soft" d={edge(-1)} /><path className="line soft" d={edge(1)} />
        <path className="body" d={`M${a} ${cy - at(a)}V${cy + at(a)}L${b} ${cy + at(b)}V${cy - at(b)}Z`} />
        <Arrow x1={a - 62} y1={cy} x2={a - 4} y2={cy} /><Arrow x1={b + 44} y1={cy} x2={b + 4} y2={cy} />
        <text x={a - 40} y={cy - 10}><I>p</I></text><text x={b + 14} y={cy - 10}><I>p</I> + d<I>p</I></text><text x={(a + b) / 2} y={cy + 5} textAnchor="middle"><I>S</I>，<I>w</I></text>
        <text x={12} y={h - 8} className="dim">后面推得比前面顶得重，它才会变快</text>
      </svg>
      <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="空气沿着圆弧走，圆心在上面。外侧压强比内侧高，把它往圆心推">
        <text x={12} y={18}>横着流线</text>
        {[86, 112, 138].map((r) => <path key={r} className="line soft" d={arc(r)} />)}
        <circle className="dot" cx={ox} cy={oy} r={3} /><text x={ox + 9} y={oy + 5}>圆心</text>
        <path className="size" d={`M${ox} ${oy + 4}L${ox - 112 * Math.sin(0.62)} ${oy + 112 * Math.cos(0.62)}`} /><text x={ox - 52} y={oy + 44} textAnchor="end"><I>r</I><Sub>c</Sub></text>
        <rect className="body" x={ox - 17} y={oy + 99} width={34} height={26} />
        <Arrow x1={ox} y1={oy + 172} x2={ox} y2={oy + 128} /><Arrow className="soft" x1={ox} y1={oy + 64} x2={ox} y2={oy + 97} />
        <text x={ox + 10} y={oy + 164}><I>p</I> 高</text><text x={ox + 10} y={oy + 67}><I>p</I> 低</text>
        <text x={12} y={h - 8} className="dim">外侧推得比内侧重，它才会拐弯</text>
      </svg>
    </div>
  );
}

const WHEELS = { x: HALF, z: AXLE_Z, r: 0.35 }, NOTE: Record<Act, string> = {
  where: "箭头是时速两百公里时，空气折算到前后两根轴上的力。", wing: "拿掉了两端的立板。流线按二维、无摩擦算，同一条线上相邻两点隔的时间一样。",
  tilt: "后缘抬高多少是示意，GT7 没有说每一格对应多少度。", floor: "从侧面看车头。四条线把流进车底的空气分成一样多的几份。",
};
/** parts：前唇、底板、尾翼，字读到哪一段，画面就到哪里 */
export const Pieces = ({ children }: { children: Record<Act, ReactNode> }) => (
  <Story id="air/parts" acts={ACTS} note={(act) => NOTE[act]} picture={(act) => { const { label } = ACTS.find((a) => a.id === act)!; return <View className="stage3d" act={act} label={label} still={<Sketch view={viewOf(act)} label={label} strokes={strokes(act, WHEELS, pressed(STOCK, 200))} />} />; }}>{children}</Story>
);

const H0 = bestGap(), PEAK = narrowing(H0) - 1, { best } = GT3.wing.value;
/** throat：上，车底那条缝的侧面；下，缝有多高，吸得多紧 */
export function Throat() {
  const [ref, w] = useWidth(), h = 150, g = 118, k = 720, L = 30, R = w - 30, a = L + (R - L) * 0.17, b = L + (R - L) * 0.72, exit = FLOOR.exit * k, gap = H0 * k;
  const high = (x: number) => { const s = (t: number) => t * t * (3 - 2 * t); return x < a ? exit + (gap - exit) * s((x - L) / (a - L)) : x > b ? gap + (exit - gap) * s((x - b) / (R - b)) : gap; };
  const path = (f: number) => Array.from({ length: 61 }, (_, i) => { const x = L + ((R - L) * i) / 60; return `${i ? "L" : "M"}${x.toFixed(1)} ${(g - f * high(x)).toFixed(1)}`; }).join("");
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label="从侧面看车底：空气从左边进来，挤过一条窄缝，再从右边翘起的车尾出去">
          <path className="thin" d={`M${L} ${g}H${R}`} />{[0.25, 0.5, 0.75].map((f) => <path key={f} className="line soft" d={path(f)} />)}<path className="line b" d={path(1)} />
          <path className="size" d={`M${(a + b) / 2} ${g}V${g - gap}`} /><text x={(a + b) / 2} y={g - gap - 9} textAnchor="middle"><I>H</I></text>
          <path className="size" d={`M${R + 8} ${g}V${g - exit}`} /><text x={R + 12} y={g - exit - 8} textAnchor="middle"><I>H</I><Sub>e</Sub></text>
          <path className="size" d={`M${a} ${g + 12}H${b}`} /><text x={(a + b) / 2} y={g + 28} textAnchor="middle"><I>L</I><Sub>u</Sub></text><text x={L} y={14} className="dim">车头在左边</text>
        </svg>
      </div>
      <p className="key"><i className="b" />底板的下表面<span>上下画得比真的大，看得见缝有多窄</span></p>
      <Plot label={`理想空气缝越窄吸得越紧；算上摩擦，在 ${(H0 * 1000).toFixed(0)} 毫米最紧`} height={270} x={{ min: 0, max: 0.12, ticks: [0, 0.02, 0.04, 0.06, 0.08, 0.1, 0.12], name: "底板离地 H（mm）", show: (x) => (x * 1000).toFixed(0) }} y={{ min: 0, max: 1.6, ticks: [0, 0.5, 1], name: "吸得多紧（最紧时是 1）" }}>
        {({ X, Y, curve }) => { const ideal = (H: number) => ((FLOOR.exit / H) ** 2 - 1) / PEAK, from = FLOOR.exit / Math.sqrt(1 + 1.6 * PEAK); return <>
          <path className="line faint" d={curve(ideal, from, 0.12)} /><text x={X(from) + 18} y={Y(1.5)} className="dim">没有摩擦</text>
          <path className="line" d={curve((H) => Math.max(0, (narrowing(Math.max(H, 1e-5)) - 1) / PEAK), 0, 0.12, 160)} /><text x={X(0.076)} y={Y(0.24)} textAnchor="end">算上摩擦</text>
          <path className="line soft" d={curve((H) => nearness(H, best.r), 0.02, 0.09)} /><text x={X(0.018)} y={Y(1) - 13} className="dim">整车测出来的</text>
          <circle className="here" cx={X(H0)} cy={Y(1)} r={5} />
        </>; }}
      </Plot>
    </>
  );
}

const flat = (Z: Wings) => axleGrip(TYRE, WEIGHT.f + Z.f, 0) + axleGrip(TYRE, WEIGHT.r + Z.r, 0), BARE = flat({ f: 0, r: 0 });
/** press：两根轴自己的重量，和空气多压的一份 */
export function Press() {
  const speed = use((s) => s.speed), passed = usePassed("air/press"), Z = pressed(STOCK, speed), [ref, w] = useWidth(), L = 44, scale = (w - L - 74) / 14000, load = (v: number) => { const z = pressed(STOCK, v); return 1 + (z.f + z.r) / (WEIGHT.f + WEIGHT.r); };
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={118} viewBox={`0 0 ${w} 118`} role="img" aria-label={`时速 ${speed} 公里，空气把前轴多压 ${Z.f.toFixed(0)} 牛，后轴多压 ${Z.r.toFixed(0)} 牛`}>
          {(["f", "r"] as const).map((a, i) => { const y = 10 + i * 56, own = WEIGHT[a] * scale, air = Z[a] * scale; return (
            <g key={a}><text x={0} y={y + 21}>{a === "f" ? "前轴" : "后轴"}</text>
              <rect className="own" x={L} y={y} width={own} height={32} /><text x={L + 8} y={y + 21} className="in">重量 {WEIGHT[a].toFixed(0)} N</text>
              <rect className="air" x={L + own + 2} y={y} width={Math.max(0, air - 2)} height={32} /><text x={L + own + air + 9} y={y + 21}>+{Z[a].toFixed(0)}</text>
            </g>); })}
        </svg>
        <p className="key"><i className="own box" />自己的重量<i className="b box" />空气多压的</p>
      </div>
      <Plot label={passed ? "车越快，压得越重，抓地也越多，但是抓地加得慢一些" : "车越快，压得越重"} height={250} x={{ min: 0, max: 280, ticks: [0, 50, 100, 150, 200, 250], name: "车速（km/h）" }} y={{ min: 1, max: 2, ticks: [1, 1.25, 1.5, 1.75, 2], name: "停着时的几倍" }}>
        {({ X, Y, curve }) => { const grip = (v: number) => flat(pressed(STOCK, v)) / BARE; return <>
          <path className="line soft" d={curve(load, 0, 270, 45)} />{passed && <><path className="line" d={curve(grip, 0, 270, 45)} /><text x={X(236)} y={Y(grip(230)) + 24}>抓地</text></>}
          <text x={X(218)} y={Y(load(230)) - 6} textAnchor="end">压着的力</text>
          <circle className="here" cx={X(speed)} cy={Y((passed ? grip : load)(speed))} r={5} />
        </>; }}
      </Plot>
      <Range name="车速" value={speed} min={0} max={270} step={5} show={(x) => `${x} km/h`} onChange={(speed) => put({ speed })} />
      <Reads><Read name={<>前轴多压 {m`\vZf`}</>}>{Z.f.toFixed(0)} N</Read><Read name={<>后轴多压 {m`\vZr`}</>}>{Z.r.toFixed(0)} N</Read>{passed && <Read name={<>后轴的 {m`\vz`} 是前轴的</>}>{speed ? `${relative(STOCK, speed).toFixed(2)} 倍` : "还没有风"}</Read>}</Reads>
    </>
  );
}

/** 时速两百公里时，两根轴加起来的下压力面积 m² */
const AREA = (({ f, r }: Wings) => (f + r) / (0.5 * AIR_DENSITY * (200 / 3.6) ** 2))(pressed(STOCK, 200));
const RS = Array.from({ length: 13 }, (_, i) => 20 + i * 10), poly = (X: (x: number) => number, Y: (y: number) => number, f: (R: number) => number, at = RS) => at.map((R, i) => `${i ? "L" : "M"}${X(R).toFixed(1)} ${Y(f(R)).toFixed(1)}`).join("");
/** limit：弯越大，极限越高 */
export function Limit() {
  const total = WEIGHT.f + WEIGHT.r, A = AREA, plain = (R: number) => TYRE.mu0 / (1 - (TYRE.mu0 * perG(A, total, R)));
  return (
    <Plot label="没有空气时极限是一条平线；有下压力，弯越大极限越高" height={300} x={{ min: 20, max: 140, ticks: [20, 55, 90, 130], name: "弯的半径（m）" }} y={{ min: 1.2, max: 2, ticks: [1.2, 1.4, 1.6, 1.8, 2], name: "最多几个 g", show: (x) => x.toFixed(1) }}>
      {({ X, Y }) => <>
        <path className="line faint" d={poly(X, Y, plain, RS.filter((R) => R <= 110))} /><text x={X(94)} y={Y(1.93)} textAnchor="end" className="dim">如果 μ 不随载荷下降</text>
        <path className="line soft" d={poly(X, Y, (R) => simple(STOCK, R, false).limit)} /><text x={X(138)} y={Y(simple(STOCK, 130, false).limit) + 20} textAnchor="end" className="dim">没有空气</text>
        <path className="line" d={poly(X, Y, (R) => simple(STOCK, R).limit)} /><path className="line dotted" d={poly(X, Y, (R) => full(STOCK, R).limit)} />
        <text x={X(100)} y={Y(simple(STOCK, 100).limit) - 14} textAnchor="end">有空气</text>
      </>}
    </Plot>
  );
}

/** both：下压力和阻力各把平衡往哪边推。先都关掉，再打开下压力，再打开阻力 */
export function Both() {
  const rows = [{ R: RADIUS, name: "中速弯" }, { R: FAST, name: "快弯" }].flatMap(({ R, name }, i) => {
    const [none, down, all] = [full(STOCK, R, ["down", "drag"]).balance, full(STOCK, R, ["drag"]).balance, full(STOCK, R).balance], spot = (id: string, text: string, b: number, gap = false) => ({ id: id + R, name: text, from: b * 100, to: b * 100, say: pct(b), tone: "line" as const, gap });
    return [spot("no", `${name}，没有空气`, none, i > 0), { id: `down${R}`, name: "加上下压力", from: none * 100, to: down * 100, say: pts(down - none) }, { id: `drag${R}`, name: "再加上阻力", from: down * 100, to: all * 100, say: pts(all - down) }, spot("all", "两样都有", all)];
  });
  return <Rows label={rows.map((r) => `${r.name} ${r.say}`).join("，")} min={-8} max={3} sides={["后轴先滑", "前轴先滑"]} rows={rows} joined aimed />;
}

const SOME = [SLOW, 30, 40, RADIUS, 75, 100, FAST];
/** split：从慢弯到快弯，平衡怎么变 */
export function Split() {
  const front = use((s) => s.front), rear = use((s) => s.rear), now: Wings = { f: front, r: rear }, B = (w: Wings, R = RADIUS) => full(w, R).balance, clip = (b: number) => Math.min(12, Math.max(-24, b * 100));
  return (
    <>
      <Plot label={`${nameOf(now)}：中速弯 ${pct(B(now))}，快弯 ${pct(B(now, FAST))}`} height={320} x={{ min: 15, max: 135, ticks: [20, 55, 100, 130], name: "弯的半径（m）" }} y={{ min: -24, max: 12, ticks: [-24, -18, -12, -6, 0, 6, 12], name: "平衡 B（%）", show: (x) => String(x).replace("-", "−") }}>
        {({ X, Y }) => <>
          <path className="mark" d={`M${X(15)} ${Y(0)}H${X(135)}`} /><text x={X(16)} y={Y(9.6)} className="dim">↑ 前轴先滑</text><text x={X(16)} y={Y(-21.6)} className="dim">↓ 后轴先滑</text>
          <path className="line a" d={poly(X, Y, (R) => clip(B(STOCK, R)), SOME)} /><path className="line b" d={poly(X, Y, (R) => clip(B(now, R)), SOME)} />
          {[SLOW, RADIUS, FAST].map((R) => <circle key={R} className="now" cx={X(R)} cy={Y(clip(B(now, R)))} r={5} />)}
        </>}
      </Plot>
      <p className="key"><i className="a" />原始 {nameOf(STOCK)}<i className="b" />现在 {nameOf(now)}</p>
      <div className="sliders">{([["front", "前下压力", STOCK.f], ["rear", "后下压力", STOCK.r]] as const).map(([k, name, from]) => <Range key={k} name={name} value={k === "front" ? front : rear} from={from} {...RANGE} step={1} show={(x) => `${x}%`} onChange={(x) => put(k === "front" ? { front: x } : { rear: x })} />)}</div>
      <Reads>
        <Read name="中速弯的平衡" was={`原来 ${pct(B(STOCK))}`}>{pct(B(now))}</Read><Read name="快弯的平衡" was={`原来 ${pct(B(STOCK, FAST))}`}>{pct(B(now, FAST))}</Read>
        <Read name="快弯最多几个 g" was={`原来 ${full(STOCK, FAST).limit.toFixed(3)}`}>{full(now, FAST).limit.toFixed(3)}</Read><Read name="最高车速" was={`原来 ${top(STOCK).toFixed(0)}`}>{top(now).toFixed(0)} km/h</Read>
      </Reads>
    </>
  );
}
