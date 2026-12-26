import type { ReactNode } from "react";
import { A, Art, Letter, line, Show, Span, Vec, type P2 } from "../../kit/draw.tsx";
import { kit } from "../../kit/kit.tsx";
import { path, since, until } from "../../kit/scrub.ts";
import { WHEELBASE } from "../../model/reference.ts";
import { BEST, running, shareAtHeight, STEP, STOCK, type Ride } from "./model.ts";

/*
 * 底板离地多高：从侧面看，车头朝左。上面是真实比例的车，下面只把高低放大，左右对齐。
 * 三种高度都从同一条地面线量起，量在车轴正上方。
 */
export const { Mark, of, quote } = kit("height");
type Num = (t: number) => number;
export const one = (t: number) => until(t, 0), two = (t: number) => since(t, 1);

/** 车身的侧面，单位 m，从前轴量。底边就是底板，另外算 */
const SHELL: P2[] = [[3.42, 0.6], [3.4, 0.94], [2.6, 0.98], [1.75, 1.21], [1.05, 1.18], [0.45, 0.86], [-0.45, 0.72], [-0.86, 0.5]];
/** 一套位置：前后轴在横着的哪里，地面在哪里，一毫米几格 */
export interface Place { F: number; R: number; ground: number; k: number }
export const PLACE: Place = { F: 200, R: 530, ground: 520, k: 3 };
export const up = ({ ground, k }: Place, mm: number) => ground - mm * k;
/** 底板的一条线，两头各多画 by 格 */
export const floorLine = (p: Place, h: Ride, by = 26) => { const at = (x: number): P2 => [x, up(p, h.f + ((h.r - h.f) * (x - p.F)) / (p.R - p.F))]; return line(at(p.F - by), at(p.R + by)); };

/** 真实比例的小车，两根虚线从车轴连到下面放大的那一块 */
export function SmallCar({ p, road, h = STOCK, down }: { p: Place; road: number; h?: Ride; /** 虚线往下画到哪里 */ down: number }) {
  const K = (p.R - p.F) / WHEELBASE, X = (m: number) => p.F + m * K, Y = (m: number) => road - m * K, low = (m: number): P2 => [X(m), Y((h.f + ((h.r - h.f) * m) / WHEELBASE) / 1000)];
  return (
    <>
      <path className="body solid" d={`${line(low(-0.86), low(3.42), ...SHELL.map(([x, y]): P2 => [X(x), Y(y)]))}Z`} />
      {[p.F, p.R].map((x) => <circle key={x} className="face" cx={x} cy={road - 0.335 * K} r={0.335 * K} />)}
      <path className="thin" d={line([p.F - 0.95 * K, road], [p.R + 0.95 * K, road])} />
      {[p.F, p.R].map((x) => <path key={x} className="faint" d={line([x, road + 6], [x, down])} />)}
    </>
  );
}
const Ground = ({ p = PLACE, say = true }: { p?: Place; say?: boolean }) => <><path className="base" d={line([24, p.ground], [700, p.ground])} />{say && <text x={(p.F + p.R) / 2} y={p.ground + 32} textAnchor="middle" className="dim">地面是 0，往上为正</text>}</>;
const Dot = ({ x, y }: { x: number; y: number }) => <circle className="here" cx={x} cy={y} r={5} />;

