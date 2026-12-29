import type { Trial } from "../../chapter.ts";
import { biteRpm, PEAK_TORQUE, peakRpm, powerAt, torqueAt } from "./engine.ts";
import { costOf, EFF, edgeAt, evenLength, hookAt, pushAt, topOf, WAYS, WHEEL } from "./model.ts";
import { start, TO, tuneOf, type Hands } from "./start.ts";

/** 句子里的百分数：不到一成留一位，别的取整 */
const about = (x: number) => { const p = Math.abs(x) * 100; return p < 0.05 ? "不到 0.1%" : `约 ${p < 0.95 ? p.toFixed(1) : Math.round(p)}%`; };
const BEST = peakRpm();

/** 车速固定在 140 km/h。扭矩、齿轮放大几倍、地面推力，各是扭矩最大那个挡的几倍 */
export const V = 140;
export const chain = (rpm: number) => ({ torque: torqueAt(rpm) / torqueAt(PEAK_TORQUE), gear: rpm / PEAK_TORQUE, push: powerAt(rpm) / powerAt(PEAK_TORQUE) });
/** 推力离最高点这么近，就算到顶 */
export const TOPPED = 0.002;
const pull: Trial<Hands> = {
  presets: [{ name: "扭矩最大 4800", set: { rpm: PEAK_TORQUE } }, { name: "功率最大 6420", set: { rpm: BEST } }, { name: "近红线 7600", set: { rpm: 7600 } }, { name: "太高的挡 3000", set: { rpm: 3000 } }],
  tell: ({ rpm }) => {
    const { torque, gear, push } = chain(rpm);
    if (rpm === PEAK_TORQUE) return "这个挡让扭矩最大。可是换低一挡、转得更快，车还能被推得更狠。";
    if (rpm < PEAK_TORQUE) return `挡太高：扭矩小了${about(1 - torque)}，齿轮也少放大${about(1 - gear)}。两头都吃亏，车加速更慢。`;
    const both = `扭矩小了${about(1 - torque)}，低挡却多放大${about(gear - 1)}`;
    if (powerAt(rpm) > powerAt(BEST) * (1 - TOPPED)) return `${both}。乘起来推力多${about(push - 1)}，车加速最快。`;
    if (rpm < BEST) return `${both}。推力多${about(push - 1)}，再低一点的挡，车加速还能更快。`;
    return `${both}。${Math.abs(push - 1) < 0.005 ? "推力又和原来几乎一样" : `推力只多${about(push - 1)}`}，转过了头，车加速反而不如功率最大时。`;
  },
};

const top: Trial<Hands> = {
  presets: [{ name: "原始 100%", set: { cut: 100 } }, { name: "85%", set: { cut: 85 } }, { name: "七成 70%", set: { cut: 70 } }, { name: "一半 50%", set: { cut: 50 } }],
  tell: ({ cut }) => {
    if (cut === 100) return "车速越高，空气收走的功率涨得越快。收走全部的那一刻，车再也快不上去。";
    return `功率少了 ${100 - cut}%，最高车速只少${about(1 - Math.cbrt(cut / 100))}。交点只挪一点，车的顶速掉得少得多。`;
  },
};

/** 两样差这么多以内，就算正好在分界上 */
export const ON = 0.02;
export const forces = ({ cut, v, n }: Pick<Hands, "cut" | "v" | "n">) => ({ engine: pushAt((WHEEL * cut) / 100, v / 3.6), full: pushAt(WHEEL, v / 3.6), tyre: hookAt(n, v / 3.6) });
/** 满功率、横向 n 个 g 时的分界，滑块走到最近的一格 */
const at = (n: number) => Math.round(edgeAt(n) * 3.6);
const edge: Trial<Hands> = {
  presets: [
    { name: `出弯 ${start.v}`, set: { v: start.v, n: start.n, cut: 100 } }, { name: "再减到 70%", set: { v: start.v, n: start.n, cut: 70 } }, { name: "方向回正", set: { v: start.v, n: 0, cut: 100 } },
    { name: `直着的分界 ${at(0)}`, set: { v: at(0), n: 0, cut: 100 } }, { name: "高速 200", set: { v: 200, n: 0.5, cut: 100 } },
  ],
  tell: (h) => {
    const { engine, full, tyre } = forces(h), less = h.cut < 100;
    if (Math.abs(engine / tyre - 1) < ON) return "正好在分界上：发动机能推的，后轮刚好接得住。再快一点，加功率才会让车更快。";
    if (engine > tyre) return `后轮先到头${less ? `，减到 ${h.cut}% 也没有变慢` : ""}。再加功率只会让后轮打滑，车不会加速更快。`;
    if (!less) return "发动机先到头，后轮还接得住更多。再加功率，车就加速得更快。";
    return full > tyre * (1 + ON) ? "减过以后，发动机先到头。少掉的功率里有一份本来就会打滑，车只慢了一点。" : `发动机先到头，后轮还接得住更多。少掉的 ${100 - h.cut}% 功率，车的推力就全少了。`;
  },
};

export const BITE = biteRpm(TO);
/** 差这么多以内，就说几乎没变 */
export const SAME = 0.01;
const bench: Trial<Hands> = {
  presets: [
    { name: "限制器，低转", set: { way: "restrictor", dyno: 3000 } }, { name: "限制器，高转", set: { way: "restrictor", dyno: 6400 } },
    { name: "输出调整，低转", set: { way: "output", dyno: 3000 } }, { name: "输出调整，高转", set: { way: "output", dyno: 6400 } },
  ],
  tell: ({ way, dyno }) => {
    const less = 1 - powerAt(dyno, tuneOf(way)) / powerAt(dyno), other = Math.abs(powerAt(dyno, tuneOf("output")) - powerAt(dyno, tuneOf("restrictor"))) / powerAt(dyno);
    if (way === "output") return `油门关小，每个转速都少三成。${other < 0.03 ? "转得快时，车和装了限制器的几乎一样有劲" : dyno < BITE ? "转得慢时也一样少，慢弯出来车就没劲" : "转得越慢，车比装了限制器的越吃亏"}。`;
    if (less < SAME) return "转得慢，小孔也够用，功率和没动过几乎一样。慢弯出来，车照样有劲。";
    return `小孔过不了更多空气，功率压平，比没动过少${about(less)}。再转快也没有更多，直道上车加速变慢。`;
  },
};

/** 小模型里两种办法亏得一样多的直道 m，和差多少秒以内算几乎一样 */
export const EVEN = evenLength(55), CLOSE = 0.01;
export const cost = (straight: number) => { const leg = { radius: 55, straight }, power = costOf(WAYS.power, leg), ballast = costOf(WAYS.ballast, leg); return { power, ballast, by: power.all - ballast.all }; };
const trade: Trial<Hands> = {
  presets: [{ name: "原始 1000 m", set: { straight: start.straight } }, { name: "短 300 m", set: { straight: 300 } }, { name: `一样亏 ${Math.round(EVEN / 10) * 10} m`, set: { straight: Math.round(EVEN / 10) * 10 } }, { name: "很长 1500 m", set: { straight: 1500 } }],
  tell: ({ straight }) => {
    const { by } = cost(straight), gap = `约 ${Math.abs(by).toFixed(2)} 秒`;
    if (Math.abs(by) < CLOSE) return "直道正好在分界附近。减功率还是加配重，车慢得几乎一样多。";
    return by < 0 ? `直道比分界短，功率多半用不完。减功率的车少慢${gap}。` : `直道比分界长，空气专找功率小的车。加配重的车少慢${gap}。`;
  },
};
export const trials = { pull, top, edge, bench, trade };
