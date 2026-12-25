import type { P3, View } from "../../three/camera.ts";
import { ring, type Stroke } from "../../three/strokes.ts";
import { at, carOf } from "../../model/gap.ts";

/*
 * 图“差速器里面”：各样东西在哪里、怎么动。只有数，三维画面和线条图都从这里取。
 * 坐在差速器壳体上看：壳体不动，里面的东西相对它转。轴沿 x，+z 朝车尾，单位 m。
 */
export type Act = "gears" | "plates" | "ramp" | "coast";
export const ACTS: { id: Act; name: string; label: string }[] = [
  { id: "gears", name: "只有齿轮", label: "两根半轴的齿轮夹着四个小齿轮，一边往前转，另一边就往后转同样多" },
  { id: "plates", name: "加上离合片", label: "每根半轴上套着一叠离合片，一片跟着壳体，下一片跟着半轴，交替排列" },
  { id: "ramp", name: "给油", label: "十字轴往后挤，顺着坡道把两个压盘往外撑，离合片压紧" },
  { id: "coast", name: "松油门", label: "十字轴往前挤另一面坡道，坡更平，同样的扭矩压得更紧" },
];

/** 小齿轮和半轴齿轮的节圆半径；十字轴的粗细；压盘和离合片的内外半径 */
export const SIDE = 0.027, SPIDER = 0.0169, PIN = 0.01, RING = { r0: 0.034, r1: 0.049, x0: 0.001, back: 0.0465 };
/** 每侧几片、多厚；松开和压紧时的间隙。间隙画大了 */
export const PLATE = { count: 7, thick: 0.006, r0: 0.019, r1: [0.047, 0.041], loose: 0.0014, tight: 0.0006, last: 0.0925 };
/** 画的十字轴压在这么远的地方；离合片摩擦面的平均半径 */
export const PIN_AT = (RING.r0 + RING.r1) / 2, FACE_AT = (PLATE.r0 + PLATE.r1[1]!) / 2;
/** 一侧有几个互相擦着的面：相邻两片总是一片跟壳体、一片跟半轴 */
export const FACES = PLATE.count - 1;
const { power, coast } = carOf(at()).drive.diff;
/** 给油的坡道画成 45°。松油门的坡道按 [diff/ramp]，要平到正好差出两个比例 */
export const SLOPE = { ramp: 1, coast: power / coast };
/** 照这些尺寸，离合片之间的摩擦系数得是多少，才扛得住这么多 */
export const RUB = (power * PIN_AT * SLOPE.ramp) / (FACES * FACE_AT);

const APEX = PIN * Math.hypot(1, SLOPE.ramp);
/** 松油门的坡平，口开得大，十字轴离它还有一点空隙 */
export const APEX_GAP = APEX - PIN * Math.hypot(1, SLOPE.coast);
/** 压盘朝里的一面，离转动中线 s 远的地方凹到哪里。s 为正是给油时受力的一面 */
export const faceX = (s: number) => Math.max(RING.x0, APEX - (s > 0 ? SLOPE.ramp : SLOPE.coast) * Math.abs(s));

/** 动到哪一步：离合片压紧了几成；十字轴相对壳体转过多少；半轴相对壳体转过多少 */
export interface Motion { squeeze: number; pin: number; turn: number }
const TRAVEL = PLATE.count * (PLATE.loose - PLATE.tight);
export const GOAL: Record<Act, Motion> = {
  gears: { squeeze: 0, pin: 0, turn: 0.8 }, plates: { squeeze: 0, pin: 0, turn: -0.8 },
  ramp: { squeeze: 1, pin: (TRAVEL / SLOPE.ramp) / PIN_AT, turn: -0.8 },
  // 另一面坡道平一些，十字轴先要走过一点空隙才碰得到
  coast: { squeeze: 1, pin: -(TRAVEL + APEX_GAP) / SLOPE.coast / PIN_AT, turn: -0.8 },
};
/** 第 i 片离合片在哪里（最外面是 0，靠着壳体不动）；压盘往外走了多少 */
export const plateAt = (i: number, squeeze: number) => PLATE.last - i * (PLATE.thick + PLATE.loose + (PLATE.tight - PLATE.loose) * squeeze);
export const ringShift = (squeeze: number) => TRAVEL * squeeze;

const WIDE: View = { from: [0.5, 0.55, 1], at: [0, 0.004, 0], half: [0.215, 0.1] }, CLOSE: View = { from: [0.1, 0.16, 1], at: [0, 0, 0], half: [0.15, 0.074] };
export const viewOf = (act: Act) => (act === "gears" || act === "plates" ? WIDE : CLOSE);
/** 力的箭头：十字轴挤坡道，坡道把压盘往外推。平的坡推得更狠 */
export const ARROW = { pin: 0.026, out: { ramp: 0.024, coast: 0.024 / SLOPE.coast } };

export function strokes(act: Act): Stroke[] {
  const { squeeze, pin } = GOAL[act], y = -PIN_AT * Math.sin(pin), hot = act === "ramp" || act === "coast", way = act === "coast" ? 1 : -1;
  const wedge = (s: number): P3[] => [-0.024, -APEX / SLOPE.coast, 0, APEX / SLOPE.ramp, 0.02].map((u): P3 => [s * (faceX(u) + ringShift(squeeze)), -u, RING.r1]);
  return [-1, 1].flatMap((s): Stroke[] => [
    { at: [[s * 0.017, 0, 0], [s * 0.185, 0, 0]], size: 0.02 }, { at: ring([s * SPIDER, 0, 0], SIDE), as: act === "gears" ? "part" : undefined }, { at: ring([s * 0.185, 0, 0], 0.044) },
    ...(act === "gears" ? [] : Array.from({ length: PLATE.count }, (_, i): Stroke => ({ at: ring([s * plateAt(i, squeeze), 0, 0], PLATE.r1[i % 2]!), as: act === "plates" && i % 2 === 0 ? "part" : undefined }))),
    ...(hot ? [{ at: wedge(s), as: "part" as const }, { at: [[s * 0.052, 0, RING.r1], [s * (0.052 + ARROW.out[act]), 0, RING.r1]] as P3[], as: "force" as const, size: 0.002 }] : []),
  ]).concat({ at: ring([0, y, 0], PIN).map(([, a, b]): P3 => [b, a, RING.r1]) }, ...(hot ? [{ at: [[0, y - way * 0.01, RING.r1], [0, y + way * 0.026, RING.r1]] as P3[], as: "force" as const, size: 0.002 }] : []));
}
