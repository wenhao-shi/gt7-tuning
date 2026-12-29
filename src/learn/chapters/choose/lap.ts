import { buildPath, drive, straight, tyresOf, type CarModel } from "../../../engine/index.ts";
import { CORNERS, type Corner, type CornerId } from "../../../library/index.ts";

/** 一段：先过一个弯，再走一条直道。turn 是往左（1）还是往右（−1） */
export interface Piece { corner: CornerId; turn: 1 | -1; after: number }
/** 这一页的赛道：三种弯各两个，六条长短不一的直道。假设的，长度凑成首尾相接 */
export const TRACK: readonly Piece[] = [
  { corner: "slow", turn: 1, after: 150 }, { corner: "medium", turn: 1, after: 180 }, { corner: "slow", turn: -1, after: 150 },
  { corner: "fast", turn: 1, after: 265 }, { corner: "fast", turn: 1, after: 361 }, { corner: "medium", turn: 1, after: 800 },
];
/** 最后那个实验的赛道：只有四个弯，快弯接着快弯 */
export const AWAY: readonly Piece[] = [
  { corner: "fast", turn: 1, after: 200 }, { corner: "fast", turn: 1, after: 345 }, { corner: "slow", turn: 1, after: 449 }, { corner: "medium", turn: 1, after: 300 },
];
const rowOf = (id: CornerId) => CORNERS.findIndex((c) => c.id === id);
export const cornerOf = (id: CornerId): Corner => CORNERS.find((c) => c.id === id)!;

/** 直着刹车，每个车速最多减多快 m/s²：对半找，直到有一根轴用满。中间的车速按平方取，因为下压力和阻力都跟着车速的平方走 */
const SPEEDS = [12, 25, 40, 55, 70, 85];
function brakes(car: CarModel) {
  const tyres = tyresOf(car);
  const most = SPEEDS.map((v) => { let lo = 3, hi = 40; for (let i = 0; i < 16; i++) { const d = (lo + hi) / 2, now = tyres({ curvature: 0, curvatureRate: 0, v2: v * v, ax: -d }); if (Math.max(now.use("f"), now.use("r")) < 1) lo = d; else hi = d; } return lo; });
  return (v: number) => { let i = 0; while (i < SPEEDS.length - 2 && v > SPEEDS[i + 1]!) i++; return most[i]! + ((most[i + 1]! - most[i]!) * (v ** 2 - SPEEDS[i]! ** 2)) / (SPEEDS[i + 1]! ** 2 - SPEEDS[i]! ** 2); };
}
/** 直着开、油门踩到底，每个车速能加多快 m/s² */
function pull(car: CarModel) {
  const { frames } = straight(car), v0 = frames[0]!.speed, dv = frames[1]!.speed - v0, last = frames.length - 1;
  return (v: number) => { const x = (v - v0) / dv, i = Math.min(Math.max(Math.floor(x), 0), last - 1); return x >= last ? 0 : frames[i]!.ax + (frames[i + 1]!.ax - frames[i]!.ax) * (x - i); };
}

const along = (a: Float64Array, k: number) => { const i = Math.floor(k); return a[i]! + (a[i + 1]! - a[i]!) * (k - i); };
/** 每隔多少米算一个点 */
export const DS = 1;
export interface Lap {
  /** 一圈几秒；每一段弯里、直道各几秒 */
  time: number; parts: { corner: number; straight: number }[];
  /** 每个点的车速 m/s；每一小步花几秒 */
  v: Float64Array; dt: Float64Array;
  /** 每一小步算在九格里的哪一格：弯的次序 × 3 + 阶段。直道上加速算前一个弯的出弯，刹车算后一个弯的入弯 */
  cell: Uint8Array;
}
/**
 * 出弯怎么给油。share：实验室的车手，方向回掉几成就给几成油，轮胎接不住就少给。
 * limit：轮胎、差速器和发动机此刻能接多少，就给多少
 */
