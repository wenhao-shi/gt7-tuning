import type { TuningItem } from "./types.ts";

const axles = { f: "前", r: "后" } as const;
const fr = <T,>(make: (a: "f" | "r", name: string) => T) => [make("f", axles.f), make("r", axles.r)];
const fixed = (n: number) => (v: number) => v.toFixed(n);

export const ride: TuningItem = {
  id: "ride", name: "车身高度", gt7: "车身高度 Body Height Adjustment", group: "main", glow: ["floor"],
  // 范围是假设：默认值上下各约 20–30 mm
  controls: [
    { key: "ride.f", name: "前车高", axle: "f", min: 40, max: 90, step: 1, unit: "mm", format: String },
    { key: "ride.r", name: "后车高", axle: "r", min: 60, max: 120, step: 1, unit: "mm", format: String },
  ],
  presets: [
    { name: "整车降低", b: { "ride.f": 50, "ride.r": 80 }, lesson: "每个弯都更快，高速弯快得最多。下压力往车头移，代价是高速弯更容易转向过度" },
    { name: "整车升高", b: { "ride.f": 80, "ride.r": 110 }, lesson: "下压力变小，还往车尾移：每个弯都变慢，高速弯慢得最多。压路肩也没有更柔和" },
    { name: "只降车头", b: { "ride.f": 45 }, lesson: "下压力往前移，中速弯和高速弯更快，代价是高速弯更容易转向过度" },
    { name: "只降车尾", b: { "ride.r": 70 }, lesson: "下压力往后移，高速弯更容易转向不足：车尾更稳，但更慢" },
    { name: "低到底", b: { "ride.f": 40, "ride.r": 60 }, lesson: "压上路肩时悬挂重重顶到缓冲块，冲击变大" },
  ],
  start: { corner: "fast", phase: "mid" }, measures: ["cg", "down.f", "down.r"],
  text: {
    change: "前后一起降低，每个弯都更快。低速弯靠重心低；中速弯和高速弯主要靠下压力往车头移，帮了弯中先滑的前轮。只降车头也是这样，只降车尾正好相反：车更稳，但更慢。",
    why: "空气从车底挤过去，越窄流得越快，就把车往下吸。车头低，前轮分到的下压力多；车尾低，后轮分到的多。太低时空气过不去，下压力反而变小。",
    cost: "靠降车头变快，高速弯的车尾就没那么稳，出弯最明显。太低时压上路肩，悬挂会重重顶到缓冲块，冲击变大。再加上软弹簧和大下压力，过高速弯时车底还会刮地。",
    turn: "高速弯转向不足：降车头，按这辆车的数也更快，但降 10 mm 左右就够，再低就往回慢。高速弯转向过度：降车尾或升车头，车更稳，也更慢。压路肩冲击大：不要再降低。",
    game: "GT7 里每辆车能调的范围不同，这里的范围是按 GT3 赛车假设的。",
  },
};
export const damping: TuningItem = {
  id: "damping", name: "阻尼比", gt7: "阻尼比（压缩、回弹）Damping Ratio", group: "main", part: "damper", glow: ["damper"],
  controls: (["bump", "rebound"] as const).flatMap((k) => fr((a, n) =>
    ({ key: `${k}.${a}` as const, name: `${n}${k === "bump" ? "压缩" : "回弹"}`, axle: a, min: 10, max: 150, step: 5, unit: "%", format: String, real: `${k}.${a}` as const }))),
  presets: [
    { name: "都太软", b: { "bump.f": 15, "bump.r": 15, "rebound.f": 15, "rebound.r": 15 }, lesson: "压上路肩后，车晃很久才停" },
    { name: "都太硬", b: { "bump.f": 150, "bump.r": 150, "rebound.f": 150, "rebound.r": 150 }, lesson: "压上路肩时不会晃很久，但冲击大，车轮还会离开地面一下" },
    { name: "只加压缩", b: { "bump.f": 120, "bump.r": 120 }, lesson: "压上路肩时车轮让得慢，车身受的冲击变大" },
    { name: "只减回弹", b: { "rebound.f": 20, "rebound.r": 20 }, lesson: "压上路肩后弹簧弹回来没有东西拉住，车晃得更久，车轮还会离地" },
  ],
  start: { bump: "kerb" }, measures: ["variation", "airborne", "settle", "jolt"],
  text: {
    change: "压缩管车轮被顶起来时的阻力，回弹管车轮落回去时的阻力。它决定过颠簸时车晃多久、有多冲，不改变稳定过弯时的平衡。",
    why: "弹簧压下去还会弹回来，减振器负责让它停住。太软停不住；太硬，车轮来不及跟着路面走，颠簸直接传给车身。",
    cost: "太硬，压路肩更冲。太软，车晃得久，压路肩时还会更重地顶到缓冲块。回弹太大，粗糙路面上车轮压得更不稳。",
    turn: "过了路肩还在晃：加回弹。压路肩太冲：减压缩，但减过头会重重顶到缓冲块，反而更冲。",
    bench: "活塞动得越快，阻力越大。线越陡，减振器越硬。快到一定程度后线变缓，免得压路肩时太冲。",
    game: "GT7 手册把“刚好不来回晃”定为 100%，这里用同样的定义。",
  },
};
export const camber: TuningItem = {
  id: "camber", name: "外倾角", gt7: "负外倾角 Negative Camber Angle", group: "main", part: "tyre", glow: ["tyre", "upperArm"],
  controls: fr((a, n) => ({ key: `camber.${a}` as const, name: `${n}外倾`, axle: a, min: 0, max: 6, step: 0.1, unit: "°", format: fixed(1) })),
  presets: [
    { name: "没有外倾", b: { "camber.f": 0, "camber.r": 0 }, lesson: "外侧车轮跟着车身往外倒，每个弯都变慢" },
    { name: "倒得太多", b: { "camber.f": 6, "camber.r": 6 }, lesson: "过弯时也太斜，每个弯都变慢，加速的抓地也变少" },
    { name: "只减前轮", b: { "camber.f": 0 }, lesson: "前轮抓地变少，弯中更容易转向不足" },
  ],
  start: { corner: "medium", phase: "mid" }, measures: ["limit.slow", "limit.medium", "limit.fast"],
  text: {
    change: "让车轮顶部朝车身里面倒。倒得刚好，过弯时外侧轮胎抓地最多；太少或太多都会变差。",
    why: "车身侧倾时，外侧车轮会跟着往外倒。提前朝里倒一点，过弯时就不会往外倒。轮胎稍微朝弯里倒的时候，抓地比立直还多一点。",
    cost: "走直线时轮胎是斜的，倒得越多，刹车和加速的抓地越少。后轮倒得太多，出弯车尾更容易先滑。",
    turn: "前后一起调，这辆车大约在 3° 到 4° 之间最好，弯越快要得越多，但差得很少，默认已经很接近。弯中转向不足：前轮倒得少就加，倒得太多就减。刹车或加速抓地不够：减小。",
    bench: "同样的载荷下，看抓地最高的那个角度。离它越远，抓地越少。",
    game: "GT7 叫“负外倾角”，数字越大，车轮顶部越朝里倒。",
  },
};
export const toe: TuningItem = {
  id: "toe", name: "束角", gt7: "束角 Toe Angle", group: "main", part: "tyre", glow: ["tyre", "tieRod"],
  controls: fr((a, n) => ({ key: `toe.${a}` as const, name: `${n}束角`, axle: a, min: -0.5, max: 0.5, step: 0.01, unit: "°", format: fixed(2) })),
  presets: [
    { name: "前后都外束", b: { "toe.f": -0.5, "toe.r": -0.5 }, lesson: "中速弯和高速弯更容易转向过度，弯里却快一点。几乎都来自后轮；最高车速低一点" },
    { name: "前后都内束", b: { "toe.f": 0.5, "toe.r": 0.5 }, lesson: "推到头，中速弯和高速弯也只往转向不足走一点，弯里和直道都慢一点" },
  ],
  start: { corner: "medium", phase: "mid" }, measures: ["topSpeed", "limit.medium"],
  text: {
    change: "从上往下看，车轮前端朝里叫内束，朝外叫外束。后轮内束让车尾稳一点，中速弯和高速弯的弯中、出弯看得出来，入弯几乎不变。前轮外束时，打一样多的方向，车头反而略钝；要过同一个弯，得多打一点方向，车头会早一点点到位。前轮的这两样都很小。这里只算车身稳定以后的过弯，没有算刚打方向的那一下，所以动前轮，表格几乎不动。",
    why: "车轮朝着自己指的方向滚。左右车轮指的方向不同，一进弯，压得更重的那个就说了算。",
    cost: "走直线时左右车轮互相较劲，最高车速低一点，也更磨轮胎。后轮内束越多，弯里也慢一点；外束弯里快一点，但车尾更容易先滑。",
    turn: "弯中和出弯车尾不稳：后轮加一点内束，但作用不大，先调别的。左右换向时车头慢半拍：前轮加一点外束，也只快一点点，在 GT7 里还没有核对过。没有这些问题就让它接近 0。",
    bench: "车轮偏离行进方向一点点，就有一股横向力。偏得越多，拖慢车的力也越大。",
    game: "这里正数是内束，负数是外束。GT7 的正负号还没有在游戏里核对。",
  },
};
