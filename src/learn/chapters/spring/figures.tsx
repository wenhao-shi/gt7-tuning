import { Fragment, useState, type ReactNode } from "react";
import { wireOf } from "../../../parts/index.ts";
import { Range, Read, Reads, useWidth } from "../../kit/controls.tsx";
import { degree, pct } from "../../kit/format.ts";
import { live } from "../../kit/Live.tsx";
import { Arrow, Plot } from "../../kit/plot.tsx";
import { Story } from "../../kit/Story.tsx";
import { hands, usePassed } from "../../state.ts";
import { Sketch } from "../../three/Sketch.tsx";
import { STEPS } from "../arb/index.ts";
import { benchStrokes, BENCH_VIEW } from "./bench.ts";
import { ACTS, SPEC, strokes, viewOf, type Act } from "./coil.ts";
import { hertzOf, REACH, rollAngle, rollStiffness, shareOf, simple, STOCK, toSetup, wheelRateOf, type Pick } from "./model.ts";
import { hertz } from "./rates.ts";
import "./style.css";

const { use, put } = hands("spring");
const Coil3d = live(() => import("./Coil.tsx")), BenchView = live(() => import("./Bench.tsx"));
const I = ({ children }: { children: string }) => <tspan fontStyle="italic">{children}</tspan>;
/** 从 1 的地方放开，每秒晃 hz 次。这里没有东西让它停下来 */
const swing = (hz: number) => (t: number) => Math.cos(2 * Math.PI * hz * t);

/** cars：三角车身。左边弹簧一样硬，右边频率一样 */
export function Cars() {
  const own = hertzOf("f"), k = wheelRateOf("f"), cars = [{ mass: 200, cls: "line faint" }, { mass: 300, cls: "line" }, { mass: 400, cls: "line soft" }];
  const axes = { x: { min: 0, max: 0.6, ticks: [0, 0.2, 0.4, 0.6], name: "时间（s）" }, y: { min: -1.15, max: 1.15, ticks: [-1, 0, 1], name: "离开平衡位置多远", show: (y: number) => (y ? (y > 0 ? "最高" : "最低") : "0") } };
  return (
    <>
      <div className="pair many">
        <div><p className="key">都用 {Math.round(k / 1000)} N/mm</p><Plot label={`弹簧一样硬：${cars.map((c) => `${c.mass} kg 每秒晃 ${hertz(k, c.mass).toFixed(1)} 次`).join("，")}`} height={220} {...axes}>{({ curve }) => cars.map((c) => <path key={c.mass} className={c.cls} d={curve(swing(hertz(k, c.mass)))} />)}</Plot></div>
        <div><p className="key">都调到 {own.toFixed(2)} Hz</p><Plot label="频率一样：三条线完全重合" height={220} {...axes}>{({ curve }) => <path className="line" d={curve(swing(own))} />}</Plot></div>
      </div>
      <p className="key">{cars.map((c, i) => <Fragment key={c.mass}><i className={["light", "", "heavy"][i]} />{c.mass} kg</Fragment>)}</p>
    </>
  );
}

/** coil：整根，取一圈，拉直 */
export const Coil = ({ children, note }: { children: Record<Act, ReactNode>; note: Record<Exclude<Act, "spring">, ReactNode> }) => (
  <Story id="spring/coil" acts={ACTS} note={(act) => (act === "spring" ? "红色的是前弹簧，灰色的是它里面的减振器。白色箭头是压它的力。" : note[act])}
    picture={(act) => { const { label } = ACTS.find((a) => a.id === act)!; return <Coil3d className="stage3d" act={act} label={label} still={<Sketch view={viewOf(act)} label={label} strokes={strokes(act)} />} />; }}>{children}</Story>
);

/** hertz：换前弹簧，看它沉多少、晃多快 */
export function Hertz() {
  const front = use((s) => s.front), passed = usePassed("spring/hertz"), [push, setPush] = useState(0), hz = hertzOf("f", { "spring.f": front }), was = hertzOf("f");
  return (
    <>
      <BenchView className="bench3d" rate={front} push={push} still={<Sketch view={BENCH_VIEW} label="两根前弹簧压着同样重的一角车身" strokes={benchStrokes(front)} />} />
      <p className="key"><i className="a" />原始 {STOCK.f} N/mm<i className="b" />现在 {front} N/mm<span>压着同样重的一角车身，压缩量画大三倍</span></p>
      <Plot label="压一下再放开，一秒里两角车身怎么晃" height={210} x={{ min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], name: "时间（s）" }} y={{ min: -1.15, max: 1.15, ticks: [-1, 0, 1], name: "压一下再放开，不算减振器", show: (y) => (y ? (y > 0 ? "最高" : "最低") : "0") }}>
        {({ curve }) => <><path className="line a" d={curve((t) => -swing(was)(t), 0, 1, 160)} /><path className="line b" d={curve((t) => -swing(hz)(t), 0, 1, 160)} /></>}
      </Plot>
      <Range name="前弹簧" value={front} from={STOCK.f} min={REACH.f[0]} max={REACH.f[1]} step={REACH.step} show={(x) => `${x} N/mm`} onChange={(front) => put({ front })} />
      <button type="button" onClick={() => setPush(push + 1)}>压一下，放开（放慢四倍）</button>
      <Reads>
        <Read name="钢丝直径" was={`原来 ${(wireOf(SPEC, STOCK.f * 1000) * 1000).toFixed(1)}`}>{(wireOf(SPEC, front * 1000) * 1000).toFixed(1)} mm</Read>
        <Read name="折算到车轮处" was={`原来 ${Math.round(wheelRateOf("f") / 1000)}`}>{Math.round(wheelRateOf("f", { "spring.f": front }) / 1000)} N/mm</Read>
        <Read name="自然频率" was={`原来 ${was.toFixed(2)}`}>{passed ? `${hz.toFixed(2)} Hz` : "过了检查再显示"}</Read>
      </Reads>
    </>
  );
}