export type Foot = "share" | "limit";
/** 过弯的这一刻，最多能加多快 m/s²。两根轴（侧滑、内侧轮空转都算）和发动机，谁先用满就停在谁那里。这样加速走 ds 米，车速会变，受力按走到一半时算 */
export function hook(car: CarModel, at: { curvature: number; curvatureRate: number; v2: number }, ds = 0, tyres = tyresOf(car)): number {
  const most = car.drive.push(Math.sqrt(at.v2)), ok = (ax: number) => { const now = tyres({ ...at, v2: at.v2 + ax * ds, ax }); return now.use("r") < 1 && now.use("f") < 1 && now.push <= most; };
  if (!ok(0)) return 0;
  let lo = 0, hi = 16;
  for (let i = 0; i < 11; i++) { const a = (lo + hi) / 2; if (ok(a)) lo = a; else hi = a; }
  return lo;
}
/** 没有哪套轮胎刹得这么狠，m/s²；油门只推后轮，最多算一半 */
const WILD = 40;
/** 弯里一小步一小步地走，每一步的正中，用得最多的那根轴用掉几成。a、b 是这一步两头车速的平方 */
export function strain(car: CarModel, shape: Corner, ds: number, tyres = tyresOf(car)) {
  const { marks, curvature, curvatureRate, step } = buildPath(shape);
  const road = (i: number) => { const k = (marks.turnIn + (i + 0.5) * ds) / step; return { curvature: along(curvature, k), curvatureRate: along(curvatureRate, k) }; };
  // 弯心里好多步一模一样，和上一次问的相同就不再算
  let last = { curvature: NaN, curvatureRate: NaN, a: NaN, b: NaN, used: 0 };
  const use = (i: number, a: number, b: number) => {
    const on = road(i); if (on.curvature === last.curvature && on.curvatureRate === last.curvatureRate && a === last.a && b === last.b) return last.used;
    // 直着刹车最多也到不了 WILD（见 brakes）。两头的车速还没有压好时会问到这么荒唐的，不用解四个轮子就知道越过了
    const ax = (b - a) / (2 * ds); if (ax < -WILD || ax > WILD / 2) return 1 + Math.abs(ax) / WILD;
    const now = tyres({ ...on, v2: (a + b) / 2, ax }); last = { ...on, a, b, used: Math.max(now.use("f"), now.use("r")) };
    return last.used;
  };
  return { road, use };
}
/** 用量超过这么多才算越过极限 */
const OVER = 1 + 1e-4;
/** 往下找车速时分成多少格，2 的幂 */
const GRID = 2 ** 14;
/** 怎么走这一圈。不写就照平常 */
export interface How {
  /** 每隔多少米算一个点 */
  ds?: number;
  /** 弯里从 drive 的车速的几倍开始往下压。大于 1，结果就只由这里的每一步决定，和 drive 切得多粗无关 */
  from?: number;
  /** 只有第 at 个弯，过弯的车速换成 car 的；别的弯、刹车和直道加速都不变 */
  only?: { at: number; car: CarModel };
}
/**
 * 弯里的极限车速只由弯和车决定，和赛道无关：从入弯到出弯每个点的车速。
 * 先取 drive 开到十成的车速。它一步有好几米，只保证每一步的正中不越过极限；这里一步一米再问一遍，越过了就慢一点：
 * 先保证匀速走得过去，再从后往前保证刹得下来，最后从前往后保证加速时撑得住
 */
