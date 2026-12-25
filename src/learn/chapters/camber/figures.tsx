import type { ReactNode } from "react";
import type { Axle } from "../../../engine/index.ts";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { Story } from "../../kit/Story.tsx";
import { hands, usePassed } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { times } from "./lean.ts";
import { axleMost, bestOf, DEG, EDGE, leanAt, most, RANGE, rollOf, SET, STOCK } from "./model.ts";
import { ACTS, actOf, strokes, VIEW, type Act } from "./upright.ts";
import "./style.css";

const { use, put } = hands("camber"), Upright3d = live(() => import("./Upright.tsx"));
const say = (x: number, digits = 1) => x.toFixed(digits).replace("-", "−"), toward = (x: number) => `朝弯${x < 0 ? "外" : "内"} ${Math.abs(x).toFixed(1)}°`;
const I = ({ children }: { children: string }) => <tspan fontStyle="italic">{children}</tspan>;
const leanDeg = (a: Axle, n: number, set: number) => { const x = leanAt(a, n, { [`camber.${a}`]: set }); return { out: x.out / DEG, in: x.in / DEG }; };

/** three：装歪、车身歪、车轮抬起，车轮各往哪边倒 */
export const Three = ({ children }: { children: Record<Act, ReactNode> }) => (
  <Story id="camber/three" acts={ACTS} note={() => "从车后面看，车往左拐，所以这是外侧前轮。灰线竖直，白线跟着车轮，角度都画大了。"}
    picture={(act) => { const { label } = actOf(act); return <Upright3d className="stage3d" act={act} label={label} still={<Sketch view={VIEW} label={label} strokes={strokes(act)} />} />; }}>{children}</Story>
);

