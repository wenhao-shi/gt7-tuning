import { useEffect, useRef, useState, type ReactNode } from "react";
import { Range, Read, Reads, useSeen, useWidth } from "../../kit/controls.tsx";
import { num, once, share } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { Story } from "../../kit/Story.tsx";
import { hands, usePassed } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import type { BumpId } from "../../../library/index.ts";
import { swings } from "./eigen.ts";
import { ACTS, forceOf, moment, STILL, strokes, viewOf, type Act } from "./inside.ts";
import { calm, caseOf, CASES, critical, crossHz, FRONT, heightOf, lab, lockHz, MEAN, modesOf, overshoot, ratios, release, setupOf, VALVE, weightOn, wheelDamping, type Valve } from "./model.ts";
import { holeOnly, KNEE, twoLines, withValve } from "./oil.ts";
import { alone, answer } from "./ride.ts";
import { bothNow } from "./start.ts";
import { Plane } from "./view.tsx";
import { dampingSweep } from "../../../engine/index.ts";
import { buildCar } from "../../../assembly/index.ts";
import "./style.css";

const { m } = kit("damper"), { use, put } = hands("damper");
const Inside = live(() => import("./Inside.tsx"));
const calmly = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 三块并排，窄屏上下叠 */
function Three({ children }: { children: (c: number) => ReactNode }) {
  const [ref, w] = useWidth(), wide = w > 640;
  return <div ref={ref} className={wide ? "side" : "side stacked"}>{children(wide ? w / 3 : w)}</div>;
}

/** loops：弹簧、干摩擦、减振器，大晃一次和小晃一次各围出多大面积 */
export function Loops() {
  const h = 214, y = 108, F = 62;
  return (
    <Three>{(c) => {
      const cx = Math.min(c / 2, 150), X = Math.min(92, c / 2 - 34), axes = <><path className="thin" d={`M${cx - X - 14} ${y}H${cx + X + 14}M${cx} ${y - F - 14}V${y + F + 14}`} /><text x={cx + X + 16} y={y + 16} className="dim">位置</text><text x={cx + 7} y={y - F - 8} className="dim">力</text></>;
      const oval = (s: number, cls: string) => <ellipse className={cls} cx={cx} cy={y} rx={X * s} ry={F * 0.86 * s} />;
      return <>
        <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="弹簧：去和回走同一条线，围出的面积是零"><text x={12} y={18}>弹簧</text>{axes}<path className="line" d={`M${cx - X} ${y + F}L${cx + X} ${y - F}`} /><text x={12} y={h - 8} className="dim">去和回是同一条线，面积是零</text></svg>
        <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="干摩擦：围出一个长方形，小晃一半，面积也是一半"><text x={12} y={18}>干摩擦</text>{axes}<rect className="loop" x={cx - X} y={y - 30} width={2 * X} height={60} /><rect className="loop small" x={cx - X / 2} y={y - 30} width={X} height={60} /><text x={12} y={h - 8} className="dim">晃得小一半，面积小一半</text></svg>
        <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="力和速度成正比：围出一个椭圆，小晃一半，面积只有四分之一"><text x={12} y={18}>力和速度成正比</text>{axes}{oval(1, "loop")}{oval(0.5, "loop small")}<text x={12} y={h - 8} className="dim">晃得小一半，面积剩四分之一</text></svg>
      </>;
    }}</Three>
  );
}