/** heights：滑块上的、跑起来的、最好的，三种高度 */
export function Heights() {
  const p = PLACE, { H } = running(STOCK, 200), y = (mm: number) => up(p, mm);
  return (
    <Art label={`从侧面看。前轴处，停着时底板离地 ${STOCK.f} 毫米，时速两百公里剩 ${H.f.toFixed(0)}，最好的是 ${BEST.f}；后轴处是 ${STOCK.r}、${H.r.toFixed(0)}、${BEST.r}`}>
      <SmallCar p={p} road={160} down={y(STOCK.f)} /><Ground />
      <path className="line soft" d={floorLine(p, STOCK)} /><path className="line" d={floorLine(p, H)} />
      <text x={(p.F + p.R) / 2} y={y((STOCK.f + STOCK.r) / 2) - 14} textAnchor="middle" className="dim">停着</text><text x={(p.F + p.R) / 2} y={y((H.f + H.r) / 2) - 12} textAnchor="middle">200 km/h</text>
      {([[p.F, STOCK.f, H.f, BEST.f, 1], [p.R, STOCK.r, H.r, BEST.r, -1]] as const).map(([x, park, now, best, s]) => <g key={x}>
        <path className="span dash" d={line([x - s * 116, y(park)], [x, y(park)]) + line([x - s * 58, y(now)], [x, y(now)])} /><Dot x={x} y={y(park)} /><Dot x={x} y={y(now)} /></g>)}
      <Mark s="Hfo" anchor="end" at={[78, y(26)]}><Span from={[84, p.ground]} to={[84, y(STOCK.f)]} /></Mark>
      <Mark s="Hf" anchor="end" at={[136, y(12)]}><Span from={[142, p.ground]} to={[142, y(H.f)]} /></Mark>
      <Mark s="Hro" at={[654, y(26)]}><Span from={[646, p.ground]} to={[646, y(STOCK.r)]} /></Mark>
      <Mark s="Hr" at={[594, y(12)]}><Span from={[588, p.ground]} to={[588, y(H.r)]} /></Mark>
      <path className="best" d={line([p.F, y(BEST.f)], [p.F + 34, y(BEST.f)])} /><text x={p.F + 14} y={y(BEST.f) + 34}>最好 {quote("bestF")}</text>
      <path className="best" d={line([p.R - 34, y(BEST.r)], [p.R, y(BEST.r)])} /><text x={p.R - 14} y={y(BEST.r) + 62} textAnchor="end">最好 {quote("bestR")}</text>
    </Art>
  );
}

const coil = (x: number, y0: number, y1: number, r: number, n = 9) => line([x, y0], ...Array.from({ length: n }, (_, i): P2 => [x + (i % 2 ? r : -r), y0 + ((y1 - y0) * (i + 1)) / (n + 1)]), [x, y1]);
/** sink：从前面看前轴。空气压下来，左右各扛一半，弹簧和轮胎各短一截 */
export function Sink() {
  const ground = 500, was = 250, by = 58, soft = 0.33, tyre = 420, now = was + by, hub = tyre + by * soft;
  return (
    <Art label="从前面看前轴。空气往下压 Z_f，左右各扛一半；每一侧的弹簧和轮胎串在一起，各短一截，底板从 H_f0 降到 H_f">
      <Ground p={{ ...PLACE, ground }} say={false} /><text x={360} y={ground + 32} textAnchor="middle" className="dim">地面是 0</text>
      <path className="body solid" d={`${line([90, now], [90, now - 66], [180, now - 82], [250, now - 142], [470, now - 142], [540, now - 82], [630, now - 66], [630, now])}Z`} />
      <path className="line a" d={line([70, was], [650, was])} /><path className="line b" d={line([90, now], [630, now])} />
      {[150, 570].map((x) => <g key={x}><path className="coil" d={coil(x, now, hub - 22, 22)} /><path className="frame" d={line([x - 34, hub - 22], [x + 34, hub - 22])} /><path className="coil" d={coil(x, hub - 22, ground, 32, 5)} /></g>)}
      <Mark s="Zf" at={[378, 70]} say="整根前轴的"><Vec from={[360, 40]} to={[360, now - 150]} /></Mark>
      {[150, 570].map((x, i) => <Mark key={x} s="Zf" anchor={i ? "start" : "end"} at={[i ? x + 16 : x - 16, now - 104]} after="/2"><Vec from={[x, now - 136]} to={[x, now - 84]} /></Mark>)}
      <Mark s="kwf" at={[186, (now + hub) / 2 - 6]}>{null}</Mark><Mark s="kt" at={[196, (hub + ground) / 2 + 2]}>{null}</Mark>
      <Mark s="Hfo" at={[404, ground - 34]}><Span from={[392, ground]} to={[392, was]} /></Mark><Mark s="Hf" anchor="end" at={[328, ground - 34]}><Span from={[340, ground]} to={[340, now]} /></Mark>
      <text x={360} y={580} textAnchor="middle" className="dim">蓝：停着　红：跑起来。沉的画大了</text>
    </Art>
  );
}