const BIG = 4, AXES = { x: { min: 0, max: 1.4, ticks: [0, 0.4, 0.8, 1.2], name: "横向加速度（g）" }, y: { min: -9, max: 7.5, ticks: [-9, -6, -3, 0, 3, 6], name: "倾斜（°），正的朝弯内", show: (y: number) => say(y, 0) } };
/** lean：开得越快，四个轮子各倒多少 */
export function LeanTry() {
  const n = use((s) => s.n), front = use((s) => s.front), passed = usePassed("camber/lean"), [ref, w] = useWidth(), moved = front !== SET.f;
  const now = leanDeg("f", n, front), was = leanDeg("f", n, SET.f), rear = leanDeg("r", n, SET.r), { roll, flat } = rollOf("f", n), h = 250, base = 196, half = Math.min(w * 0.3, 230), tall = 150, cx = w / 2, tilt = (roll / DEG) * BIG;
  const wheel = (x: number, deg: number, cls: string) => <rect className={`tyre ${cls}`} x={x - 24} y={base - tall} width={48} height={tall} rx={11} transform={`rotate(${-deg * BIG} ${x} ${base})`} />;
  const lines = (a: Axle, set: number, cls: string, curve: (f: (x: number) => number, from: number, to: number) => string) => (["out", "in"] as const).map((side) => <path key={side + cls} className={`line ${cls}`} d={curve((x) => leanDeg(a, x, set)[side], 0, EDGE)} />);
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`从车后面看前轴，车往左拐。外侧轮${toward(now.out)}，内侧轮${toward(now.in)}，车身歪 ${(roll / DEG).toFixed(2)} 度`}>
          <path className="thin" d={`M0 ${base}H${w}`} /><path className="body" transform={`rotate(${tilt} ${cx} ${base})`} d={`M${cx - half * 0.62} ${base - 34}h${half * 1.24}v-62l${-half * 0.22} -42h${-half * 0.8}l${-half * 0.22} 42z`} />
          {moved && <>{wheel(cx - half, was.in, "a")}{wheel(cx + half, was.out, "a")}</>}{wheel(cx - half, now.in, "b")}{wheel(cx + half, now.out, "b")}
          <Arrow className="soft" x1={cx + 34} y1={14} x2={cx - 34} y2={14} /><text x={cx - 46} y={19} textAnchor="end" className="dim">弯心</text>
          <text x={cx - half} y={base + 24} textAnchor="middle">内侧</text><text x={cx - half} y={base + 44} textAnchor="middle" className="dim">{toward(now.in)}</text><text x={cx + half} y={base + 24} textAnchor="middle">外侧</text><text x={cx + half} y={base + 44} textAnchor="middle" className="dim">{toward(now.out)}</text>
        </svg>
      </div>
      <div className="pair">
        {(["f", "r"] as const).map((a) => { const x = a === "f" ? now : rear; return (
          <div key={a}><p className="key">{a === "f" ? "前轴" : `后轴，外倾 ${SET.r}°`}</p>
            <Plot label={`${a === "f" ? "前" : "后"}轴：外侧轮${toward(x.out)}，内侧轮${toward(x.in)}`} height={230} {...AXES}>
              {({ X, Y, curve }) => <><path className="mark" d={`M${X(0)} ${Y(STOCK.best / DEG)}H${X(1.4)}`} /><path className="base thin" d={`M${X(0)} ${Y(0)}H${X(1.4)}`} />{a === "f" ? <>{moved && lines("f", SET.f, "a", curve)}{lines("f", front, "b", curve)}</> : lines("r", SET.r, "", curve)}
                <circle className={a === "f" ? "now" : "here"} cx={X(n)} cy={Y(x.out)} r={5} /><circle className={a === "f" ? "now" : "here"} cx={X(n)} cy={Y(x.in)} r={5} /><text x={X(0.1)} y={Y(leanDeg(a, 0.1, a === "f" ? front : SET.r).out) - 10}>外侧轮</text><text x={X(0.1)} y={Y(leanDeg(a, 0.1, a === "f" ? front : SET.r).in) + 21}>内侧轮</text></>}
            </Plot></div>); })}
      </div>
      <p className="key">{moved && <><i className="a" />原始，前外倾 {SET.f}°</>}<i className="b" />现在的前轮<span>横虚线：假设的最好倾斜 {(STOCK.best / DEG).toFixed(0)}°。上图角度画大 {BIG} 倍</span></p>
      <div className="sliders">
        <Range name="横向加速度" value={n} min={0} max={Math.floor(EDGE * 100) / 100} step={0.01} show={(x) => `${x.toFixed(2)} g`} onChange={(n) => put({ n })} />
        {passed && <Range name="前轮的外倾" value={front} from={SET.f} {...RANGE} show={(x) => `${x.toFixed(1)}°`} onChange={(front) => put({ front })} />}
      </div>
      <Reads><Read name="车身歪">{(roll / DEG).toFixed(2)}°</Read><Read name="其中轮胎压扁的">{(flat / DEG).toFixed(2)}°</Read></Reads>
      {!passed && <p className="say">外倾的滑块，算出来以后再出现。</p>}
    </>
  );
}

/** arc：左，从上面看毛根和毛尖；右，力和压力是同一个形状 */
export function Arc() {
  const [ref, w] = useWidth(), wide = w > 640, c = wide ? w / 2 : w, h = 236, L = 34, len = c - 2 * L, y0 = 150, bow = 74, at = (u: number) => y0 - bow * (1 - 4 * u * (1 - u)), par = (k: number) => Array.from({ length: 41 }, (_, i) => `${i ? "L" : "M"}${L + (len * i) / 40} ${186 - k * 4 * (i / 40) * (1 - i / 40)}`).join("");
  return (
    <div ref={ref} className={wide ? "side" : "side stacked"}>
      <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="从上面看接地面。轮子朝上边倒，毛尖留在一条直线上，毛根沿着往下弯的弧走，中间错开得最多">
        <text x={8} y={18}>从上面看，轮子朝画面上方倒</text>
        {Array.from({ length: 11 }, (_, i) => { const u = i / 10, x = L + len * u; return <path key={i} className="hair" d={`M${x} ${y0 - bow}V${at(u)}`} />; })}
        <path className="line" d={`M${L} ${y0 - bow}H${L + len}`} /><path className="line soft" d={Array.from({ length: 41 }, (_, i) => `${i ? "L" : "M"}${L + (len * i) / 40} ${at(i / 40)}`).join("")} />
        <text x={L + len / 2} y={y0 - bow - 12} textAnchor="middle">毛尖</text><text x={L + len / 2} y={y0 + 24} textAnchor="middle">毛根</text>
        <text x={L} y={y0 + 48} className="dim">前端</text><text x={L + len} y={y0 + 48} textAnchor="end" className="dim">后端</text><text x={8} y={h - 6} className="dim">毛尖把毛根往上拉：力朝着轮子倒的那边</text>
      </svg>
      <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="从前端到后端，倾斜的刷毛出的力和摩擦的上限都是抛物线，处处同一个比例">
        <text x={8} y={18}>每一处出多少力</text>
        <path className="fill slide" d={`${par(136)}Z`} /><path className="line soft" d={par(136)} /><path className="line" d={par(44)} /><path className="thin" d={`M${L} 186H${L + len}`} />
        <text x={L + len / 2} y={40} textAnchor="middle">地面最多给得出 <I>μp</I></text><text x={L + len / 2} y={132} textAnchor="middle">刷毛出的 <I>q</I></text>
        <text x={L} y={206} className="dim">前端</text><text x={L + len} y={206} textAnchor="end" className="dim">后端</text><text x={8} y={h - 6} className="dim">两条都是 <I>u(1−u)</I>，处处同一个比例</text>
      </svg>
    </div>
  );
}

