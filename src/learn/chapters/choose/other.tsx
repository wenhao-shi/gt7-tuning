import { useEffect, useMemo, useState } from "react";
import { DEFAULT_SETUP } from "../../../library/index.ts";
import { Range, Read, Reads } from "../../kit/controls.tsx";
import { Art, line, Show, usePx, Vec, type P2 } from "../../kit/draw.tsx";
import { pct, pts } from "../../kit/format.ts";
import { kit } from "../../kit/kit.tsx";
import { hands } from "../../state.ts";
import { BEST, known, pieces, TRACKS } from "./advice.ts";
import { Nine, Pushes, say, signed } from "./cells.tsx";
import { SHIFTS, lostIf } from "./doubt.ts";
import { AWAY } from "./lap.ts";
import { Axes, Band, first, HOME, lean, Mini, only, OUT, place, Road, Tags } from "./map.tsx";
import { carOf, cellsOf, GOOD, LIGHT, lapOf, predict, RECIPE, saved, SLOW_IN, FAST_MID, trial, worth, type Set } from "./model.ts";
import { soon, useSoon } from "./soon.tsx";
import type { Place } from "./start.ts";
import { trials } from "./trials.ts";
import { wideOf } from "./laps.tsx";

const { quote } = kit("choose"), { use, put } = hands("choose");

const MANY = 30, SIZES = [0.1, 0.2, 0.4];
const dots = new Map<string, P2[]>();
/** 第 no 次随手调：两格各是照列加出来的和真的 */
const dotOf = (no: number, size: number) => { const key = `${no} ${size}`; let d = dots.get(key); if (!d) { const set = trial(no, size), guess = predict(set), was = cellsOf(carOf()), now = cellsOf(carOf(set)); dots.set(key, (d = [SLOW_IN, FAST_MID].map((i): P2 => [guess[i]!, now[i]! - was[i]!]))); } return d; };
export const cloud = (size: number) => Array.from({ length: MANY }, (_, i) => dotOf(i, size)).flat();
export const offBy = (size: number) => { const off = cloud(size).map(([a, b]) => Math.abs(a - b)).sort((a, b) => a - b); return { half: off[Math.floor(off.length / 2)]!, most: off.at(-1)! }; };
/** trust：随手调三个滑块，照列加出来的和真正算出来的。红的一截是差了多少 */
export function Trust() {
  const size = use((s) => s.size), top = 16, X = (x: number) => 380 + x * 17.5, Y = (y: number) => 286 - y * 15.5, cut = (v: number) => Math.max(-top, Math.min(top, v));
  useSoon(SIZES.length * MANY, (i) => dotOf(i % MANY, SIZES[Math.floor(i / MANY)]!));
  return (
    <div className="sheet"><Art h={600} label={`三个滑块各动全程的 ${size * 100}% 以内，照列相加和完整计算，差得最多的 ${offBy(size).most.toFixed(1)} 点`}>
      <Axes x={[X(-top), X(top)]} y={[Y(-top), Y(top)]} xs={[-10, 0, 10].map((x) => [X(x), pts(x / 100, 0)])} ys={[-10, 0, 10].map((y) => [Y(y), pts(y / 100, 0)])} side="完整计算变几点" name="照列加出来变几点" />
      <path className="line faint" d={line([X(-top), Y(-top)], [X(top), Y(top)])} /><text className="dim" x={X(11)} y={Y(13.4)} textAnchor="end">完全一样</text>
      {cloud(size).map(([a, b], i) => <g key={i}><path className="miss" d={line([X(cut(a)), Y(cut(a))], [X(cut(a)), Y(cut(b))])} /><circle className="try" cx={X(cut(a))} cy={Y(cut(b))} r={5} /></g>)}
    </Art></div>
  );
}
export const TrustReads = () => { const o = offBy(use((s) => s.size)); return <Reads><Read name="一半的点差不到">{o.half.toFixed(2)} 点</Read><Read name="差得最多的">{o.most.toFixed(1)} 点</Read></Reads>; };

