import type { Control, TuningItem } from "./types.ts";

const level = { min: 5, max: 60, step: 1, unit: "级", format: String };
export const diff: TuningItem = {
  id: "diff", name: "差速器", gt7: "限滑差速器：初始扭矩、加速灵敏度、减速灵敏度", group: "main", part: "diff", glow: ["diff"],
  controls: [
    { ...level, key: "diff.initial", name: "初始扭矩", real: "diff.initial" },
    { ...level, key: "diff.accel", name: "加速灵敏度", real: "diff.accel" },
    { ...level, key: "diff.brake", name: "减速灵敏度", real: "diff.brake" },
  ],
  presets: [
    { name: "几乎不锁", b: { "diff.initial": 5, "diff.accel": 5, "diff.brake": 5 }, lesson: "入弯往转向过度走，出弯的转向过度变轻。低速弯更快，高速弯反而慢一点" },
    { name: "只减加速", b: { "diff.accel": 5 }, lesson: "出弯的转向过度明显变轻，入弯变得很少" },
    { name: "只减减速", b: { "diff.brake": 5 }, lesson: "入弯更肯转，出弯不变" },
    { name: "初始很大", b: { "diff.initial": 60 }, lesson: "低速弯更难转进去，也更慢：入弯和弯中的转向不足都加重。中速弯只有入弯加重一点，高速弯不变" },
  ],
  start: { corner: "slow", phase: "exit" }, measures: [],
  text: {
    change: "它让两个后轮不能随意转得不一样快。减速灵敏度越大，入弯越容易转向不足；加速灵敏度越大，出弯越容易转向过度。",
    why: "过弯时外侧轮本该转得更快。松油门时锁住，外侧轮被拖慢，车头不愿转；大油门时锁住，更多的力送到外侧轮，推着车头转。",
    cost: "减速灵敏度太小，高速弯入弯车尾容易先滑。初始扭矩太大，低速弯更难转进去。",
    turn: "入弯转向不足：减小减速灵敏度。出弯转向过度：减小加速灵敏度，减到 20 级以下才看得出变化。低速弯弯中不肯转：减小初始扭矩或加速灵敏度。",
    bench: "左右车轮的扭矩差超过它扛得住的程度，离合片就开始打滑。初始扭矩把起点抬高，灵敏度让它随油门涨得更快。",
    game: "GT7 只给级数，没有公布一级是多少。这里按默认级数对上参考车来换算。",
  },
};
const percent = { min: 60, max: 140, step: 5, unit: "%", format: String };
export const aero: TuningItem = {
  id: "aero", name: "空力", gt7: "下压力 Downforce", group: "main", part: "wing", glow: ["wing"],
  controls: [
    { ...percent, key: "aero.f", name: "前下压力", axle: "f", lead: "down.f" },
    { ...percent, key: "aero.r", name: "后下压力", axle: "r", lead: "down.r" },
  ],
  presets: [
    { name: "前后都加", b: { "aero.f": 140, "aero.r": 140 }, lesson: "高速弯快很多，低速弯几乎不变" },
    { name: "前后都减", b: { "aero.f": 60, "aero.r": 60 }, lesson: "直道更快，高速弯慢很多" },
    { name: "偏前", b: { "aero.f": 130, "aero.r": 70 }, lesson: "车越快，越容易转向过度：中速弯更快，高速弯车尾先滑，反而慢一点" },
    { name: "偏后", b: { "aero.f": 70, "aero.r": 130 }, lesson: "车越快，越容易转向不足，也慢得越多" },
  ],
  start: { corner: "fast", phase: "mid" }, measures: ["limit.slow", "limit.fast", "drag", "topSpeed"], chart: "downforce",
  text: {
    change: "前后一起加，高速弯更快，低速弯几乎不变。只加前面，高速弯更容易转向过度，按这辆车的数却更快，因为弯中先滑的是前轮。只加后面，更容易转向不足：车尾更稳，但中速弯和高速弯慢一点。",
    why: "空气把轮胎往地上压，抓地变多，车却没有变重。车速翻倍，下压力大约变成四倍，所以慢的时候几乎没有。",
    cost: "空气阻力也变大，最高车速变低。只加前面，高速弯入弯和出弯的车尾最先变得不稳；加到 120% 左右，高速弯就几乎不再变快，再加只剩这个代价。",
    turn: "高速弯多：加大。长直道多：减小。只有高速弯转向不足：加前面或减后面；只有高速弯转向过度：反过来，车更稳，但更慢。",
    bench: "车速越高，线升得越陡。先看 100 km/h，再看 200 km/h，下压力差大约四倍。",
    game: "GT7 用级数表示，每辆车的范围不同。这里 100% 是参考车的下压力。",
  },
};
export const brake: TuningItem = {
  id: "brake", name: "制动平衡", gt7: "前后制动平衡 Front/Rear Balance", group: "more", part: "brake", glow: ["brake"],
  controls: [{ key: "brake.front", name: "前轴制动力", min: 50, max: 85, step: 1, unit: "%", format: String }],
  presets: [
    { name: "偏前 80%", b: { "brake.front": 80 }, lesson: "入弯更容易转向不足，车尾稳" },
    { name: "偏后 55%", b: { "brake.front": 55 }, lesson: "入弯更容易转向过度：低速弯还是前轮先滑，中速弯和高速弯变成车尾先滑，容易甩出去" },
  ],
  start: { corner: "medium", phase: "entry" }, measures: [],
  text: {
    change: "前轮多刹，入弯更容易转向不足。后轮多刹，入弯更容易转向过度。弯中和出弯不变。",
    why: "一个轮胎的抓地，刹车和转弯合着用，但不是一份抵一份：刹车用掉六成，转弯还剩八成；用掉九成，只剩四成多。哪一头刹得太多，哪一头就先滑。",
    cost: "偏得太多，一头的抓地已经用满，另一头还有富余，刹车就浪费了。",
    turn: "入弯转不进去：往后移一点，每次只动几个百分点。按这辆车的数，低于 64% 左右，高速弯入弯就变成车尾先滑。入弯车尾不稳：往前移一点。",
    bench: "同样踩一脚刹车，看力怎么分给前后。刹车时重量压向前轮，所以前轮本来就该多分。",
    game: "GT7 手册写的方向正好相反：它说加强前轮制动更容易转向过度。这里按真实物理讲，建议在游戏里试一下再定。",
  },
};
const ratio = (n: 1 | 2 | 3 | 4 | 5 | 6, min: number, max: number): Control =>
  ({ key: `gear.${n}`, name: `${n} 挡`, min, max, step: 0.01, unit: "", format: (v) => v.toFixed(2) });