const PRESS = [{ name: "直着滚，立直", lean: 0, skew: 0, force: false, say: "处处一样重" }, { name: "过弯，立直", lean: 0, skew: 0.8, force: true, say: "外边太重，里边太轻" }, { name: "过弯，朝弯内倒", lean: 9, skew: 0, force: true, say: "又压匀了" }];
/** across：外侧轮的压力沿着宽度怎么分 */
export function Across() {
  const [ref, w] = useWidth(), wide = w > 560, c = wide ? w / 3 : w, h = 246, base = 152, B = 104;
  return (
    <div ref={ref} className={wide ? "side" : "side stacked"}>
      {PRESS.map((p) => { const x = c / 2, y = (s: number) => base + 6 + 34 * (1 + s * p.skew); return (
        <svg key={p.name} width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label={`${p.name}：${p.say}`}>
          <text x={x} y={16} textAnchor="middle">{p.name}</text><path className="thin" d={`M${x - 100} ${base}H${x + 100}`} />
          <path className="tyre" d={`M${x - B / 2} ${base}L${x - B / 2 - 18 * (p.lean / 9)} ${base - 100}q0 -16 16 -16h${B - 32}q16 0 16 16L${x + B / 2} ${base}Z`} />
          <path className="press" d={`M${x - B / 2} ${base + 6}H${x + B / 2}V${y(1)}L${x - B / 2} ${y(-1)}Z`} />
          {p.force && <><Arrow x1={x + 6} y1={base - 14} x2={x - 44} y2={base - 14} /><text x={x + 12} y={base - 9}><I>F</I></text></>}
          <text x={x - B / 2 - 8} y={base + 40} textAnchor="end" className="dim">里</text><text x={x + B / 2 + 8} y={base + 40} className="dim">外</text><text x={x} y={h - 6} textAnchor="middle" className="dim">{p.say}</text>
        </svg>); })}
    </div>
  );
}

