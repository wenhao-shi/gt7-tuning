import type { Trial } from "../../chapter.ts";
import { calm, ceiling, FRONT, lab, MEAN, meanOf, OWN, overshoot, ratios, solved, VALVE, type Valve } from "./model.ts";
import { brief, once } from "../../kit/format.ts";
import { drop } from "./ride.ts";
import { bothNow, type Hands } from "./start.ts";

/** 一个质量，这么多阻尼，几毫秒停稳 */
export const stopsAt = (percent: number) => Math.round(calm(percent / 100, OWN) * 1000);
/** 差这么几毫秒以内，就是几乎一样 */
export const SAME = 8;
const settle: Trial<Hands> = {
  presets: [{ name: "原始", set: { percent: MEAN } }, { name: "很软 25%", set: { percent: 25 } }, { name: "最快 70%", set: { percent: 70 } }, { name: "不来回 100%", set: { percent: 100 } }, { name: "很硬 150%", set: { percent: 150 } }],
  tell: ({ percent }) => {
    const past = brief(overshoot(percent / 100)), late = stopsAt(percent) - stopsAt(MEAN);
    const when = Math.abs(late) <= SAME ? "和原来几乎同时停稳" : `比原来${late > 0 ? "晚" : "早"} ${Math.abs(late) < 100 ? Math.abs(late) : `约 ${Math.round(Math.abs(late) / 10) * 10}`} 毫秒停稳`;
    if (percent === MEAN) return `车身冲过头 ${past}，刚刚出了 ±5% 的边，还得等它回来。再多一点点阻尼，就能停得最快。`;
    if (percent < solved) return percent < MEAN ? `阻尼小了，车身冲过头 ${past}，要等它晃回来。${when}，再小晃得更厉害。` : `车身还是刚刚冲出 ±5% 的边，要等它回来。${when}。`;
    if (percent < 100) return `车身只冲过头 ${past}，没有出 ±5% 的边，不用等它回来。${when}，再硬就爬得更慢。`;
    return `车身一点都不冲过头，可是最后一段爬得慢。${when}，再硬还要慢。`;
  },
};

/** 车身那种晃，阻尼比最高的地方 */
export const top = once(() => ceiling(FRONT));
/** 压下去松手，车身弹起来以后又沉下去的那一次。都是秒：from 弹到最高、不再高过停稳的位置，at 沉到最深，to 又回到停稳的位置 */
export function sink(percent: number) {
  const { z } = drop(FRONT, percent); let i = 1; while (z[i + 1]! >= z[i]!) i++;
  let from = i; while (z[from]! > 0) from++;
  i = from; while (z[i + 1]! <= z[i]!) i++;
  let to = i; while (to < z.length - 1 && z[to]! < 0) to++;
  return { from: from / 1000, at: i / 1000, to: to / 1000, deep: -z[i]! };
}
/** 沉到停稳的位置以下几成（压下去的是 1） */
export const dip = (percent: number) => sink(percent).deep;
/** 离顶这么近，就算在顶上 */
export const NEAR = 0.0125;
const lock: Trial<Hands> = {
  presets: [{ name: "原始", set: { both: MEAN } }, { name: "很软 20%", set: { both: 20 } }, { name: "到顶 77%", set: { both: 77 } }, { name: "加倍 138%", set: { both: 138 } }, { name: "最硬 150%", set: { both: 150 } }],
  tell: (h) => {
    const percent = bothNow(h), { body, wheel } = ratios(FRONT, percent), back = `弹起来以后又沉下去 ${Math.round(dip(percent) * 100)}%`;
    if (percent === MEAN) return `离顶只差一点，车身${back}。再加阻尼，也浅不了多少。`;
    if (body > top().body - NEAR) return `就在顶上，车身${back}，和原来差不多。再往硬里加，反而沉得更深。`;
    if (percent < top().at) return `阻尼不够，车身${back}${wheel < 1 ? "，车轮也跟着跳" : ""}。往硬里加，还能沉得更浅。`;
    return `过了顶：减振器把车身和车轮绑在一起，两个一起在轮胎上弹。${back}，越硬沉得越深。`;
  },
};

/** split 要同时成立的几件事 */
export const LIMIT = 0.29, SLACK = 0.003;
export function standing(v: Valve) {
  const kerb = lab(v, "kerb"), rough = lab(v, "rough"), was = lab(VALVE, "rough"), more = [1, 3].map((i) => rough.variation[i as 1 | 3] - was.variation[i as 1 | 3]);
  return { kerb: kerb.variation[1], air: [kerb.airborne[1], kerb.airborne[3]] as const, rough: more, holds: { kerb: kerb.variation[1] <= LIMIT, air: kerb.airborne[1] + kerb.airborne[3] === 0, front: more[0]! <= SLACK, rear: more[1]! <= SLACK } };
}
/** 差这么多以内，就是几乎没变 */
export const STILL = 0.003;
const split: Trial<Hands> = {
  presets: [{ name: "原始", set: { valve: VALVE } }, { name: "只减压缩", set: { valve: { bump: 20, rebound: 90 } } }, { name: "都加硬", set: { valve: { bump: 90, rebound: 90 } } }, { name: "压缩换给回弹", set: { valve: { bump: 30, rebound: 105 } } }, { name: "反过来装", set: { valve: { bump: 90, rebound: 45 } } }],
  tell: ({ valve }) => {
    if (valve.bump === VALVE.bump && valve.rebound === VALVE.rebound) return "回弹是压缩的两倍。压上路肩时右前轮还跳得厉害，粗糙路面上抓地已经不错。";
    const { kerb, air, rough } = standing(valve), was = lab(VALVE, "kerb").variation[1], mean = meanOf(valve) - MEAN, by = kerb - was, worst = Math.max(...rough), best = Math.min(...rough);
    const did = `平均${mean ? (mean > 0 ? "变大" : "变小") : "没变"}，压缩${valve.bump === VALVE.bump ? "没变" : valve.bump > VALVE.bump ? "更硬" : "更软"}`;
    const first = Math.abs(by) <= STILL ? "压上路肩，右前轮几乎没变" : by < 0 ? "压上路肩，右前轮贴得更稳" : "压上路肩，右前轮跳得更厉害";
    const lift = air[0] && air[1] ? "右侧两个轮子都离了地" : air[0] ? "右前轮离了地" : air[1] ? "右后轮离了地" : "";
    const then = worst > STILL ? "粗糙路面上抓地变差" : best < -STILL ? "粗糙路面上抓地更稳" : "粗糙路面上几乎没变";
    return `${did}：${first}${lift && `，但是${lift}`}。${then}。`;
  },
};
export const trials = { settle, lock, split };
