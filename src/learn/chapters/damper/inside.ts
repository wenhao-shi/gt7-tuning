import { DEFAULT_SETUP } from "../../../library/index.ts";
import { settingOf } from "../../../assembly/index.ts";
import type { P3, View } from "../../three/camera.ts";
import type { Stroke } from "../../three/strokes.ts";
import { STOCK } from "./model.ts";

/*
 * 图“减振器里面”：前减振器在台架上来回。只有数，三维画面、线条图和图下面的读数都从这里取，所以说的是同一刻。
 */
export type Act = "together" | "oil";
export const ACTS: { id: Act; label: string }[] = [
  { id: "together", label: "弹簧套在减振器外面，两者一起被压短、拉长" },
  { id: "oil", label: "活塞穿过油：压缩时油走外圈的孔，回弹时走里圈的孔" },
];
/** 活塞的速度 m/s，正好是阀门刚要打开的时候；离中间最远走到哪里 m。看油的那一步凑得很近，走得短 */
const SPEED = 0.04, HALF: Record<Act, number> = { together: 0.028, oil: 0.009 };
/** 画面上放慢几倍；一个来回几秒；不放的时候停在哪一刻，都是正在压缩 */
export const SLOWER: Record<Act, number> = { together: 1, oil: 5 }, CYCLE: Record<Act, number> = { together: (4 * HALF.together) / SPEED, oil: (4 * HALF.oil) / SPEED }, STILL: Record<Act, number> = { together: 0.42, oil: 0.2 };
export const SETTING = settingOf("damper", DEFAULT_SETUP, "f");
/** 第 t 秒：往哪边走、这一程走了几成、走到哪里（压缩为正）、多大的力 */
export function moment(act: Act, t: number) {
  const half = HALF[act], stroke = CYCLE[act] / 2, n = Math.floor(t / stroke), share = t / stroke - n, down = n % 2 === 0, x = down ? SPEED : -SPEED;
  return { down, x, share, place: (down ? 2 * share - 1 : 1 - 2 * share) * half, force: STOCK.axle.f.damper(x) };
}
/** 两片薄片各开几成：[压缩时让油过的, 回弹时让油过的]。掉头以后很快换过来 */
export function openAt(t: number): [number, number] { const { down, share } = moment("oil", t), k = Math.min(1, share / 0.16), u = k * k * (3 - 2 * k); return down ? [u, 1 - u] : [1 - u, u]; }
/** 压缩或回弹时的力 N */
export const forceOf = (down: boolean) => Math.abs(STOCK.axle.f.damper(down ? SPEED : -SPEED));

/** 台面到下销、下销到塔顶、下销到弹簧下座、塔顶到弹簧上座 m。和整车上的一样 */
export const LOW = 0.07, LONG = 0.545, PERCH = 0.176, SEAT = 0.058;
/** 活塞在静止时的高度 */
export const PISTON = LOW + LONG - 0.4;
const WIDE: View = { from: [0.5, 0.42, 1.75], at: [0, 0.445, 0], half: [0.42, 0.46] }, CLOSE: View = { from: [0.16, 0.5, 1.6], at: [0, PISTON + 0.003, 0], half: [0.034, 0.036] };
export const viewOf = (act: Act) => (act === "oil" ? CLOSE : WIDE);

/**
 * “油过活塞”那一步的剖面 m。活塞两面各有一片薄钢片：上面那片压着外圈孔的出口，下面那片压着里圈孔的出口，
 * 都只能朝外弯开。筒径和杆径照三维零件，孔和薄片画大了，只表示走哪里、哪边开。
 */