/** 一张图的上下限和刻度，跟着曲线走 */
function fit(values: number[], step: number) { const lo = Math.floor(Math.min(...values) / step - 1e-9) * step, hi = Math.ceil(Math.max(...values) / step + 1e-9) * step, every = Math.max(1, Math.ceil((hi - lo) / step / 5)); return { min: lo, max: hi, ticks: Array.from({ length: Math.floor((hi - lo) / step / every + 1e-6) + 1 }, (_, i) => lo + i * step * every) }; }
/** axle：里外两个前轮各在曲线的哪里，加起来最多的外倾是多少 */
export function Axles() {
  const front = use((s) => s.front), best = use((s) => s.best), more = use((s) => s.more), passed = usePassed("camber/axle"), F = most("f"), law = { best: best * DEG, more: more / 100 }, moved = front !== SET.f;
  const now = leanDeg("f", EDGE, front), was = leanDeg("f", EDGE, SET.f), curve1 = (deg: number) => times(law, deg * DEG), total = (set: number) => (axleMost("f", set, law) / (F.out + F.in)) * 100, top = bestOf("f", law.best), size = (f: number) => 3 + 8 * Math.sqrt(f / F.out);
  const span = (f: (x: number) => number, a: number, b: number) => Array.from({ length: 31 }, (_, i) => f(a + ((b - a) * i) / 30)), c1 = span(curve1, -8.5, 6), y1 = fit([...c1, 1.02, Math.max(...c1) + 0.12 * (Math.max(...c1) - Math.min(...c1))], 0.05), y2 = fit([...span(total, 0, 6), 97, 101.5], 1);
  return (
    <>
      <div className="pair">
        <Plot label={`抓地的倍数随倾斜变化。外侧轮${toward(now.out)}，${curve1(now.out).toFixed(3)} 倍；内侧轮${toward(now.in)}，${curve1(now.in).toFixed(3)} 倍`} height={280} x={{ min: -8.5, max: 6, ticks: [-6, -3, 0, 3, 6], name: "倾斜（°），正的朝弯内", show: (x) => say(x, 0) }} y={{ ...y1, name: "侧向力是立直时的几倍", show: (y) => y.toFixed(2) }}>
          {({ X, Y, curve }) => <><path className="mark" d={`M${X(best)} ${Y(y1.max)}V${Y(y1.min)}`} /><path className="line" d={curve(curve1)} />
            {moved && (["out", "in"] as const).map((k) => <circle key={k} className="was" cx={X(was[k])} cy={Y(curve1(was[k]))} r={size(F[k])} />)}{(["out", "in"] as const).map((k) => <circle key={k} className="now" cx={X(now[k])} cy={Y(curve1(now[k]))} r={size(F[k])} />)}
            <text x={X(now.out)} y={Y(curve1(now.out)) - 17} textAnchor="middle">外侧</text><text x={X(now.in) + 6} y={Y(curve1(now.in)) + 25}>内侧</text></>}
        </Plot>
        <Plot label={`前轴一共最多能出的侧向力，是两个轮子都立直时的 ${total(front).toFixed(1)}%`} height={280} x={{ min: 0, max: 6, ticks: [0, 1, 2, 3, 4, 5, 6], name: "前轮的外倾（°）" }} y={{ ...y2, name: "整根前轴，立直时算 100", show: (y) => y.toFixed(0) }}>
          {({ X, Y, curve }) => <>{passed && <><path className="line" d={curve(total)} /><path className="mark" d={`M${X(top)} ${Y(y2.max)}V${Y(y2.min)}`} /></>}{moved && <circle className="was" cx={X(SET.f)} cy={Y(total(SET.f))} r={5} />}<circle className="now" cx={X(front)} cy={Y(total(front))} r={6} />{!passed && <text x={X(3)} y={Y(y2.min) - 14} textAnchor="middle" className="dim">算出来以后再画这条线</text>}</>}
        </Plot>
      </div>
      <p className="key">{moved && <><i className="a dot" />原始，前外倾 {SET.f}°</>}<i className="b dot" />现在，外倾 {front.toFixed(1)}°<span>外侧和内侧，点越大力越大。极限附近，{EDGE.toFixed(2)} g</span></p>
      <div className="sliders">
        <Range name="前轮的外倾" value={front} from={SET.f} {...RANGE} show={(x) => `${x.toFixed(1)}°`} onChange={(front) => put({ front })} />
        {passed && <><Range name="假如最好的倾斜是" value={best} from={STOCK.best / DEG} min={1.5} max={5} step={0.5} show={(x) => `${x.toFixed(1)}°`} onChange={(best) => put({ best })} /><Range name="假如倒到那里多出" value={more} from={STOCK.more * 100} min={0} max={10} step={1} show={(x) => `${x}%`} onChange={(more) => put({ more })} /></>}
      </div>
      <Reads><Read name="外侧轮立直时最多出">{F.out.toFixed(0)} N</Read><Read name="内侧轮立直时最多出">{F.in.toFixed(0)} N</Read><Read name="侧倾带走">{(rollOf("f", EDGE).lost / DEG).toFixed(2)}°</Read>{passed && <Read name="式子给出的最好外倾">{top.toFixed(1)}°</Read>}</Reads>
    </>
  );
}