function ceiling(car: CarModel, shape: Corner, foot: Foot, { ds: want = DS, from: high = 1 }: How) {
  const run = drive(car, shape, 1), { marks, curvature, step } = buildPath(shape), n = Math.round((marks.end - marks.turnIn) / want), ds = (marks.end - marks.turnIn) / n, tyres = tyresOf(car), { road, use } = strain(car, shape, ds, tyres);
  const w = Array.from({ length: n + 1 }, (_, i) => (high * run.find("s", marks.turnIn + i * ds).speed) ** 2), a = Array<number | undefined>(n + 1).fill(undefined);
  /** 从 top 往下，找到不越过极限的最快的一个。low 到 top 分成 GRID 格，停在格子上，所以算得快慢都是同一个答案 */
  const under = (f: (x: number) => number, low: number, top: number) => {
    let over = f(top) - 1; if (over <= OVER - 1) return top;
    const at = (k: number) => low + ((top - low) * k) / GRID;
    // 先对半退到不越过的地方：轻轻带一点刹车，前轴反而更有余地，所以从 low 往上找会停早了
    let lo = 0, hi = GRID, room = 1, side = 0;
    while (room > 0 && hi > 1) { const k = hi / 2, left = f(at(k)) - 1; if (left > 0) { hi = k; over = left; } else { lo = k; room = left; } }
    // 再往下，用量差不多是直线，按两头的用量猜在哪一格，几次就到；同一头连着不动，就把另一头的分量减半，免得卡住
    while (hi - lo > 1) {
      const k = Math.min(Math.max(Math.round(hi - (over * (hi - lo)) / (over - room)), lo + 1), hi - 1), left = f(at(k)) - 1;
      if (left > 0) { hi = k; over = left; if (side > 0) room /= 2; side = 1; } else { lo = k; room = left; if (side < 0) over /= 2; side = -1; }
    }
    return at(lo);
  };
  const known = w.slice(1).map((next, i) => ({ a: w[i]!, b: next, over: use(i, w[i]!, next) > OVER })), over = (i: number) => { const k = known[i]!; if (k.a !== w[i] || k.b !== w[i + 1]) known[i] = { a: w[i]!, b: w[i + 1]!, over: use(i, w[i]!, w[i + 1]!) > OVER }; return known[i]!.over; };
  for (let i = 0; i < n; i++) if (over(i)) { const x = Math.min(w[i]!, w[i + 1]!), y = under((z) => use(i, z, z), 0.7 * x, x); if (y < x) { w[i] = Math.min(w[i]!, y); w[i + 1] = Math.min(w[i + 1]!, y); } }
  for (let i = n - 1; i >= 0; i--) if (w[i]! > w[i + 1]! && over(i)) w[i] = under((z) => use(i, z, w[i + 1]!), w[i + 1]!, w[i]!);
  const out = foot === "limit" ? Math.ceil((marks.exit - marks.turnIn) / ds) : n;
  for (let i = 0; i < out; i++) if (w[i + 1]! > w[i]! && over(i)) w[i + 1] = under((z) => use(i, w[i]!, z), w[i]!, w[i + 1]!);
  // 尽力给油的车手，出弯的每一步能接多少就给多少
  for (let i = out; i < n; i++) { a[i] = hook(car, { ...road(i), v2: w[i]! }, ds, tyres); w[i + 1] = w[i]! + 2 * ds * a[i]!; }
  return w.map((x, i) => ({ v: Math.sqrt(x), bend: curvature[Math.round((marks.turnIn + i * ds) / step)]! * shape.radius, ds, a: a[i] }));
}
/** 一辆车在一种弯里的极限车速。算过的记住：一圈里同一种弯有两个，换赛道也还是它 */
const ceilings = new WeakMap<CarModel, Map<string, ReturnType<typeof ceiling>>>();
export function ceilingOf(car: CarModel, id: CornerId, foot: Foot = "share", { ds, from }: Pick<How, "ds" | "from"> = {}) {
  let known = ceilings.get(car); if (!known) ceilings.set(car, (known = new Map()));
  const key = [id, foot, ds, from].join(); let c = known.get(key); if (!c) known.set(key, (c = ceiling(car, cornerOf(id), foot, { ds, from })));
  return c;
}
/** 一圈：从每个弯的极限车速出发，往前按能加多快算，往后按能刹多快算，每个点取最慢的 */
export function lap(car: CarModel, track: readonly Piece[] = TRACK, foot: Foot = "share", how: How = {}): Lap {
  const up = pull(car), down = brakes(car), ds = how.ds ?? DS, top = (car: CarModel, id: CornerId) => ceilingOf(car, id, foot, how), ceil = Object.fromEntries(CORNERS.map((c) => [c.id, top(car, c.id)]));
  // 一个点：最快能有多快，方向打了几成，到下一个点多远，是不是直道
  const at: { v: number; bend: number; ds: number; a: number | undefined; line: boolean; cell: number }[] = [], spans: [number, number, number][] = [];
  track.forEach(({ corner, after }, k) => {
    const c = k === how.only?.at ? top(how.only.car, corner) : ceil[corner]!, n = Math.max(1, Math.round(after / ds)), from = at.length, row = 3 * rowOf(corner), { ease } = cornerOf(corner);
    c.slice(0, -1).forEach((p, i) => at.push({ ...p, line: false, cell: row + (i * p.ds < ease ? 0 : (c.length - 1 - i) * p.ds > ease ? 1 : 2) }));
    const mid = at.length;
    for (let i = 0; i < n; i++) at.push({ v: i ? Infinity : c.at(-1)!.v, bend: 0, ds: after / n, a: undefined, line: true, cell: row + 2 });
    spans.push([from, mid, at.length]);
  });
  const N = at.length, w = Float64Array.from(at, (p) => Math.min(p.v, 95) ** 2), next = (i: number) => (i + 1) % N;
  for (let i = 0; i < 2 * N; i++) { const k = i % N, p = at[k]!, a = p.a ?? (1 - p.bend) * up(Math.sqrt(w[k]!)); w[next(k)] = Math.min(w[next(k)]!, w[k]! + 2 * p.ds * Math.max(a, 0)); }
  for (let i = 2 * N - 1; i >= 0; i--) { const k = i % N, p = at[k]!; if (p.line) w[k] = Math.min(w[k]!, w[next(k)]! + 2 * p.ds * down(Math.sqrt(w[next(k)]!))); }
  const v = w.map(Math.sqrt), dt = Float64Array.from(at, (p, i) => (2 * p.ds) / (v[i]! + v[next(i)]!)), sum = (a: number, b: number) => dt.subarray(a, b).reduce((x, y) => x + y, 0);
  const cell = Uint8Array.from(at, (p) => p.cell);
  spans.forEach(([, from, to], k) => { const row = 3 * rowOf(track[(k + 1) % track.length]!.corner); for (let i = from; i < to; i++) if (v[next(i)]! < v[i]!) cell[i] = row; });
  return { time: sum(0, N), parts: spans.map(([a, b, c]) => ({ corner: sum(a, b), straight: sum(b, c) })), v, dt, cell };
}
/** 单独一条直道：进来 from，末端必须减到 to（m/s），踩到底再刹车。花几秒，最快到多少，每走 ds 米车速是多少 */
export function sprint(car: CarModel, from: number, to: number, length: number) {
  const up = pull(car), down = brakes(car), n = Math.round(length / DS), ds = length / n, go = [from ** 2], stop = [to ** 2];
  for (let i = 0; i < n; i++) { go.push(go[i]! + 2 * ds * up(Math.sqrt(go[i]!))); stop.push(stop[i]! + 2 * ds * down(Math.sqrt(stop[i]!))); }
  const v = go.map((w, i) => Math.sqrt(Math.min(w, stop[n - i]!)));
  return { time: v.slice(1).reduce((t, x, i) => t + (2 * ds) / (x + v[i]!), 0), peak: Math.max(...v), start: up(from), v, ds };
}
/** 赛道的形状：每个点的位置 m，和 lap 的点一一对应 */
export function road(track: readonly Piece[] = TRACK) {
  const at: { x: number; y: number }[] = []; let x = 0, y = 0, h = 0;
  for (const { corner, turn, after } of track) {
    const { marks, step, ...p } = buildPath(cornerOf(corner)), i0 = marks.turnIn / step, n = Math.round((marks.end - marks.turnIn) / DS), k = (i: number) => Math.round(i0 + ((marks.end - marks.turnIn) * i) / n / step);
    const ox = p.x[k(0)]!, oy = p.y[k(0)]!, c = Math.cos(h), s = Math.sin(h);
    const put = (i: number) => { const dx = p.x[k(i)]! - ox, dy = (p.y[k(i)]! - oy) * turn; return { x: x + dx * c - dy * s, y: y + dx * s + dy * c }; };
    for (let i = 0; i < n; i++) at.push(put(i));
    ({ x, y } = put(n)); h += (turn * Math.PI) / 2;
    const m = Math.max(1, Math.round(after / DS));
    for (let i = 0; i < m; i++) at.push({ x: x + (Math.cos(h) * after * i) / m, y: y + (Math.sin(h) * after * i) / m });
    x += Math.cos(h) * after; y += Math.sin(h) * after;
  }
  return { at, end: { x, y } };
}