/** 此刻是压缩还是回弹、多大的力。每帧直接写进网页，不经过 React */
function Flow({ act }: { act: Act }) {
  const [box, seen] = useSeen<HTMLDivElement>(), still = moment(act, STILL), full = 2200;
  useEffect(() => {
    if (!seen || calmly()) return;
    let frame = 0;
    const draw = () => { const { down } = moment(act, performance.now() / 1000); box.current?.querySelectorAll("[data-side]").forEach((el) => el.toggleAttribute("data-on", (el as HTMLElement).dataset.side === (down ? "down" : "up"))); frame = requestAnimationFrame(draw); };
    draw(); return () => cancelAnimationFrame(frame);
  }, [act, seen, box]);
  return <div ref={box} className="flow">{([[true, "压缩，油走外圈"], [false, "回弹，油走里圈"]] as const).map(([down, name]) => { const on = down === still.down || undefined, side = down ? "down" : "up", n = forceOf(act, down); return [<span key={side} data-side={side} data-on={on}>{name}</span>, <i key={`${side}i`} style={{ width: `${(n / full) * 100}%` }} />, <output key={`${side}o`}>{num(n, 0, "N")}</output>]; })}</div>;
}
/** inside：读到哪一段，减振器就做哪个动作 */
export const Within = ({ children }: { children: Record<Act, ReactNode> }) => (
  <Story id="damper/inside" acts={ACTS} note={(act) => act === "oil" ? "前减振器从正中间切开，箭头是油，白的是薄片。动作放慢五倍，孔和薄片画大了。" : act === "fast" ? "箭头是推拉活塞杆要用的力。活塞走得和真的一样快。" : "前减振器，红色的是活塞和活塞杆。动作和真的一样快。"}
    picture={(act) => { const { label } = ACTS.find((a) => a.id === act)!; return <><Inside className="stage3d" act={act} label={label} still={<Sketch view={viewOf(act)} label={label} strokes={strokes(act)} />} /><Flow act={act} /></>; }}>{children}</Story>
);

/** holes：长管、短孔、阀片 */
export function Holes() {
  const h = 226, y = 112;
  return (
    <Three>{(c) => {
      const x0 = 26, x1 = Math.min(c - 40, 250), mid = (x0 + x1) / 2, wall = (a: number, b: number, gap: number) => <><rect className="solid" x={a} y={y - 58} width={b - a} height={58 - gap} /><rect className="solid" x={a} y={y + gap} width={b - a} height={58 - gap} /></>;
      return <>
        <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="细长的管里，贴着管壁的油不动，中间最快">
          <text x={12} y={18}>细长的管</text>{wall(x0 + 14, x1 - 14, 26)}
          <path className="size" d={`M${mid - 34} ${y - 26}V${y + 26}`} />{[-20, -10, 0, 10, 20].map((d) => <Arrow key={d} className="soft" x1={mid - 34} y1={y + d} x2={mid - 34 + 72 * (1 - (d / 26) ** 2)} y2={y + d} />)}<path className="line soft" d={Array.from({ length: 27 }, (_, i) => { const d = i * 2 - 26; return `${i ? "L" : "M"}${mid - 34 + 72 * (1 - (d / 26) ** 2)} ${y + d}`; }).join("")} />
          <text x={12} y={h - 26} className="dim">管壁拖住油，一层拖一层</text><text x={12} y={h - 8} className="dim">压差 ∝ 速度</text>
        </svg>
        <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="短的孔，油挤过去变得很快，出来以后打成漩涡">
          <text x={12} y={18}>短的孔</text>{wall(mid - 18, mid + 2, 8)}
          {[-30, 0, 30].map((d) => <Arrow key={d} className="soft" x1={x0} y1={y + d} x2={mid - 30} y2={y + d * 0.42} />)}<Arrow x1={mid - 14} y1={y} x2={mid + 62} y2={y} />
          {[-1, 1].map((s) => <path key={s} className="line soft" d={`M${mid + 28} ${y + s * 9}q26 ${s * 4} 24 ${s * 22}t-24 ${s * 8}t8 ${-s * 17}`} />)}
          <text x={12} y={h - 26} className="dim">冲出去的速度变成漩涡，再变成热</text><text x={12} y={h - 8} className="dim">压差 ∝ 速度²</text>
        </svg>
        <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="孔的出口压着一片薄钢片，压差越大，钢片抬得越高">
          <text x={12} y={18}>压着阀片的孔</text>{wall(mid - 34, mid + 2, 12)}
          <path className="line a" d={`M${mid + 6} ${y - 40}V${y + 40}`} /><path className="shim" d={`M${mid + 6} ${y - 40}Q${mid + 7} ${y - 8} ${mid + 30} ${y + 30}`} /><circle className="dot" cx={mid + 6} cy={y - 42} r={4} />
          <Arrow x1={x0} y1={y} x2={mid - 4} y2={y} /><Arrow className="soft" x1={mid + 12} y1={y + 16} x2={mid + 18} y2={y + 56} />
          <text x={12} y={h - 26} className="dim">推得越用力，缝越大</text><text x={12} y={h - 8} className="dim">压差 ∝ 速度的三分之二次方</text>
        </svg>
      </>;
    }}</Three>
  );
}