/** 开法的一行：三种弯各变几点 */
interface Way { name: string; by: () => string[]; bar?: boolean }
const BRAKE: Way = { name: "入弯，多带 0.1 g 刹车", by: () => [quote("brake0"), quote("brake1"), quote("brake2")] };
const HANDS: Way[] = [{ name: "入弯，方向打到底的路短两成", by: () => [quote("rush0"), quote("rush1"), quote("rush2")] }, BRAKE, { name: "入弯，前防倾杆硬一档", bar: true, by: () => [quote("bar0"), quote("bar1"), quote("bar2")] }, { name: "弯中，早给 0.1 g 的油", by: () => [quote("gas0"), quote("gas1"), quote("gas2")] }, { name: "弯中，前防倾杆硬一档", bar: true, by: () => [quote("mid0"), quote("mid1"), quote("mid2")] }];
const FEET: (Way & { front: number })[] = [{ ...BRAKE, name: "前轴 70%，多带 0.1 g 刹车", front: 70 }, { name: "前轴 60%，多带 0.1 g 刹车", front: 60, by: () => [quote("rear0"), quote("rear1"), quote("rear2")] }];
const value = (s: string) => Number(s.replace("−", "-"));
/** habits：手脚的习惯，和一档防倾杆比 */
export function Habits() {
  const px = usePx(), K = 27, col = (i: number) => 128 + i * 228, up = Math.max(20, 16 * px);
  const Row = ({ w, y, tone }: { w: Way; y: number; tone: string }) => <g><text className={w.bar ? "dim" : ""} x={0} y={y - up}>{w.name}</text>{w.by().map((s, i) => { const v = value(s), x = col(i); return <g key={i}><path className="mark" d={line([x, y - 12], [x, y + 12])} /><Vec className={tone} from={[x, y]} to={[x + v * K, y]} /><text x={v < 0 ? x + 10 : x + v * K + 10} y={y + 6}>{s}</text></g>; })}</g>;
  const Head = ({ y }: { y: number }) => <g>{["低速弯", "中速弯", "高速弯"].map((c, i) => <text key={c} className="dim" x={col(i)} y={y} textAnchor="middle">{c}</text>)}</g>;
  return (
    <Art h={600} label={[...HANDS, FEET[1]!].map((w) => `${w.name}：低速弯 ${w.by()[0]}，中速弯 ${w.by()[1]}，高速弯 ${w.by()[2]}`).join("；")}>
      <Head y={40} />
      <Show on={only(0)}>{HANDS.map((w, i) => <Row key={w.name} w={w} y={118 + i * 100} tone={w.bar ? "soft" : "b"} />)}</Show>
      <Show on={only(1)}>{FEET.map((w, i) => { const y = 150 + i * 240; return <g key={w.name}><Row w={w} y={y} tone="b" />
        <Mini x={86} y={y + 104} long={130} /><Vec className="soft" from={[150, y + 66]} to={[150 + w.front * 3, y + 66]} /><Vec className="soft" from={[150, y + 146]} to={[150 + (100 - w.front) * 3, y + 146]} />
        <text x={162 + w.front * 3} y={y + 72}>前轴的制动力 {w.front}%</text><text x={162 + (100 - w.front) * 3} y={y + 152}>后轴 {100 - w.front}%</text></g>; })}</Show>
      <text className="dim" x={0} y={588}>← 往甩尾</text><text className="dim" x={716} y={588} textAnchor="end">往推头 →</text>
    </Art>
  );
}

