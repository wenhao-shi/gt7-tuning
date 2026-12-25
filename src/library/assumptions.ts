import { GT3 } from "./car.ts";
import { CORNERS } from "./corners.ts";
import { DEFAULT_SETUP as S } from "./setup.ts";

const { body: { value: body }, tyre: { value: tyre }, diff: { value: diff } } = GT3, pct = (x: number) => `${Math.round(x * 100)}%`;
/** 结果靠哪些数字得出、各有多可信。界面必须能看到这些。数值直接取自资料库，改了数值，文字跟着变 */
export const ASSUMPTIONS: { name: string; text: string }[] = [
  { name: "制动分配", text: `默认前轮 ${S["brake.front"]}%，假设。入弯一列受它影响很大` },
  { name: "出弯的油门", text: "方向回掉几成，油门就给几成，来自驾驶教学，是对车手的假设。油门给得更狠，出弯一列会更偏甩尾" },
  { name: "差速器", text: `默认锁止比例加油 ${S["diff.accel"] * diff.lock}、松油门 ${S["diff.brake"] * diff.lock}，取自保时捷 911 GT3 R 的手册，那辆车的发动机在后面。预紧 ${S["diff.initial"] * diff.preload} N·m 是假设。入弯和出弯两列都受差速器影响很大` },
  { name: "发动机制动", text: `松油门时把后轮往回拖 ${GT3.engineBrake.value.torque} N·m，假设。它和差速器一起，决定入弯是推头还是甩尾` },
  { name: "下压力和阻力", text: "由另一辆车的一次仿真推断，可信度低。高速弯受它影响最大" },
  { name: "弯道", text: `半径 ${CORNERS.map((c) => c.radius).join("、")} 米，都转 ${CORNERS[0].angle}°，假设。方向从回正打到最急要走 ${CORNERS.map((c) => c.ease).join("、")} 米，参照老赛车的实测，高速弯没有实测。走得越短，入弯越推头、出弯越甩尾，低速弯最明显` },
  { name: "车身", text: `前轴承担车重的 ${pct(body.frontWeight)}、重心高 ${body.cgHeight} 米，都是假设。车头转动的惯性由几辆量过的普通车换算` },
  { name: "轮胎", text: `摩擦系数 ${tyre.mu0}，以及压得越重、抓地效率越低的程度，都是假设` },
  { name: "轮胎斜着滚", text: `侧偏 ${Math.round((tyre.slipPeak * 180) / Math.PI)}° 时抓地最大，假设。轮胎斜着滚会拖慢车，后轮要多出力抵消。这个角度换一个，三列都会移动几个百分点，低速弯弯中连结论都可能变` },
  { name: "方向盘", text: `方向盘转 ${GT3.steering.value.ratio}°，前轮转 1°，假设。只用来显示` },
];