/** curve：只有孔、加上阀片、实验室的两段直线 */
export function Curve() {
  const top = 2.4;
  return (
    <>
      <Plot label="力随活塞速度的变化：只有孔时越来越陡，有阀片时越来越平，实验室用两段直线" height={300} x={{ min: 0, max: 0.3, ticks: [0, 0.1, 0.2, 0.3], name: "活塞速度（mm/s）", show: (x) => String(Math.round(x * 1000)) }} y={{ min: 0, max: top, ticks: [0, 1, 2], name: "压缩时的力（kN）" }}>
        {({ X, Y, curve }) => <>
          <path className="mark" d={`M${X(KNEE)} ${Y(0)}V${Y(1.5)}`} /><text x={X(KNEE) + 6} y={Y(0) - 9} className="dim">阀门打开</text>
          <path className="line soft" d={curve((v) => holeOnly(v) / 1000, 0, KNEE * Math.sqrt((top * 1000) / holeOnly(KNEE)))} /><text x={X(0.092)} y={Y(2.18)}>只有孔</text>
          <path className="line" d={curve((v) => withValve(v) / 1000, KNEE)} /><path className="line b" d={`M${X(0)} ${Y(0)}L${X(KNEE)} ${Y(twoLines(KNEE) / 1000)}L${X(0.3)} ${Y(twoLines(0.3) / 1000)}`} />
          <text x={X(0.3)} y={Y(withValve(0.2) / 1000) + 34} textAnchor="end">孔加阀片，推出来的</text><text x={X(0.24)} y={Y(twoLines(0.24) / 1000) - 12} textAnchor="end">实验室用的</text>
        </>}
      </Plot>
      <p className="key"><i className="b" />实验室的前减振器，压缩 {VALVE.bump}%<i />按正文的式子推出来的<span>孔的大小取到两条线在阀门打开处相接</span></p>
    </>
  );
}

const own = Math.sqrt(FRONT.kw / FRONT.ms);
/** settle：一个质量，压下去松手 */
export function Settle() {
  const percent = use((s) => s.percent), passed = usePassed("damper/settle"), T = 0.7;
  return (
    <>
      <Plot label={`松手以后车身的位置，阻尼 ${percent}%`} height={300} x={{ min: 0, max: T, ticks: [0, 0.2, 0.4, 0.6], name: "松手以后（秒）" }} y={{ min: -1, max: 0.8, ticks: [-1, -0.5, 0, 0.5], name: "离停稳的位置还有几成", show: (x) => String(x).replace("-", "−") }}>
        {({ X, Y, curve }) => <>
          <rect className="band" x={X(0)} width={X(T) - X(0)} y={Y(0.05)} height={Y(-0.05) - Y(0.05)} />
          <path className="line a" d={curve((t) => -release(MEAN / 100, own, t), 0, T, 160)} /><path className="line b" d={curve((t) => -release(percent / 100, own, t), 0, T, 240)} />
          {passed && <path className="mark" d={`M${X(calm(percent / 100, own))} ${Y(-0.5)}V${Y(0.2)}`} />}
          <path className="thin" d={`M${X(T) - 24} ${Y(0.42)}V${Y(0.05)}`} /><text x={X(T)} y={Y(0.42) - 6} textAnchor="end" className="dim">±5% 以内</text>
        </>}
      </Plot>
      <p className="key"><i className="a" />原始，压缩和回弹平均 {MEAN}%<i className="b" />现在</p>
      <Range name="阻尼" value={percent} from={MEAN} min={10} max={150} step={1} show={(x) => `${x}%`} onChange={(percent) => put({ percent })} />
      <Reads><Read name={<>车轮处的阻尼 {m`\vcw`}</>}>{num(wheelDamping(FRONT, percent), 0)} N·s/m</Read><Read name="停进 ±5% 要多久">{num(calm(percent / 100, own) * 1000, 0)} ms</Read><Read name="第一次冲过头">{passed ? share(overshoot(percent / 100), 1) : "过了检查再显示"}</Read></Reads>
    </>
  );
}