/** lean：左，轮胎压扁让车身多歪一份；右，重心歪出去多一个力矩 */
export function Lean() {
  const [ref, w] = useWidth(), wide = w > 640, c = wide ? w / 2 : w, h = 290, cx = c / 2, ground = 236, half = Math.min(110, c * 0.27);
  const turn = (deg: number, x: number, y: number) => `rotate(${deg} ${x} ${y})`, sink = 11, flat = (Math.atan2(2 * sink, 2 * half) * 180) / Math.PI, more = 7;
  const tyre = (s: number) => { const r = 33 - s * sink * 0.5, y = ground - 2 * r; return <rect key={s} className="tyre" x={cx + s * half - 15 - (s > 0 ? 3 : 0)} y={y} width={30 + (s > 0 ? 6 : 0)} height={2 * r} rx={9} />; };
  const cg = { x: cx, y: ground - 140 }, tilt = 11, rad = (tilt * Math.PI) / 180, off = { x: cx + 140 * Math.sin(rad), y: ground - 140 * Math.cos(rad) };
  return (
    <div ref={ref} className={wide ? "side" : "side stacked"}>
      <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="从车后面看，外侧轮胎被压扁，内侧松开，车轴已经歪了一份；弹簧再让车身多歪一份">
        <text x={12} y={18}>轮胎也被压扁</text>
        <path className="thin" d={`M${cx - half - 50} ${ground}H${cx + half + 50}`} />{[-1, 1].map(tyre)}
        <g transform={turn(flat, cx, ground - 33)}><path className="line soft" d={`M${cx - half} ${ground - 33}H${cx + half}`} /></g>
        <g transform={turn(flat + more, cx, ground - 40)}><path className="body" d={`M${cx - half * 0.62} ${ground - 70}h${half * 1.24}v-52l${-half * 0.2} -34h${-half * 0.84}l${-half * 0.2} 34z`} /></g>
        <text x={cx} y={ground - 172} textAnchor="middle" className="dim">车身：再加上弹簧这一份</text>
        <text x={cx - half + 22} y={ground - 10} className="dim">车轴：轮胎这一份</text>
        <text x={cx + half} y={ground + 20} textAnchor="middle" className="dim">外侧多压 Δ</text><text x={cx - half} y={ground + 20} textAnchor="middle" className="dim">内侧少压 Δ</text>
        <text x={12} y={h - 6} className="dim">同一个力矩先后穿过两段，歪的角度相加</text>
      </svg>
      <svg width={c} height={h} viewBox={`0 0 ${c} ${h}`} role="img" aria-label="从车后面看，车身歪了 φ，重心往外移了 hφ，重力多出一个往外掀的力矩">
        <text x={12} y={18}>重心跟着歪出去</text>
        <path className="thin" d={`M${cx - half - 50} ${ground}H${cx + half + 50}`} /><path className="line a" d={`M${cx} ${ground}V${cg.y}`} /><circle className="was" cx={cg.x} cy={cg.y} r={5} />
        <path className="line b" d={`M${cx} ${ground}L${off.x} ${off.y}`} />
        <Arrow x1={off.x} y1={off.y} x2={off.x} y2={off.y + 74} /><text x={off.x + 9} y={off.y + 66}><I>mg</I></text>
        <Arrow x1={off.x} y1={off.y} x2={off.x + 62} y2={off.y} /><text x={off.x + 34} y={off.y - 10}><I>nmg</I></text><circle className="now" cx={off.x} cy={off.y} r={6} />
        <path className="size" d={`M${cx} ${cg.y - 18}H${off.x}`} /><text x={(cx + off.x) / 2} y={cg.y - 25} textAnchor="middle"><I>hφ</I></text>
        <text x={cx + 5} y={ground - 56}><I>φ</I></text><path className="size" d={`M${cx - 26} ${ground}V${cg.y}`} /><text x={cx - 40} y={ground - 66}><I>h</I></text>
        <text x={12} y={ground + 20} className="dim">坐在车上看，离心力往弯外推</text><text x={12} y={h - 6} className="dim">角度画得比真的大很多</text>
      </svg>
    </div>
  );
}