const both = (parts: { corner: number; straight: number }[]) => parts.map((p) => p.corner + p.straight);
/** other：小跑车，四个弯的赛道。整辆车的抓地多 1%，每个弯省多少 */
export function Other() {
  const all = both(worth(carOf({}, "light"), "grip", AWAY).parts), px = usePx();
  return (
    <Art h={600} label={`只有四个弯的赛道，小跑车的抓地多 1%，每个弯连同后面的直道省：${all.map((x, i) => `${OUT.parts[i]!.name} ${x.toFixed(0)} 毫秒`).join("，")}`}>
      <Road at={OUT} />{OUT.parts.map((p, i) => <Band key={i} at={OUT} from={p.from + 4} to={p.to - 4} width={wideOf(all[i]!)} className={i === BEST.away ? "in" : "quiet"} />)}
      <Tags at={OUT} say={(i) => `${all[i]!.toFixed(0)} 毫秒`} />
      <Mini x={320} y={300} long={128} warn="f" turn={9} /><text x={320} y={300 + 82 + 14 * Math.max(1, px * 0.8)} textAnchor="middle">入弯，前轴先用满</text>
    </Art>
  );
}
/** 小跑车的数据，和参考车并排 */
export function Body() {
  const { body } = carOf(), rows: [string, string, string][] = [
    ["质量", `${LIGHT.mass} kg`, `${body.mass} kg`], ["前轴分到的重量", `${LIGHT.frontWeight * 100}%`, `${body.frontWeight * 100}%`], ["重心高", `${LIGHT.cgHeight} m`, `${body.cgHeight} m`], ["轴距，轮距", `${LIGHT.wheelbase}，${LIGHT.track} m`, `${body.wheelbase}，${body.track} m`],
    ["横摆惯量", `${LIGHT.yawInertia} kg·m²`, `${body.yawInertia} kg·m²`], ["发动机的力", `${LIGHT.power * 100}%`, "100%"], ["前、后下压力", `${LIGHT.down.f * 100}%，${LIGHT.down.r * 100}%`, "100%，100%"],
  ];
  return <table className="values"><thead><tr><th scope="col">都是假设的</th><th scope="col">小跑车</th><th scope="col">参考车</th></tr></thead><tbody>{rows.map(([name, a, b]) => <tr key={name}><th scope="row">{name}</th><td><data value="light">{a}</data></td><td><data value="ref">{b}</data></td></tr>)}</tbody></table>;
}