/** 一根弹簧的折线，从 a 到 b */
const coil = (x: number, a: number, b: number, w: number, turns: number) => { const n = turns * 2, d = (b - a) / (n + 2); return `M${x} ${a}V${a + d}${Array.from({ length: n - 1 }, (_, i) => `L${x + (i % 2 ? -w : w)} ${a + d * (i + 2)}`).join("")}L${x} ${b - d}V${b}`; };
/** 一个角：车身、弹簧、车轮、轮胎。两种晃法各画一个，放慢一样多 */
function Bounce({ name, hz, body, wheel, says }: { name: string; hz: number; body: number; wheel: number; says: string }) {
  const [box, seen] = useSeen<HTMLDivElement>("80px"), [ref, w] = useWidth(360), big = 26, x = 96, B = 90, W = 200, ground = 274;
  const place = (s: number) => ({ b: -body * big * s, t: -wheel * big * s }), first = place(1), spring = (b: number, t: number) => coil(x, B + 28 + b, W - 15 + t, 13, 5), tyre = (t: number) => coil(x, W + 15 + t, ground, 10, 3);
  useEffect(() => {
    if (!seen || calmly()) return;
    let frame = 0; const el = box.current!, get = (k: string) => el.querySelector(`[data-is="${k}"]`)!;
    const parts = { body: get("body"), wheel: get("wheel"), spring: get("spring"), tyre: get("tyre") };
    const draw = () => { const { b, t } = place(Math.cos((2 * Math.PI * hz * performance.now()) / 1000 / 10)); parts.body.setAttribute("transform", `translate(0 ${b})`); parts.wheel.setAttribute("transform", `translate(0 ${t})`); parts.spring.setAttribute("d", spring(b, t)); parts.tyre.setAttribute("d", tyre(t)); frame = requestAnimationFrame(draw); };
    draw(); return () => cancelAnimationFrame(frame);
  });
  const mark = (at: number, move: number) => <g>{Math.abs(move * big) > 3 && <><path className="rest" d={`M${x + 62} ${at}h34`} /><Arrow x1={x + 82} y1={at} x2={x + 82} y2={at - move * big} /><Arrow x1={x + 82} y1={at} x2={x + 82} y2={at + move * big} /></>}<text x={x + 108} y={at + 5}>{num(move, 2)}</text></g>;
  return (
    <div ref={box}><div ref={ref}>
      <svg width={w} height={286} viewBox={`0 0 ${w} 286`} role="img" aria-label={`${name}，每秒 ${num(hz, 1)} 次。${says}`}>
        <text x={12} y={18}>{name}</text>
        <path className="line soft" d={`M${x - 60} ${ground}h120`} /><path data-is="spring" className="coil" d={spring(first.b, first.t)} /><path data-is="tyre" className="coil" d={tyre(first.t)} />
        <g data-is="body" transform={`translate(0 ${first.b})`}><rect className="mass" x={x - 52} y={B - 28} width={104} height={56} rx={4} /><text x={x} y={B + 5} textAnchor="middle" className="on">车身 {FRONT.ms.toFixed(0)} kg</text></g>
        <g data-is="wheel" transform={`translate(0 ${first.t})`}><rect className="mass" x={x - 38} y={W - 15} width={76} height={30} rx={4} /><text x={x} y={W + 5} textAnchor="middle" className="on">车轮 {FRONT.mu} kg</text></g>
        <text x={x - 26} y={(B + W) / 2 + 12} textAnchor="end" className="dim">弹簧</text><text x={x - 26} y={W + 48} textAnchor="end" className="dim">轮胎</text>
        {mark(B, body)}{mark(W, wheel)}
      </svg>
    </div><p className="say">{says}</p></div>
  );
}
/** modes：两种晃法 */
export function Modes() {
  const { slow, fast } = modesOf(FRONT);
  return <div className="pair"><Bounce name={`慢的：每秒 ${num(slow.hz, 1)} 次`} hz={slow.hz} body={1} wheel={slow.y} says="车身在动，车轮只跟着动一小部分。" /><Bounce name={`快的：每秒 ${num(fast.hz, 1)} 次`} hz={fast.hz} body={1 / fast.y} wheel={1} says="车轮在弹簧和轮胎之间跳，车身几乎不动。" /></div>;
}

