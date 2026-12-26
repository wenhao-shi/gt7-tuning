import type { Trial } from "../../chapter.ts";
import { band, peakRpm, powerAt, REDLINE } from "../power/index.ts";
import { bestEven, hole, late, spreadCost, STEP, STRAIGHT, tipOf, toothOf } from "./lines.ts";
import { boxOf, EXIT, lostBy, SAFE, pick, run, spread, STEEL, STOCK_BOX, TOP, TOPS } from "./model.ts";
import { start, type Hands } from "./start.ts";

/** 秒数在句子里说到多细：零点几秒的说一位，再小的说两位 */
const about = (t: number) => (t >= 0.095 ? `约 ${t.toFixed(1)} 秒` : `约 ${Math.max(0.01, t).toFixed(2)} 秒`);
const rough = (rpm: number) => `${Math.round(rpm / 100) * 100} 转`;
/** 差得这么少就算没差，秒 */
export const TINY = 0.005;

const box: Trial<Hands> = {
  presets: [{ name: "原始 80", set: { v: 80 } }, { name: "很慢 40", set: { v: 40 } }, { name: "刚换挡 130", set: { v: 130 } }, { name: "很快 250", set: { v: 250 } }],
  tell: ({ v }) => {
    const { gear, rpm, share } = pick(STOCK_BOX, v), [lo, hi] = band(0.95), where = rpm < lo ? (gear ? "比好用的一段低一点" : "还没进好用的一段") : rpm > hi ? "刚转过好用的一段" : "在好用的一段里";
    return `${gear + 1} 挡在传力，发动机约 ${Math.round(rpm / 10) * 10} 转，${where}，功率是最大的 ${Math.floor(share * 100)}%。${gear ? "车比原来快，推得就轻。" : rpm < lo ? "车推得还不够狠。" : "车推得很有劲。"}`;
  },
};

const six: Trial<Hands> = {
  presets: [{ name: "原始 3.15", set: { ratio: 3.15 } }, { name: "最短 3.70", set: { ratio: 3.7 } }, { name: "调长 2.60", set: { ratio: 2.6 } }, { name: "长得像 3 挡", set: { ratio: 1.85 } }],
  tell: ({ ratio }) => {
    const tip = tipOf(ratio).toFixed(0), by = ratio / start.ratio;
    if (ratio === start.ratio) return `这个挡在低车速最有劲，到 ${tip} km/h 就顶到红线。`;
    if (Math.abs(by - 1) < 0.02) return "曲线几乎没动，车也几乎没变。";
    return by > 1 ? `曲线变高变窄，往左挪：慢的时候推得更狠，到 ${tip} km/h 就得换挡。` : `曲线变矮变宽，往右挪：能一直用到 ${tip} km/h，慢的时候车没那么有劲。`;
  },
};

/** 2 挡换到 3 挡，功率一下子多多少 W（负的是少） */
export const jump = (rpm: number) => powerAt(rpm / STEP) - powerAt(rpm);
const shift: Trial<Hands> = {
  presets: [{ name: `算出来的 ${start.rpm}`, set: { rpm: start.rpm } }, { name: `最高点 ${peakRpm()}`, set: { rpm: peakRpm() } }, { name: "太早 6000", set: { rpm: 6000 } }, { name: `拉到红线 ${REDLINE}`, set: { rpm: REDLINE } }],
  tell: ({ rpm }) => {
    const cost = late(rpm), kw = Math.round(Math.abs(jump(rpm)) / 1e4) * 10, pay = `每次都这样，100 到 200 km/h 慢${about(cost)}`;
    if (rpm === start.rpm) return "换挡前后功率一样大。再早再晚，车都加速得慢一点。";
    if (cost < 0.01) return `比最好的换挡点${rpm < start.rpm ? "早" : "晚"}一点点，换过去功率只差约 ${Math.max(1, Math.round(Math.abs(jump(rpm)) / 1e3))} kW。车的加速几乎没变。`;
    return rpm < start.rpm ? `换早了，功率一下少约 ${kw} kW。${pay}。` : `换晚了，2 挡越转越没劲。${pay}。`;
  },
};