/** pair：两根弹簧和两根杆给出的侧倾刚度，串上轮胎以后剩多少，平衡在哪里 */
export function Pair() {
  const pick = use((s) => s.pick), passed = usePassed("spring/pair"), [ref, w] = useWidth(), setup = toSetup(pick), now = simple(setup).balance * 100, was = simple().balance * 100;
  const L = 44, scale = (w - L - 40) / 470, X = (b: number) => L + ((b + 4) / 11) * (w - L - 20), set = (x: Partial<Pick>) => put({ pick: { ...pick, ...x } }), moved = Object.keys(STOCK).some((k) => STOCK[k as keyof Pick] !== pick[k as keyof Pick]);
  const rows = (["f", "r"] as const).map((a) => ({ a, name: a === "f" ? "前轴" : "后轴", k: rollStiffness(a, setup), was: rollStiffness(a).both / 1000 })), kn = (x: number) => (x / 1000).toFixed(0);
  return (
    <>
      <div ref={ref}>
        <svg width={w} height={196} viewBox={`0 0 ${w} 196`} role="img" aria-label={rows.map((r) => `${r.name}：弹簧 ${kn(r.k.spring)}，防倾杆 ${kn(r.k.bar)}，串上轮胎剩 ${kn(r.k.real)}`).join("；")}>
          <text x={L} y={12} className="dim">侧倾刚度（kN·m/rad）</text>
          {rows.map(({ a, name, k, was }, i) => { const y = 26 + i * 86, end = L + (k.both / 1000) * scale, mid = L + (k.spring / 1000) * scale, blue = L + was * scale; return (
            <g key={a}><text x={0} y={y + 20}>{name}</text>
              <rect className="coil" x={L} y={y} width={mid - L} height={30} /><rect className="rod" x={mid + 2} y={y} width={Math.max(0, end - mid - 2)} height={30} /><path className="line a" d={`M${blue} ${y - 5}v40`} />
              <text x={L + 8} y={y + 20} className="in">弹簧 {kn(k.spring)}</text>{end - mid > 52 && (blue < mid || blue > mid + 50) ? <text x={mid + 10} y={y + 20} className="in">杆 {kn(k.bar)}</text> : <text x={Math.max(end, blue) + 8} y={y + 20}>杆 {kn(k.bar)}</text>}
              <rect className="left" x={L} y={y + 38} width={(k.real / 1000) * scale} height={10} /><text x={L + (k.real / 1000) * scale + 8} y={y + 48} className="dim">串上轮胎剩 {kn(k.real)}</text></g>); })}
        </svg>
        <svg width={w} height={92} viewBox={`0 0 ${w} 92`} role="img" aria-label={`小模型的平衡 ${pct(now / 100)}，原来 ${pct(was / 100)}`}>
          <text x={X(0) - 10} y={14} textAnchor="end" className="dim">← 后轴先滑</text><text x={X(0) + 10} y={14} className="dim">前轴先滑 →</text>
          <path className="base thin" d={`M${X(-4)} 48H${X(7)}`} /><path className="mark" d={`M${X(0)} 24V66`} /><path className="line a" d={`M${X(was)} 34v28`} /><circle className="now" cx={X(now)} cy={48} r={6} /><text x={X(now)} y={84} textAnchor="middle">{pct(now / 100)}</text>
        </svg>
      </div>
      <p className="key"><i className="a" />原始 {STOCK.f} / {STOCK.r} N/mm，D{STOCK.barF} / D{STOCK.barR}<i className="b box" />{moved ? "弹簧，和现在的平衡" : "弹簧，和平衡"}</p>
      <div className="sliders">
        <Range name="前弹簧" value={pick.f} from={STOCK.f} min={REACH.f[0]} max={REACH.f[1]} step={REACH.step} show={(x) => `${x} N/mm，${hertzOf("f", { "spring.f": x }).toFixed(2)} Hz`} onChange={(f) => set({ f })} />
        <Range name="后弹簧" value={pick.r} from={STOCK.r} min={REACH.r[0]} max={REACH.r[1]} step={REACH.step} show={(x) => `${x} N/mm，${hertzOf("r", { "spring.r": x }).toFixed(2)} Hz`} onChange={(r) => set({ r })} />
        {passed && <><Range name="前防倾杆" value={pick.barF} from={STOCK.barF} min={1} max={STEPS.f} step={1} show={(x) => `D${x} / ${STEPS.f}`} onChange={(barF) => set({ barF })} /><Range name="后防倾杆" value={pick.barR} from={STOCK.barR} min={1} max={STEPS.r} step={1} show={(x) => `D${x} / ${STEPS.r}`} onChange={(barR) => set({ barR })} /></>}
      </div>
      <Reads><Read name="前轴分走几成" was={`原来 ${shareOf().toFixed(3)}`}>{shareOf(setup).toFixed(3)}</Read><Read name="每 1 g 车身歪" was={`原来 ${degree(rollAngle(1)).toFixed(2)}°`}>{degree(rollAngle(1, setup)).toFixed(2)}°</Read></Reads>
      {!passed && <p className="say">防倾杆的滑块，算出来以后再出现。</p>}
    </>
  );
}