export const gears: TuningItem = {
  id: "gears", name: "变速箱", gt7: "最高速度（自动设定）、手动齿比", group: "more", part: "gearbox", glow: ["gearbox"],
  controls: [
    { key: "gear.top", name: "最高速度", min: 220, max: 340, step: 5, unit: "km/h", format: String },
    // 相邻两挡的范围不重叠，所以怎么拖都不会高挡反而比低挡短
    ratio(1, 2.6, 3.7), ratio(2, 2.05, 2.55), ratio(3, 1.7, 2.02), ratio(4, 1.42, 1.67), ratio(5, 1.2, 1.39), ratio(6, 0.95, 1.18),
  ],
  presets: [
    { name: "短齿比", b: { "gear.top": 230 }, lesson: "到 230 km/h 就到顶，加速却几乎没有变快" },
    { name: "长齿比", b: { "gear.top": 340 }, lesson: "最高车速多一点，加速几乎不变" },
    { name: "1 挡太长", b: { "gear.1": 2.6 }, lesson: "1 挡力气变小，50–100 km/h 的加速慢一点" },
  ],
  start: { corner: "medium", phase: "exit" }, measures: ["topSpeed", "accel.50", "accel.100", "accel.150"], chart: "rpm",
  text: {
    change: "最高速度调低，直道更早到顶；调高，最高车速多一点。加速几乎不变。单独调一个挡，到 200 km/h 为止的加速最多差百分之三左右；6 挡调到最长，200 到 240 km/h 会慢百分之七左右。默认的齿比已经接近最快。",
    why: "齿比越大，发动机转得越快，推车轮的力也越大。但转速有上限，更早就得换挡，换上去力又变小，两头差不多抵消。这里的车手总用最有力的挡，换挡也不花时间。",
    cost: "调得太低，直道没跑完就到顶。调得太高，最高挡用不满，加速也不会变好。",
    turn: "直道末端转速已经到顶：调高最高速度。离顶还很远：不用急着调低，加速几乎不会变快。",
    bench: "每个挡一条线，越高推力越大。相邻两条线交叉的地方，就是该换挡的车速。",
    game: "GT7 的“最高速度”会自动算出各挡齿比。这里它只改最后一级齿轮，各挡齿比仍由自己的滑块决定。",
  },
};
const share = { min: 70, max: 100, step: 1, unit: "%", format: String };
export const power: TuningItem = {
  id: "power", name: "动力", gt7: "输出调整 Output Adjustment、动力限制器 Power Restrictor", group: "more", part: "engine", glow: ["engine"],
  controls: [{ ...share, key: "power.output", name: "输出调整" }, { ...share, key: "power.restrictor", name: "动力限制器" }],
  presets: [
    { name: "功率减到 70%", b: { "power.output": 70 }, lesson: "加速和最高车速都变低，弯中不变" },
    { name: "限制器 70%", b: { "power.restrictor": 70 }, lesson: "只压低高转速的功率：低速弯出弯不变，直道变慢" },
  ],
  start: { corner: "slow", phase: "exit" }, measures: ["power", "topSpeed", "accel.50", "accel"],
  text: {
    change: "减小发动机的功率。加速变慢，最高车速变低，弯中的抓地和平衡不变，出弯的转向过度也会轻一点。",
    why: "车速越高，空气阻力越大。功率刚好全用来抵消阻力时，车就不再加速。输出调整让每个转速都变弱；限制器像缩小进气口，低转速不受影响。",
    cost: "每条直道都更慢。",
    turn: "比赛限制功率或评分时才往下调。只想让出弯更稳，先调差速器。",
    bench: "横轴是转速，线越高功率越大。看减小以后，哪一段转速少得最多。",
    game: "GT7 没有公布这两项各怎么改变功率曲线。",
  },
};
export const ballast: TuningItem = {
  id: "ballast", name: "配重", gt7: "配重 Ballast、配重位置 Ballast Positioning", group: "more", part: "ballast", glow: ["ballast"],
  controls: [
    { key: "ballast.mass", name: "配重", min: 0, max: 200, step: 5, unit: "kg", format: String },
    { key: "ballast.position", name: "位置", min: -50, max: 50, step: 5, unit: "", format: (v) => (v ? `${v < 0 ? "前" : "后"} ${Math.abs(v)}` : "正中"),
      needs: { key: "ballast.mass", why: "先加配重，位置才有作用" } },
  ],
  presets: [
    { name: "100 kg 放最前", b: { "ballast.mass": 100, "ballast.position": -50 }, lesson: "前轮负担变重，中速弯和高速弯的弯中更容易转向不足" },
    { name: "100 kg 放最后", b: { "ballast.mass": 100, "ballast.position": 50 }, lesson: "弯中更容易转向过度；低速弯和中速弯入弯反而更容易转向不足，因为前轮变轻，刹车却没有少分" },
    { name: "200 kg 放正中", b: { "ballast.mass": 200, "ballast.position": 0 }, lesson: "每个弯的极限都变低，加速明显变慢" },
  ],
  start: { corner: "fast", phase: "mid" }, measures: ["mass", "frontWeight", "accel"],
  text: {
    change: "加重量，车在弯里和直道都变慢。放在后面，弯中更容易转向过度，低速弯和中速弯的入弯却更容易转向不足。放在前面大致反过来。",
    why: "重量压得越多，那一头的轮胎抓地也多，但多得不够抵消它自己，所以弯中那一头先滑。低速弯和中速弯入弯相反：前后刹车的比例没有跟着变，变轻的那一头先不够用。",
    cost: "车越重，加速越慢，每个弯的极限也越低。",
    turn: "没有规则要求就不加。必须加时，用位置稍微修正弯中的平衡：转向不足往后放，转向过度往前放。弯越快越明显。只看快慢，放在后面亏得少，但高速弯车尾更容易先滑。",
    bench: "看配重放在哪里，前后轴各多压了多少。",
    game: "GT7 的位置负数靠前，正数靠后，和这里一样。每辆车能加多少不同。",
  },
};
