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

/** 直着刹车，每个车速最多减多快 m/s²：对半找，直到有一根轴用满 */
const SPEEDS = [12, 25, 40, 55, 70, 85];
function brakes(car: CarModel) {
  const tyres = tyresOf(car);
  const most = SPEEDS.map((v) => { let lo = 3, hi = 40; for (let i = 0; i < 16; i++) { const d = (lo + hi) / 2, now = tyres({ curvature: 0, curvatureRate: 0, v2: v * v, ax: -d }); if (Math.max(now.use("f"), now.use("r")) < 1) lo = d; else hi = d; } return lo; });
  return (v: number) => { let i = 0; while (i < SPEEDS.length - 2 && v > SPEEDS[i + 1]!) i++; return most[i]! + ((most[i + 1]! - most[i]!) * (v - SPEEDS[i]!)) / (SPEEDS[i + 1]! - SPEEDS[i]!); };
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
/** 过弯的这一刻，最多能加多快 m/s²。两根轴（侧滑、内侧轮空转都算）和发动机，谁先用满就停在谁那里 */
export function hook(car: CarModel, at: { curvature: number; curvatureRate: number; v2: number }): number {
  const tyres = tyresOf(car), most = car.drive.push(Math.sqrt(at.v2)), ok = (ax: number) => { const now = tyres({ ...at, ax }); return now.use("r") < 1 && now.use("f") < 1 && now.push <= most; };
  if (!ok(0)) return 0;
  let lo = 0, hi = 16;
  for (let i = 0; i < 11; i++) { const a = (lo + hi) / 2; if (ok(a)) lo = a; else hi = a; }
  return lo;
}
/** 弯里的极限车速只由弯和车决定，和赛道无关：drive 开到十成，从入弯到出弯每个点的车速。drive 每一步都问过四个轮子接不接得住 */
function ceiling(car: CarModel, shape: Corner, foot: Foot) {
  const run = drive(car, shape, 1), { marks, curvature, curvatureRate, step } = buildPath(shape), n = Math.round((marks.end - marks.turnIn) / DS), ds = (marks.end - marks.turnIn) / n;
  const all = Array.from({ length: n + 1 }, (_, i) => { const s = marks.turnIn + i * ds; return { v: run.find("s", s).speed, bend: curvature[Math.round(s / step)]! * shape.radius, ds, a: undefined as number | undefined }; });
  // 每两米问一次能接多少。加速的那两米，受力按中点算
  const PACE = 2, from = Math.ceil((marks.exit - marks.turnIn) / ds);
  if (foot === "limit") for (let i = from; i < n; i += PACE) {
    const m = Math.min(PACE, n - i), k = (marks.turnIn + (i + m / 2) * ds) / step, w = all[i]!.v ** 2, on = { curvature: along(curvature, k), curvatureRate: along(curvatureRate, k) };
    const a0 = hook(car, { ...on, v2: w }), a = hook(car, { ...on, v2: w + a0 * m * ds });
    for (let j = 0; j < m; j++) { all[i + j]!.a = a; all[i + j + 1]!.v = Math.sqrt(w + 2 * a * (j + 1) * ds); }
  }
  return all;
}
/** 一圈：从每个弯的极限车速出发，往前按能加多快算，往后按能刹多快算，每个点取最慢的 */
export function lap(car: CarModel, track: readonly Piece[] = TRACK, foot: Foot = "share"): Lap {
  const up = pull(car), down = brakes(car), ceil = Object.fromEntries(CORNERS.map((c) => [c.id, ceiling(car, c, foot)]));
  // 一个点：最快能有多快，方向打了几成，到下一个点多远，是不是直道
  const at: { v: number; bend: number; ds: number; a: number | undefined; line: boolean; cell: number }[] = [], spans: [number, number, number][] = [];
  track.forEach(({ corner, after }) => {
    const c = ceil[corner]!, n = Math.max(1, Math.round(after / DS)), from = at.length, row = 3 * rowOf(corner), { ease } = cornerOf(corner);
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
/** 单独一条直道：进来 from，末端必须减到 to（m/s），踩到底再刹车。花几秒，最快到多少 */
export function sprint(car: CarModel, from: number, to: number, length: number) {
  const up = pull(car), down = brakes(car), n = Math.round(length / DS), ds = length / n, go = [from ** 2], stop = [to ** 2];
  for (let i = 0; i < n; i++) { go.push(go[i]! + 2 * ds * up(Math.sqrt(go[i]!))); stop.push(stop[i]! + 2 * ds * down(Math.sqrt(stop[i]!))); }
  const v = go.map((w, i) => Math.sqrt(Math.min(w, stop[n - i]!)));
  return { time: v.slice(1).reduce((t, x, i) => t + (2 * ds) / (x + v[i]!), 0), peak: Math.max(...v), start: up(from) };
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