/* ---------- 一条坐标轴 ---------- */
export function Axes({ x: [x0, x1], y: [y0, y1], xs, ys, name, side }: { x: P2; y: P2; xs: [number, string][]; ys: [number, string][]; name: string; side: string }) {
  return (
    <g className="axis">
      {ys.map(([y, t]) => <g key={y}><path d={line([x0, y], [x1, y])} /><text x={x0 - 10} y={y + 5} textAnchor="end">{t}</text></g>)}
      {xs.map(([x, t]) => <g key={x}><path className="base" d={line([x, y0], [x, y0 + 6])} /><text x={x} y={y0 + 28} textAnchor="middle">{t}</text></g>)}
      <path className="base" d={line([x0, y0], [x1, y0])} />
      <text x={x0 - 40} y={y1 - 22}>{side}</text><text x={x1} y={y0 + 60} textAnchor="end">{name}</text>
    </g>
  );
}
export const curve = (f: (x: number) => P2, from: number, to: number, n = 40) => line(...Array.from({ length: n + 1 }, (_, i) => f(from + ((to - from) * i) / n)));

/** run：车越快，底板前后两头各剩多高 */
export function Run() {
  const X = (v: number) => 80 + v * 2.2, Y = (mm: number) => 500 - mm * 4.2, says = [[0, quote("f0"), quote("r0"), quote("rake0")], [100, quote("f100"), quote("r100"), quote("rake100")], [200, quote("f200"), quote("r200"), quote("rake200")], [250, quote("f250"), quote("r250"), quote("rake250")]] as const;
  return (
    <Art label={`车越快底板越低。${says.map(([v, f, r, k]) => `时速 ${v}：前 ${f}，后 ${r}，车尾高出 ${k}`).join("；")}`}>
      <Axes x={[80, 690]} y={[500, Y(100)]} xs={[0, 100, 200, 250].map((v) => [X(v), String(v)])} ys={[0, 20, 40, 60, 80, 100].map((v) => [Y(v), String(v)])} name="车速（km/h）" side="底板离地（mm）" />
      {([["bestF", BEST.f, "前面最好"], ["bestR", BEST.r, "后面最好"]] as const).map(([id, mm, name], i) => <g key={id}><path className="mark" d={line([80, Y(mm)], [690, Y(mm)])} /><text x={i ? 690 : X(12)} y={Y(mm) + (i ? -10 : 32)} textAnchor={i ? "end" : "start"} className="dim">{name} {quote(id).replace(" mm", "")}</text></g>)}
      <path className="line soft" d={curve((v) => [X(v), Y(running(STOCK, v).H.r)], 0, 250)} /><path className="line" d={curve((v) => [X(v), Y(running(STOCK, v).H.f)], 0, 250)} />
      {says.map(([v, f, r, rake]) => { const { H } = running(STOCK, v), x = X(v), end = v === 250; return <g key={v}><Span from={[x, Y(H.f) - 6]} to={[x, Y(H.r) + 6]} /><Dot x={x} y={Y(H.f)} /><Dot x={x} y={Y(H.r)} />
        <text x={end ? x + 8 : x + 12} y={Y((H.f + H.r) / 2) + (v === 200 ? 2 : 6)} className="dim">{rake.replace(" mm", "")}</text><text x={x + (v ? 0 : 10)} y={Y(H.r) - 14} textAnchor={v ? "middle" : "start"}>{r.replace(" mm", "")}</text><text x={x + (v ? 0 : 10)} y={Y(H.f) + 32} textAnchor={v ? "middle" : "start"}>{f.replace(" mm", "")}</text></g>; })}
      <text x={X(52)} y={Y(running(STOCK, 52).H.r) - 16} textAnchor="middle" className="dim">后面</text><text x={X(52)} y={Y(running(STOCK, 52).H.f) + 32} textAnchor="middle" className="dim">前面</text>
    </Art>
  );
}

