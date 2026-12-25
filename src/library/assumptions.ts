import { GT3 } from "./car.ts";
import { CORNERS } from "./corners.ts";
import { DEFAULT_SETUP as S } from "./setup.ts";

const { body: { value: body }, tyre: { value: tyre }, diff: { value: diff }, engine: { value: engine }, gearbox: { value: gearbox }, damper: { value: damper }, wing: { value: wing } } = GT3;
const pct = (x: number) => `${Math.round(x * 100)}%`, deg = (rad: number) => Math.round((rad * 180) / Math.PI), mm = (m: number) => Math.round(m * 1000);
const list = (xs: readonly (number | string)[]) => xs.join("、");
/** 结果靠哪些数字得出、各有多可信。界面必须能看到这些。数值直接取自资料库，改了数值，文字跟着变。对结论影响大的排在前面 */
export const ASSUMPTIONS: { name: string; text: string }[] = [
  { name: "轮胎", text: `摩擦系数 ${tyre.mu0}，以及压得越重、抓地效率越低的程度，都是假设。所有弯的极限和平衡都靠它` },
  { name: "轮胎斜着滚", text: `侧偏 ${deg(tyre.slipPeak)}° 时抓地最大，假设。轮胎斜着滚会拖慢车，后轮要多出力抵消。这个角度换一个，三列都会移动几个百分点，有的格连结论都可能变` },
  { name: "差速器", text: `默认锁止比例加油 ${S["diff.accel"] * diff.lock}、松油门 ${S["diff.brake"] * diff.lock}，取自保时捷 911 GT3 R 的手册，那辆车的发动机在后面。预紧 ${S["diff.initial"] * diff.preload} N·m 是假设。GT7 的一级相当于多少也是假设。入弯和出弯两列都受差速器影响很大` },
  { name: "发动机制动", text: `松油门时把后轮往回拖 ${GT3.engineBrake.value.torque} N·m，假设。它和差速器一起，决定入弯是转向不足还是转向过度` },
  { name: "制动分配", text: `默认前轮 ${S["brake.front"]}%，假设。入弯一列受它影响很大` },
  { name: "出弯的油门", text: "方向回掉几成，油门就给几成，来自驾驶教学，是对车手的假设。油门给得更狠，出弯一列会更偏转向过度" },
  { name: "下压力和阻力", text: `由另一辆车的一次仿真推断，可信度低。前轴占 ${pct(wing.frontShare)}，来自模拟器手册。高速弯受它影响最大` },
  { name: "车身", text: `前轴承担车重的 ${pct(body.frontWeight)}、重心高 ${body.cgHeight} 米，都是假设。车头转动的惯性由几辆量过的普通车换算` },
  { name: "侧倾中心", text: `前 ${mm(GT3.rollCenter.value.f)}、后 ${mm(GT3.rollCenter.value.r)} mm，假设。它决定侧倾时有多少重量不经过弹簧，直接压到外侧车轮` },
  { name: "弯道", text: `半径 ${list(CORNERS.map((c) => c.radius))} 米，都转 ${CORNERS[0].angle}°，假设。方向从回正打到最急要走 ${list(CORNERS.map((c) => c.ease))} 米，参照老赛车的实测，高速弯没有实测。走得越短，入弯越偏转向不足、出弯越偏转向过度，低速弯最明显` },
  { name: "默认车高和车轮角度", text: `车高前 ${S["ride.f"]}、后 ${S["ride.r"]} mm，外倾角前 ${S["camber.f"]}°、后 ${S["camber.r"]}°，束角前 ${S["toe.f"]}°、后 ${S["toe.r"]}°，都是假设` },
  { name: "减振器", text: `默认压缩 ${S["bump.f"]}%、回弹 ${S["rebound.f"]}%。活塞快过每秒 ${mm(damper.knee)} mm 后，阻力只按原来的 ${pct(damper.fast)} 增长。都是由公开的调校教程推算的，没有 GT3 的实测` },
  { name: "缓冲块", text: `弹簧再压缩前 ${mm(GT3.bumpStop.f.value.gap)}、后 ${mm(GT3.bumpStop.r.value.gap)} mm 就碰到缓冲块，假设。压路肩时冲击有多大，受它影响很大` },
  { name: "路肩和颠簸", text: "路肩高度取自公开的赛道标准，过路肩的车速和单个颠簸的大小是假设。轮胎当作只有一个点着地，所以接地力的最高值偏高" },
  { name: "发动机和变速箱", text: `最高转速 ${engine.redline}、功率到车轮剩 ${pct(gearbox.efficiency)}、六个挡的齿比 ${list([S["gear.1"], S["gear.2"], S["gear.3"], S["gear.4"], S["gear.5"], S["gear.6"]])}，都是假设` },
  { name: "配重", text: `推到最前或最后时，离前后轮正中 ${GT3.ballast.value.reach} 米，放在重心的高度，都是假设` },
  { name: "方向盘", text: `方向盘转 ${GT3.steering.value.ratio}°，前轮转 1°，假设。只影响画面上方向盘转多少，不影响结果` },
];