/** 从 5% 调到 150%，特征值走过的路和两个阻尼比 */
const sweep = once(() => Array.from({ length: 146 }, (_, i) => ({ at: i + 5, ...ratios(FRONT, i + 5) })));
/** lock：一幅特征值，一幅两种晃法的阻尼比 */
export function Lock() {
  const percent = use(bothNow), passed = usePassed("damper/lock"), now = ratios(FRONT, percent), was = ratios(FRONT, MEAN), all = sweep(), hold = lockHz(FRONT);
  const line = (pick: "body" | "wheel", X: (x: number) => number, Y: (y: number) => number) => all.map((p, i) => `${i ? "L" : "M"}${X(p.at).toFixed(1)} ${Y(p[pick]).toFixed(1)}`).join("");
  return (
    <>
      <div className="pair">
        <Plane label={`阻尼 ${percent}% 时四个特征值的位置`} now={now.roots} was={was.roots} trail={passed ? all.filter((_, i) => i % 3 === 0).map((p) => swings(p.roots)) : []}>
          {({ X, Y }) => <>{passed && <><path className="line" d={`M${X(0) - 7} ${Y(hold)}h14`} /><text x={X(0) + 8} y={Y(hold) - 16} textAnchor="end">锁死 {num(hold, 2)}</text></>}</>}
        </Plane>
        <Plot label={`两种晃法的阻尼比：车身 ${num(now.body, 2)}，车轮 ${num(now.wheel, 2)}`} x={{ min: 0, max: 150, ticks: [0, 50, 100, 150], name: "滑块（%）" }} y={{ min: 0, max: 1.05, ticks: [0, 0.5, 1], name: "阻尼比 ζ" }}>
          {({ X, Y }) => <>
            <path className="line faint" d={`M${X(0)} ${Y(0)}L${X(100)} ${Y(1)}`} /><text x={X(88)} y={Y(0.8)} className="dim">只有一个质量时</text>
            {passed && <><path className="line" d={line("body", X, Y)} /><path className="line soft" d={line("wheel", X, Y)} /><text x={X(150)} y={Y(all.at(-1)!.body) - 12} textAnchor="end">车身慢晃</text></>}
            <circle className="was" cx={X(MEAN)} cy={Y(was.body)} r={5.5} /><circle className="was" cx={X(MEAN)} cy={Y(was.wheel)} r={5.5} />
            <circle className="now" cx={X(percent)} cy={Y(now.body)} r={5} /><circle className="now" cx={X(percent)} cy={Y(now.wheel)} r={5} />
            <text x={X(MEAN) + (percent > MEAN ? -10 : 10)} y={Y(was.wheel) + 18} textAnchor={percent > MEAN ? "end" : "start"} className="dim">车轮快跳</text>{!passed && <text x={X(MEAN)} y={Y(was.body) + 22} textAnchor="middle" className="dim">车身慢晃</text>}
          </>}
        </Plot>
      </div>
      <p className="key"><i className="a dot" />原始 {MEAN}%<i className="b dot" />现在<span>特征值那幅：点越靠左消失得越快，贴着底边的不再来回；最左边的“{"<"}”是落在图外面、更靠左的点</span></p>
      <Range name="阻尼" value={percent} from={MEAN} min={5} max={150} step={1} show={(x) => `${x}%`} onChange={(both) => put({ both })} />
      <Reads><Read name="车身慢晃的阻尼比">{num(now.body, 2)}</Read><Read name="车轮快跳的阻尼比">{now.wheel < 1 ? num(now.wheel, 2) : "不再来回"}</Read><Read name="只有一个质量时应该是">{num(percent / 100, 2)}</Read></Reads>
    </>
  );
}

