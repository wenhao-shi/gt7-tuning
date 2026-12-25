import { GT3 } from "./car.ts";
import { CORNERS } from "./corners.ts";
import { DEFAULT_SETUP as S } from "./setup.ts";

const { body: { value: body }, tyre: { value: tyre }, diff: { value: diff }, engine: { value: engine }, gearbox: { value: gearbox }, damper: { value: damper }, wing: { value: wing } } = GT3;
const pct = (x: number) => `${Math.round(x * 100)}%`, deg = (rad: number) => Math.round((rad * 180) / Math.PI), mm = (m: number) => Math.round(m * 1000);
const list = (xs: readonly (number | string)[]) => xs.join("、");
/** 结果靠哪些数字得出、各有多可信。界面必须能看到这些。数值直接取自资料库，改了数值，文字跟着变。对结论影响大的排在前面 */
export const ASSUMPTIONS: { name: string; text: string }[] = [
  { name: "最合适的外倾角", text: `轮胎朝弯里倒 ${deg(tyre.camberBest)}° 时过弯抓地最大，比立直多 ${pct(tyre.camberGain)}，都是假设，影响比别的假设都大。没有 GT3 轮胎的数据，量过的三种小赛车轮胎互相矛盾：角度可能是 1.5° 到 5°，多出的抓地可能是 0 到 10%。换一个数，高速弯入弯会从转向过度变成转向不足，高速弯极限的最高和最低相差 6% 左右` },
  { name: "倾斜和刹车", text: "轮胎倾斜时，刹车和加速的抓地变少得和过弯一样快，假设，没有数据。它决定外倾角的代价有多大" },
  { name: "轮胎", text: `摩擦系数 ${tyre.mu0}，以及压得越重、抓地效率越低的程度，都是假设。所有弯的极限和平衡都靠它` },
  { name: "轮胎斜着滚", text: `侧偏 ${deg(tyre.slipPeak)}° 时抓地最大，假设。轮胎斜着滚会拖慢车，后轮要多出力抵消。这个角度换一个，三列都会移动几个百分点，有的格连结论都可能变` },
  { name: "差速器", text: `默认锁止比例加油 ${S["diff.accel"] * diff.lock}、松油门 ${S["diff.brake"] * diff.lock}，取自保时捷 911 GT3 R 的手册，那辆车的发动机在后面。预紧 ${S["diff.initial"] * diff.preload} N·m 是假设。GT7 的一级相当于多少也是假设。入弯和出弯两列都受差速器影响很大` },
  { name: "发动机制动", text: `松油门时把后轮往回拖 ${GT3.engineBrake.value.torque} N·m，假设。它和差速器一起，决定入弯是转向不足还是转向过度` },
  { name: "制动分配", text: `默认前轮 ${S["brake.front"]}%，假设。入弯一列受它影响很大` },
  { name: "出弯的油门", text: "弯变直了几成，就要几成的加速：路的弯度回掉四分之一，要的加速是直道上能有的四分之一。来自驾驶教学，是对车手的假设，说的不是方向盘转了多少。油门给得更狠，出弯一列会更偏转向过度" },
  { name: "下压力和阻力", text: `由另一辆车的一次仿真推断，可信度低。前轴占 ${pct(wing.frontShare)}，来自模拟器手册。高速弯受它影响最大` },
  { name: "车高和下压力", text: `行驶中前 ${mm(wing.best.f)}、后 ${mm(wing.best.r)} mm 时下压力最大，来自模拟器手册；前后分配怎么随车高变是推断，只有方向可信。后车高偏离以后下压力少多少是假设，影响很小` },
  { name: "前下压力的代价", text: `前面每多一份下压力，阻力多 ${wing.dragCost.f} 份，假设，可能是 0 到 0.34。后面是 ${wing.dragCost.r} 份，由一辆房车赛车的仿真推断。它们决定加下压力要损失多少最高车速` },
  { name: "车身", text: `前轴承担车重的 ${pct(body.frontWeight)}、重心高 ${body.cgHeight} 米，都是假设。车头转动的惯性由几辆量过的普通车换算` },
  { name: "侧倾中心", text: `前 ${mm(GT3.rollCenter.value.f)}、后 ${mm(GT3.rollCenter.value.r)} mm，假设。它决定侧倾时有多少重量不经过弹簧，直接压到外侧车轮` },
  { name: "弯道", text: `半径 ${list(CORNERS.map((c) => c.radius))} 米，都转 ${CORNERS[0].angle}°，假设。方向从回正打到最急要走 ${list(CORNERS.map((c) => c.ease))} 米，参照老赛车的实测，高速弯没有实测。走得越短，入弯越偏转向不足、出弯越偏转向过度，低速弯最明显` },
  { name: "默认车高和车轮角度", text: `车高前 ${S["ride.f"]}、后 ${S["ride.r"]} mm，外倾角前 ${S["camber.f"]}°、后 ${S["camber.r"]}°，束角前 ${S["toe.f"]}°、后 ${S["toe.r"]}°，都是假设` },
  { name: "减振器", text: `默认压缩 ${S["bump.f"]}%、回弹 ${S["rebound.f"]}%。活塞快过每秒 ${mm(damper.knee)} mm 后，阻力只按原来的 ${pct(damper.fast)} 增长。都是由公开的调校教程推算的，没有 GT3 的实测` },
  { name: "缓冲块", text: `弹簧再压缩前 ${mm(GT3.bumpStop.f.value.gap)}、后 ${mm(GT3.bumpStop.r.value.gap)} mm 就碰到缓冲块，假设。压路肩时冲击有多大，受它影响很大` },
  { name: "车底碰地", text: "地面有多硬是假设：每压进 1 毫米顶回 2000 N，再加一点阻尼，让车底不会陷进去，也不会弹起来。只看前后轴正中的底板离地多高；车侧倾时底板的边更低，边先碰地没有算，画面上会用字标出来。只算撑住多少重量，不算刮地的磨损和拖慢" },
  { name: "路肩和颠簸", text: "路肩高度取自公开的赛道标准，过路肩的车速和单个颠簸的大小是假设。轮胎当作只有一个点着地，所以接地力的最高值偏高。轮胎本身的阻尼没有算" },
  { name: "发动机", text: `最大扭矩 ${engine.torque} N·m、最高 ${engine.redline} 转来自手册，中间的曲线是推断的，没有找到 GT3 的完整曲线。功率到车轮剩 ${pct(gearbox.efficiency)} 是假设。限制器起作用以后功率不再变，真车还会再降一点` },
  { name: "变速箱", text: `六个挡的齿比取自保时捷 911 GT3 R。默认最高速度 ${S["gear.top"]} km/h 是假设。车手总用最有力的挡，换挡不花时间，所以加速比真车快一点` },
  { name: "配重", text: `推到最前或最后时，离前后轮正中 ${GT3.ballast.value.reach} 米，放在重心的高度，都是假设。画面上放在底板上，只是示意` },
  { name: "钢有多硬", text: "弹簧和防倾杆按普通钢算，取工程上常用的数，没有单独的出处，按假设处理。它决定防倾杆有多硬，和弹簧要用多粗的钢丝" },
  { name: "方向盘", text: `方向盘转 ${GT3.steering.value.ratio}°，前轮转 1°，假设。只影响画面上方向盘转多少，不影响结果` },
];