/** 下压力前后怎么分，一整条是全部。was 是原来的分界 */
function Split({ y, share, was, name, letter, children }: { y: number; share: number | Num; was: number; name: string; letter?: boolean; children?: ReactNode }) {
  const L = 40, W = 640, now = (t: number) => L + W * (typeof share === "function" ? share(t) : share);
  return (
    <g><text x={L} y={y - 12} className="dim">{name}</text>
      <A as="rect" className="front" x={L} y={y} width={(t: number) => (now(t) - L).toFixed(1)} height={42} /><A as="rect" className="rear" x={(t: number) => now(t).toFixed(1)} y={y} width={(t: number) => (L + W - now(t)).toFixed(1)} height={42} />
      <text className="in" x={L + 12} y={y + 28}>前轴{letter && <> <Letter s={of("et")} /></>}</text><text className="in" x={L + W - 12} y={y + 28} textAnchor="end">后轴</text>
      <path className="line a" d={line([L + W * was, y - 8], [L + W * was, y + 50])} />{children}</g>
  );
}
/** share：前面低 10 mm、后面低 10 mm，下压力各往哪边搬多少 */
export function Share() {
  const p: Place = { F: 200, R: 530, ground: 250, k: 2.2 }, { H } = running(STOCK, 200), nose = { f: H.f - 10, r: H.r }, tail = { f: H.f, r: H.r - 10 }, was = shareAtHeight(H), X = (s: number) => 40 + 640 * s;
  return (
    <Art label="车头低 10 毫米，前轴分到的下压力多 4 个百分点；车尾低 10 毫米，前轴只少大约三分之一那么多">
      <Ground p={p} say={false} /><path className="line soft" d={floorLine(p, H)} /><path className="line b" d={floorLine(p, nose)} /><path className="line b" d={floorLine(p, tail)} />
      <Mark s="Hf" anchor="end" at={[132, up(p, 14)]}><Span from={[144, p.ground]} to={[144, up(p, H.f)]} /></Mark><Mark s="Hr" at={[598, up(p, 14)]}><Span from={[586, p.ground]} to={[586, up(p, H.r)]} /></Mark>
      <path className="span dash" d={line([144, up(p, H.f)], [p.F, up(p, H.f)]) + line([p.R, up(p, H.r)], [586, up(p, H.r)])} />
      <Vec className="b" from={[p.F, up(p, H.f)]} to={[p.F, up(p, H.f - 10)]} /><Vec className="b" from={[p.R, up(p, H.r)]} to={[p.R, up(p, H.r - 10)]} />
      <text x={p.F - 10} y={up(p, H.f) - 22}>前面低 10 mm</text><text x={p.R + 40} y={up(p, H.r) - 22} textAnchor="end">后面低 10 mm</text><text x={365} y={p.ground + 30} textAnchor="middle" className="dim">地面是 0</text>
      <Split y={330} share={was} was={was} name="原来，一整条是全部下压力" letter /><Split y={430} share={shareAtHeight(nose)} was={was} name={`前面低 10 mm：前轴多 ${quote("ten")} 个百分点`} /><Split y={530} share={shareAtHeight(tail)} was={was} name="后面低 10 mm：前轴只少三分之一那么多" />
      <g className="def" data-s={of("et")}><Span from={[X(0), 384]} to={[X(was), 384]} /></g>
      <path className="line b" d={line([X(shareAtHeight(nose)), 422], [X(shareAtHeight(nose)), 480]) + line([X(shareAtHeight(tail)), 522], [X(shareAtHeight(tail)), 580])} />
    </Art>
  );
}