/** stranger 的赛道，画得小一点 */
const SMALL: Record<Place, ReturnType<typeof place>> = { home: place(TRACKS.home, 40, 18, 0.235), away: place(TRACKS.away, 70, 18, 0.27) };
/** stranger：最值钱的弯亮着；九格里每一格，蓝虚线是原来，红线是现在，琥珀色的轴先用满 */
export function Stranger() {
  const { who, place, set } = use((s) => s), at = SMALL[place], was = cellsOf(carOf({}, who)), now = cellsOf(carOf(set, who)), best = at.parts[BEST[place]]!, px = usePx(), K = 1.2, lift = Math.max(11, 8.5 * px), P = at.P(best.from + best.long / 2);
  return (
    <div className="sheet"><Art h={600} label={`${who === "light" ? "小跑车" : "参考车"}，九格的平衡：${now.map((b, i) => `${say(was[i]!)} 变成 ${say(b)}`).join("；")}`}>
      <Road at={at} plain /><Band at={at} from={best.from} to={best.from + best.long} width={8} /><text x={P[0] + (place === "home" ? 14 : -16)} y={P[1] + 34} textAnchor={place === "home" ? "start" : "end"}>{best.name}</text>
      <Mini x={420} y={86} long={104} warn={first(now[6]!)} turn={lean(now[6]!)} /><Mini x={590} y={86} long={104} warn={first(now[7]!)} turn={lean(now[7]!)} />
      <text className="dim" x={420} y={164} textAnchor="middle">高速入弯</text><text className="dim" x={590} y={164} textAnchor="middle">高速弯中</text>
      <Nine y={236} h={112} side={86} bend={false}>{(i, x, y) => { const X = (b: number) => x + Math.max(-50, Math.min(50, b)) * K, lit = i === 6 || i === 7; return <g>
        {lit && <rect className="zone" x={x - 101} y={y - 54} width={202} height={108} />}
        <path className="mark" d={line([x, y - 2], [x, y + 28])} /><path className="line a" d={line([X(was[i]!), y - 2], [X(was[i]!), y + 28])} /><path className="line b" d={line([X(now[i]!), y - 2], [X(now[i]!), y + 28])} />
        <text x={x} y={y - lift} textAnchor="middle">{say(now[i]!)}</text></g>; }}</Nine>
      <text className="dim" x={86} y={594}>← 甩尾</text><text className="dim" x={720} y={594} textAnchor="end">推头 →</text>
    </Art></div>
  );
}
/** 滑块停下来，就在空闲的时候把这一圈一小块一小块地跑完。跑好以前，不写别的设定的圈速 */
export function useLap() {
  const who = use((s) => s.who), place = use((s) => s.place), set = use((s) => s.set), ms = known({ who, place, set });
  useEffect(() => { if (known({ who, place, set }) !== undefined) return; let stop = () => {}; const t = setTimeout(() => { stop = soon(pieces({ who, place, set }, (ran) => put({ ran })), true); }, 60); return () => { clearTimeout(t); stop(); }; }, [who, place, set]);
  // 四个设定的圈速先算好，点下去就有
  useEffect(() => soon(trials.stranger.presets.flatMap((p) => { const h = p.set as { who: typeof who; place: Place; set: Set }; return known(h) === undefined ? pieces(h) : []; })), []);
  use((s) => s.ran);
  return ms;
}
export function StrangerReads() {
  const ms = useLap(), who = use((s) => s.who), place = use((s) => s.place), [stock, setStock] = useState<number>();
  useEffect(() => soon([() => setStock(lapOf(carOf({}, who), TRACKS[place]).time)]), [who, place]);
  return <Reads><Read name="原来一圈">{stock === undefined ? "…" : `${stock.toFixed(2)} 秒`}</Read><Read name="这一套">{ms === undefined ? "…" : Math.abs(ms) < 0.5 ? "一样快" : `${ms < 0 ? "快" : "慢"} ${Math.abs(ms).toFixed(0)} 毫秒`}</Read></Reads>;
}
const Switch = <K extends "who" | "place">({ id, name, all }: { id: K; name: string; all: [string, string][] }) => { const now = use((s) => s[id]); return <fieldset className="switch"><legend>{name}</legend>{all.map(([v, t]) => <label key={v} data-on={now === v || undefined}><input type="radio" name={`choose-${id}`} checked={now === v} onChange={() => put({ [id]: v })} />{t}</label>)}</fieldset>; };
export function StrangerKnobs() {
  const set = use((s) => s.set), knob = (id: keyof typeof DEFAULT_SETUP) => ({ value: set[id]!, from: DEFAULT_SETUP[id], step: 1, onChange: (v: number) => put({ set: { ...set, [id]: v } }) });
  return (
    <><div className="switches"><Switch id="who" name="车" all={[["light", "小跑车"], ["ref", "参考车"]]} /><Switch id="place" name="赛道" all={[["away", "四个弯"], ["home", "六个弯"]]} /></div>
      <div className="sliders four">
        <Range of="choose/be" name="前轴制动力" {...knob("brake.front")} min={60} max={80} show={(v) => `${v}%`} /><Range of="choose/Mh" name="加速灵敏度" {...knob("diff.accel")} min={5} max={60} show={(v) => `${v} 级`} />
        <Range of="choose/Kbf" name="前防倾杆" {...knob("arb.f")} min={1} max={6} show={(v) => `D${v} / 6`} /><Range of="choose/Kbr" name="后防倾杆" {...knob("arb.r")} min={1} max={7} show={(v) => `D${v} / 7`} />
      </div></>
  );
}