/** band：路面按各种快慢起伏，接地力变多少 */
export function Band() {
  const cross = crossHz(FRONT), top = 900, per = (ratio: number) => (hz: number) => answer(FRONT, ratio, hz).force / 1000;
  return (
    <>
      <Plot label="路面每起伏 1 毫米，接地力变多少牛，随起伏快慢变化" height={320} x={{ min: 0.5, max: 25, ticks: [5, 10, 15, 20, 25], name: "路面每秒起伏几次（Hz）" }} y={{ min: 0, max: top, ticks: [0, 200, 400, 600, 800], name: "每起伏 1 mm，接地力变多少（N）" }}>
        {({ X, Y, curve }) => <>
          <path className="mark" d={`M${X(cross)} ${Y(0)}V${Y(top)}`} />
          <path className="line faint" d={curve((hz) => Math.min(per(0.15)(hz), top), 0.5, 25, 300)} /><path className="line" d={curve(per(1.5), 0.5, 25, 300)} /><path className="line a" d={curve(per(MEAN / 100), 0.5, 25, 300)} />
          <text x={X(5.9)} y={Y(790)}>150%：锁成一块，在轮胎上弹</text><text x={X(17.6)} y={Y(per(0.15)(17.6)) - 10} textAnchor="middle" className="dim">15%：车轮跳</text><text x={X(cross) + 7} y={Y(0) - 9} className="dim">{num(cross, 1)} Hz</text>
        </>}
      </Plot>
      <p className="key"><i className="a" />原始 {MEAN}%<i />150%<i className="faint" />15%</p>
    </>
  );
}

const SCALES = [0.15, 0.3, 0.5, 0.75, 1, 1.4, 2, 3], ROADS: Record<BumpId, string> = { kerb: "压上路肩", teeth: "锯齿路肩", hump: "单个颠簸", rough: "粗糙路面" };
const curves = once(() => { const car = buildCar(setupOf(VALVE)); return CASES.map((id) => ({ id, lab: dampingSweep(car, caseOf(id), SCALES).map((p) => p.variation[1]), own: SCALES.map((s) => alone(FRONT, "f", id, s)) })); });
/** ucurve：四种路面，整车和一个角。要算几十遍，等页面空下来、图快到了再算 */
export function Ucurve() {
  const [box, near] = useSeen<HTMLDivElement>("150% 0px"), [all, setAll] = useState<ReturnType<typeof curves> | null>(null);
  useEffect(() => { if (near && !all) { const t = setTimeout(() => setAll(curves()), 60); return () => clearTimeout(t); } }, [near, all]);
  const at = (s: number) => Math.log2(s);
  return (
    <>
      <div ref={box} className="four">{CASES.map((id, n) => { const c = all?.[n]; return (
        <Plot key={id} label={`${ROADS[id]}：右前轮接地力波动随阻尼的变化`} height={210} x={{ min: at(0.15), max: at(3), ticks: [0.25, 0.5, 1, 2].map(at), name: "阻尼是原来的几倍", show: (x) => String(+(2 ** x).toFixed(2)) }} y={{ min: 0, max: id === "kerb" ? 0.8 : 0.5, ticks: id === "kerb" ? [0, 0.4, 0.8] : [0, 0.2, 0.4], name: ROADS[id], show: (y) => `${Math.round(y * 100)}%` }}>
          {({ X, Y }) => { const path = (list: number[]) => list.map((v, i) => `${i ? "L" : "M"}${X(at(SCALES[i]!))} ${Y(v)}`).join(""); return c && <><path className="line faint" d={path(c.own)} /><path className="line" d={path(c.lab)} /><circle className="was" cx={X(0)} cy={Y(c.lab[4]!)} r={5} /></>; }}
        </Plot>); })}</div>
      <p className="key"><i />实验室的整车<i className="a dot" />原始阻尼<i className="faint" />只算一个角的小模型</p>
    </>
  );
}