/** rake：前后一起降，倾角没变，下压力还是往前跑；后面多降两倍才拉得回来 */
export function Rake() {
  const p: Place = { F: 180, R: 540, ground: 350, k: 2.7 }, was = shareAtHeight(STOCK), f = -10, rear = (t: number) => path(t, [-STEP, 3 * f]), front = (t: number) => path(t, [-STEP, f]), now = (t: number): Ride => ({ f: STOCK.f + front(t), r: STOCK.r + rear(t) });
  return (
    <Art label="前后都降 15 毫米，底板和原来平行，倾角没变，可是前轴分到的下压力多了；前面降 10、后面降 30，前轴分到的和原来一样">
      <Ground p={p} say={false} /><text x={360} y={p.ground + 32} textAnchor="middle" className="dim">地面是 0。高低画得比前后大</text>
      <A className="line b" d={(t: number) => floorLine(p, now(t), 60)} /><path className="line a" d={floorLine(p, STOCK, 60)} />
      <Vec className="b" from={[p.F, up(p, STOCK.f)]} to={(t) => [p.F, up(p, now(t).f)]} /><Vec className="b" from={[p.R, up(p, STOCK.r)]} to={(t) => [p.R, up(p, now(t).r)]} />
      <Show on={one}><path className="span dash" d={line([p.F, up(p, STOCK.f)], [650, up(p, STOCK.f)])} /><Span from={[640, up(p, STOCK.f)]} to={[640, up(p, STOCK.r + 80 / 12)]} /><text x={690} y={up(p, 101)} textAnchor="end">高出 {quote("rake0")}</text>
        <text x={p.F + 14} y={up(p, 40)}>低 15</text><text x={p.R - 14} y={up(p, 75) + 34} textAnchor="end">低 15</text></Show>
      <Show on={two}><text x={p.F + 14} y={up(p, 40)}>低 10</text><text x={p.R - 14} y={up(p, 60) + 34} textAnchor="end">低 30</text></Show>
      <Split y={440} share={(t) => shareAtHeight(now(t))} was={was} name="下压力，前后怎么分" letter><A className="line b" d={(t: number) => { const x = 40 + 640 * shareAtHeight(now(t)); return line([x, 432], [x, 490]); }} /></Split>
      <Show on={one}><text x={40} y={534}>前轴多 {quote("dEta")} 个百分点</text></Show><Show on={two}><text x={40} y={534}>前轴分到的几乎没变</text></Show>
      <text x={680} y={534} textAnchor="end" className="dim">蓝：原始　红：降低以后</text>
    </Art>
  );
}

/** 停着、时速两百、最好：原始设定为什么是这两个数。给 low 的最后一屏用 */
export function Why({ on }: { on: Num }) {
  const p: Place = { ...PLACE, ground: 470, k: 3.6 }, { H } = running(STOCK, 200), y = (mm: number) => up(p, mm);
  return (
    <Show on={on}><Ground p={p} />
      <path className="line soft" d={floorLine(p, STOCK, 60)} /><path className="line" d={floorLine(p, H, 60)} /><text x={365} y={y(75) - 16} textAnchor="middle" className="dim">停着</text><text x={365} y={y(56) - 14} textAnchor="middle">200 km/h</text>
      {([[p.F, STOCK.f, BEST.f, H.f, "f0", "f200", "bestF"], [p.R, STOCK.r, BEST.r, H.r, "r0", "r200", "bestR"]] as const).map(([x, park, best, now, a, b, c], i) => { const s = i ? 1 : -1, end = i ? "start" : "end" as const; return <g key={x}><Vec className="soft" from={[x, y(park)]} to={[x, y(now)]} /><path className="best" d={line([x - 18, y(best)], [x + 18, y(best)])} />
        <text x={x + s * 72} y={y(park) + 2} textAnchor={end} className="dim">{quote(a)}</text><text x={x + s * 72} y={y(now) + (i ? -4 : 0)} textAnchor={end}>{quote(b)}</text><text x={x} y={y(best) + (i ? 62 : 34)} textAnchor="middle">最好 {quote(c)}</text></g>; })}
    </Show>
  );
}