/** copied：同一个改动，两辆车；然后是帮前轴的那三样，和换掉假设以后还剩多少 */
export function Copied() {
  const loose: Set = { "diff.accel": 5 }, ref = saved(carOf(), carOf(loose), AWAY), light = saved(carOf({}, "light"), carOf(loose, "light"), AWAY), px = usePx(), low = Math.max(24, 18 * px), cars = [{ name: "参考车", s: ref, was: quote("B7"), now: quote("diffFast"), x: 0 }, { name: "小跑车", s: light, was: quote("lightB7"), now: quote("looseB7"), x: 376 }];
  const shifts = Object.values(SHIFTS), n = useSoon(shifts.length, (i) => lostIf(shifts[i]!, GOOD, "light", AWAY)), won = useMemo(() => shifts.slice(0, n).map((s) => -lostIf(s, GOOD, "light", AWAY)), [n]), S = (ms: number) => 40 + ms * 1.95, most = Math.max(...[...ref.cells, ...light.cells].map(Math.abs));
  const three: { name: string; set: Set }[] = [{ name: "制动 70→66%", set: { "brake.front": 66 } }, { name: "前杆 D3→D2", set: { "arb.f": 2 } }, { name: "后杆 D4→D6", set: { "arb.r": 6 } }];
  return (
    <Art h={600} label={`加速灵敏度 36 减到 5，九格各省几毫秒。参考车一共 ${signed(ref.all)}，小跑车一共 ${signed(light.all)}。帮前轴的三样合起来，换掉十九种假设，每次都快`}>
      <Show on={only(0)}>{cars.map((c) => <g key={c.name}>
        <text x={c.x} y={34}>{c.name}</text><text x={c.x + 344} y={34} textAnchor="end">一圈{c.s.all > 0 ? "快" : "慢"} {Math.abs(c.s.all).toFixed(0)} 毫秒</text>
        <Mini x={c.x + 60} y={132} long={118} warn={first(value(c.now.slice(0, -1)))} turn={lean(value(c.now.slice(0, -1)))} /><text className="dim" x={c.x + 128} y={112}>高速弯弯中</text><text x={c.x + 128} y={112 + low * 1.15}>{c.was} → {c.now}</text>
        <Nine x={c.x} y={268} w={344} h={92} side={84} bend={false}>{(i, x, y, w) => { const ms = c.s.cells[i]!, k = (w / 2 - 6) / most; return <g><path className="mark" d={line([x, y + 2], [x, y + 26])} /><rect className={i === FAST_MID ? "more" : "quietbar"} x={ms < 0 ? x + ms * k : x} y={y + 7} width={Math.max(1.5, Math.abs(ms) * k)} height={14} /><text className={i === FAST_MID ? "" : "dim"} x={x} y={y - 8} textAnchor="middle">{signed(ms)}</text></g>; }}</Nine>
      </g>)}<text className="dim" x={0} y={584}>九格各省几毫秒：右边快了，左边慢了</text></Show>
      <Show on={only(1)}>{three.map((t, i) => <Pushes key={t.name} x={i * 246} y={92} w={226} h={54} k={9} set={t.set} who="light" title={t.name} />)}
        <text className="dim" x={0} y={92 + 162 + low}>← 往甩尾　　往推头 →</text>
        <text x={0} y={378}>换掉一种假设，这一套还快几毫秒</text><path className="thin" d={line([S(0), 470], [S(340), 470])} />{[0, 100, 200, 300].map((t) => <g key={t}><path className="thin" d={line([S(t), 464], [S(t), 476])} /><text className="dim" x={S(t)} y={478 + low} textAnchor="middle">{t === 0 ? "一样快" : `快 ${t}`}</text></g>)}
        {won.map((ms, i) => <circle key={i} className="try" cx={S(ms)} cy={452 - (won.slice(0, i).filter((x) => Math.abs(x - ms) < 4).length) * 13} r={5.5} />)}</Show>
    </Art>
  );
}

/** ask：三句问话，指在同一条赛道上 */
export function Ask() {
  const P = HOME.P, two = HOME.parts[4]!, c = P(two.from + two.long / 2), px = usePx(), low = Math.max(28, 20 * px);
  return (
    <Art h={600} label="三句问话：时间在哪里，在高速 2；那里哪根轴先用满，后轴；哪个滑块只帮那根轴">
      <Road at={HOME} /><Band at={HOME} from={two.from} to={two.from + two.long} width={12} />
      <text x={c[0] + 34} y={c[1] + 46}>① 时间在这里</text>
      <Mini x={190} y={376} long={130} warn="r" turn={lean(-7)} /><text x={276} y={372}>② 后轴先用满</text>
      <Vec className="b" from={[276, 396]} to={[364, 396]} /><text x={276} y={394 + low}>③ 找往这边推的滑块</text>
    </Art>
  );
}