export const CUT = {
  bore: 0.0205, wall: 0.0032, rod: 0.0075, half: 0.006,
  outer: { at: 0.0157, r: 0.0019 }, inner: { at: 0.0107, r: 0.0014 },
  /** 薄片从哪里夹住、伸到哪里；弯开时边上抬多高 */
  top: { from: 0.0134, to: 0.0181 }, bottom: { from: 0.0072, to: 0.0127 }, lift: 0.0034,
} as const;
/** 油走的路：r 离中线多远，y 离活塞中间多高，都按压缩或回弹的方向排好。两股在孔前并成一股 */
export function lanes(down: boolean): [number, number][][] {
  const { at } = down ? CUT.outer : CUT.inner, s = down ? 1 : -1, h = CUT.half, out: [number, number][] = down ? [[at + 0.0009, h + 0.0004], [0.0189, h + 0.0018], [0.0193, h + 0.0045], [0.0187, h + 0.011], [0.0165, h + 0.021]] : [[at + 0.0009, h + 0.0004], [0.0137, h + 0.0018], [0.0146, h + 0.0045], [0.0146, h + 0.011], [0.0125, h + 0.021]];
  return (down ? [at - 0.006, at + 0.003] : [at - 0.001, at + 0.007]).map((r) => [[r, -h - 0.02], [r, -h - 0.012], [at, -h - 0.002], [at, 0], ...out].map(([r, y]) => [r!, y! * s]));
}

export function strokes(act: Act): Stroke[] {
  if (act === "oil") return cut();
  const top = LOW + LONG - moment(act, STILL[act]).place, head = PISTON - moment(act, STILL[act]).place, tube = 0.024, up = LOW + PERCH + 0.1;
  const coil: P3[] = Array.from({ length: 81 }, (_, i) => { const a = (i / 80) * 10 * 2 * Math.PI, y = LOW + PERCH + ((top - SEAT - LOW - PERCH) * i) / 80; return [0.043 * Math.cos(a), y, 0.043 * Math.sin(a)]; });
  return [
    { at: [[-0.1, 0.01, 0], [0.1, 0.01, 0]], size: 0.02 }, ...[-1, 1].map((s): Stroke => ({ at: [[s * 0.078, 0.02, 0], [s * 0.078, LOW + LONG + 0.08, 0]], size: 0.01 })), { at: [[-0.09, top + 0.014, 0], [0.09, top + 0.014, 0]], size: 0.022 },
    { at: [[-tube, LOW + 0.04, 0], [tube, LOW + 0.04, 0], [tube, up, 0], [-tube, up, 0], [-tube, LOW + 0.04, 0]], size: 0.004 },
    { at: [[0, top, 0], [0, head, 0]], as: "part", size: 0.012 }, { at: [[-0.02, head, 0], [0.02, head, 0]], as: "part", size: 0.012 },
    ...(act === "together" ? [{ at: coil, size: 0.01 }] : []),
  ];
}
/** 剖面的线条版，停在压缩的那一刻：上面的薄片弯开，下面的盖着 */
function cut(): Stroke[] {
  const { bore, wall, rod, half, outer, inner, top, bottom, lift } = CUT, y = PISTON - moment("oil", STILL.oil).place, both = (f: (s: number) => Stroke[]) => [-1, 1].flatMap(f);
  const solid = (a: number, b: number, s: number): Stroke => ({ at: [[(s * (a + b)) / 2, y - half, 0], [(s * (a + b)) / 2, y + half, 0]], as: "part", size: b - a });
  return [
    { at: [[0, y - half, 0], [0, y + 0.06, 0]], as: "part", size: 2 * rod },
    ...both((s) => [
      { at: [[s * (bore + wall / 2), PISTON - 0.05, 0], [s * (bore + wall / 2), PISTON + 0.05, 0]], size: wall },
      solid(0, inner.at - inner.r, s), solid(inner.at + inner.r, outer.at - outer.r, s), solid(outer.at + outer.r, bore, s),
      { at: [[s * top.from, y + half + 0.0005, 0], [s * (top.from + top.to) / 2, y + half + lift / 4, 0], [s * top.to, y + half + lift, 0]], size: 0.0008 },
      { at: [[0, y - half - 0.0005, 0], [s * bottom.to, y - half - 0.0005, 0]], size: 0.0008 },
      { at: lanes(true)[1]!.map(([r, h]): P3 => [s * r, y + h, 0]), as: "force", size: 0.0007 },
    ]),
  ];
}