const steps: Trial<Hands> = {
  presets: [{ name: "倍数一样", set: { even: 0 } }, { name: "车速差一样", set: { even: 1 } }, { name: "低挡拉太开", set: { even: 3 } }],
  tell: ({ even }) => {
    const cost = spreadCost(even), low = Math.round(hole(spread(even), 0).short * 100), top = bestEven();
    if (even === 0) return "五个缺口一样深。高速加速慢，车在那里白白多花时间。";
    const how = Math.abs(cost) < TINY ? "和原来几乎一样快" : cost < 0 ? `比原来快${about(-cost)}` : `反而比原来慢${about(cost)}`;
    if (even < top - 0.45) return `高速的缺口变浅了，还可以再浅。100 到 250 km/h ${how}。`;
    if (even <= top + 0.45) return `高速的缺口浅了，正好在最好的一带。100 到 250 km/h ${how}。`;
    return `过头了，1 挡换 2 挡掉进 ${low}% 的坑。100 到 250 km/h ${how}。`;
  },
};

/** 直道上哪一格最快 */
export const bestTop = () => { const l = lostBy(STRAIGHT); return TOPS[l.indexOf(Math.min(...l))]!; };
const final: Trial<Hands> = {
  presets: [{ name: `原始 ${TOP}`, set: { top: TOP } }, { name: "太低 220", set: { top: 220 } }, { name: "低一点 250", set: { top: 250 } }, { name: "刚够 270", set: { top: 270 } }, { name: "最高 340", set: { top: 340 } }],
  tell: ({ top }) => {
    const lost = lostBy(STRAIGHT)[TOPS.indexOf(top)]!, { rpm } = run(boxOf(top), STRAIGHT, undefined, EXIT), pay = lost < TINY ? "车几乎一点没慢" : `车只慢${about(lost)}`;
    if (top === TOP) return `末端 6 挡约 ${rough(rpm)}，刚过功率最高点。车一路都有劲。`;
    if (rpm > REDLINE * 0.999) return `定低了，直道没跑完，6 挡就顶到红线。车后面只能匀速，慢${about(lost)}。`;
    if (top < bestTop()) return `偏低，末端约 ${rough(rpm)}，还没撞红线。${pay}。`;
    return rpm < peakRpm() ? `定高了，末端才 ${rough(rpm)}，没到功率最高点。${pay}。` : `偏高一点，末端约 ${rough(rpm)}，还在功率最高点附近。${pay}。`;
  },
};

const tooth: Trial<Hands> = {
  presets: [{ name: "原始 1 挡", set: { gear: 1, gap: 72, wide: 20 } }, { name: "换成 6 挡", set: { gear: 6, gap: 72, wide: 20 } }, { name: "两轴拉开", set: { gear: 1, gap: 110, wide: 20 } }, { name: "只加宽", set: { gear: 1, gap: 72, wide: 36 } }, { name: "拉开又加宽", set: { gear: 1, gap: 110, wide: 36 } }, { name: "留出余量", set: { gear: 1, gap: 120, wide: 40 } }],
  tell: (h) => {
    const x = toothOf(h).stress, was = toothOf(start).stress, over = x / STEEL, times = over.toFixed(over < 1.95 ? 1 : 0), spare = Math.floor((1 / over - 1) * 100);
    const end = over > 1.05 ? `是好钢上限的约 ${times} 倍。这个挡${over > 1.95 ? "远远" : ""}不够结实。` : spare < 1 ? "刚到好钢的上限，没有余量。这个挡不够结实。" : over > 1 / SAFE ? `没到好钢的上限，可是只留了 ${spare}% 的余量，手册要两成。这个挡还不够结实。` : "离好钢的上限还有两成以上的余量。没有算过载，照这样估，这个挡够结实。";
    if (h.gear === start.gear && h.gap === start.gap && h.wide === start.wide) return `齿又小又细，齿根应力约是好钢上限的 ${times} 倍。1 挡远远不够结实。`;
    const how = Math.abs(x / was - 1) < 0.03 ? "齿根应力几乎没变" : x < was ? "齿根应力比原来小" : "齿根应力比原来大";
    return `${how}，${end}`;
  },
};
export const trials = { box, six, shift, steps, final, tooth };