/** 右前轮的接地力画成一条线。同一套设定只算一次 */
const traces = new Map<string, [number, number][]>();
function trace(v: Valve, id: BumpId) {
  const key = `${v.bump}/${v.rebound}/${id}`; let line = traces.get(key);
  if (!line) { const { frames } = lab(v, id), step = Math.ceil(frames.length / 420); traces.set(key, (line = frames.filter((_, i) => i % step === 0).map((f) => [f.s, f.wheels[1].load / weightOn(FRONT)]))); }
  return line;
}
/** split：压缩和回弹各调多少 */
export function Split() {
  const valve = use((s) => s.valve), road = use((s) => s.road), on = caseOf(road), end = road === "rough" ? 90 : road === "teeth" ? 45 : 32;
  const set = (x: Partial<Valve>) => put({ valve: { ...valve, ...x } }), one = (key: keyof Valve, name: string) => <Range name={name} value={valve[key]} from={VALVE[key]} min={10} max={150} step={5} show={(x) => `${x}%`} onChange={(x) => set({ [key]: x })} />;
  return (
    <>
      <Plot label={`${ROADS[road]}：右前轮的接地力随走过的距离变化`} height={300} x={{ min: 0, max: end, ticks: Array.from({ length: Math.floor(end / 10) + 1 }, (_, i) => i * 10), name: "走过的距离（m）" }} y={{ min: 0, max: 5, ticks: [0, 1, 2, 3, 4, 5], name: "右前轮的接地力，是静载的几倍" }}>
        {({ X, Y }) => { const path = (v: Valve) => trace(v, road).filter(([s]) => s <= end).map(([s, n], i) => `${i ? "L" : "M"}${X(s).toFixed(1)} ${Y(Math.min(n, 5)).toFixed(1)}`).join(""); return <>
          <path className="mark" d={`M${X(0)} ${Y(1)}H${X(end)}`} /><text x={X(on.road.start) - 6} y={Y(3.4)} textAnchor="end" className="dim">{ROADS[road]}</text><path className="line b" d={path(valve)} /><path className="line a" d={path(VALVE)} />
        </>; }}
      </Plot>
      <p className="key"><i className="a" />原始，压缩 {VALVE.bump}%、回弹 {VALVE.rebound}%<i className="b" />现在<span>接地力到 0 就是离地</span></p>
      <div className="sliders">{one("bump", "压缩，前后一样")}{one("rebound", "回弹，前后一样")}</div>
      <Reads><Read name="两个的平均" was={`原来 ${MEAN}%`}>{(valve.bump + valve.rebound) / 2}%</Read><Read name="粗糙路面上，车头平均离地" was={`原来 ${num(heightOf(lab(VALVE, "rough")) * 1000, 1)}`}>{num(heightOf(lab(valve, "rough")) * 1000, 1)} mm</Read></Reads>
      <table className="cars"><thead><tr><th scope="col">点一下看那段路</th><th scope="col">波动<br />前轮</th><th scope="col">波动<br />后轮</th><th scope="col">离地<br />毫秒</th><th scope="col">车身冲击<br />m/s²</th></tr></thead><tbody>
        {CASES.map((id) => { const now = lab(valve, id), was = lab(VALVE, id), air = (r: typeof now) => num(Math.max(r.airborne[1], r.airborne[3]) * 1000), cell = (a: string, b: string) => <td>{a}<small>{b}</small></td>; return (
          <tr key={id}><th scope="row"><button type="button" aria-pressed={road === id} onClick={() => put({ road: id })}>{ROADS[id]}</button></th>{cell(share(now.variation[1], 1), share(was.variation[1], 1))}{cell(share(now.variation[3], 1), share(was.variation[3], 1))}{cell(air(now), air(was))}{cell(num(now.jolt, 1), num(was.jolt, 1))}</tr>); })}
      </tbody></table>
      <p className="say">小字是原来的。只看右侧两个车轮，路肩压在这一侧；离地取两个里更久的。开起来有下压力，所以平路上的接地力比静载高一点。</p>
    </>
  );
}
