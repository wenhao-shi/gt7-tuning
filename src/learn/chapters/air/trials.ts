import type { Trial } from "../../chapter.ts";
import { share } from "../../kit/format.ts";
import { bestGap, narrowing } from "./floor.ts";
import { gripTimes, loadTimes, pressed, relative, standing, STOCK, top } from "./model.ts";
import { start, type Hands } from "./start.ts";

/** 缝高 mm 时，车底吸得有多紧，最紧时是 1。吸的是比大气压低的那一份，所以空气不比车快时就是 0 */
export const suck = (mm: number) => Math.max(0, narrowing(mm / 1000) - 1) / (narrowing(bestGap()) - 1);
/** 差最紧的这么多以内，就算在最好的高度附近 */
export const NEAR = 0.05;
const about = (x: number) => `约 ${share(Math.round(x * 20) / 20)}`;
const throat: Trial<Hands> = {
  presets: [{ name: `原始 ${start.gap}`, set: { gap: start.gap } }, { name: "最好 39", set: { gap: 39 } }, { name: "太低 15", set: { gap: 15 } }, { name: "太高 100", set: { gap: 100 } }],
  tell: ({ gap }) => {
    const now = suck(gap), low = gap < bestGap() * 1000;
    if (now > 1 - NEAR) return "就在最好的高度附近，车底的空气跑得最快。车被吸得最紧，轮子压得最重。";
    if (low) return `比最好的低：摩擦拖住了空气，吸力只有最紧时的${about(now)}。再往下，轮子压得更轻。`;
    return `比最好的高：缝宽，空气不用挤，吸力只有最紧时的${about(now)}。往下降，轮子才压得更重。`;
  },
};

const sum = (v: number) => { const Z = pressed(STOCK, v); return Z.f + Z.r; };
/** 几倍只说个大概 */
const rough = (x: number) => (x < 0.095 ? "不到 0.1" : x < 10 ? `约 ${x.toFixed(1)}` : `约 ${Math.round(x)}`);
const press: Trial<Hands> = {
  presets: [{ name: `原始 ${start.speed}`, set: { speed: start.speed } }, { name: "停着", set: { speed: 0 } }, { name: "加倍 200", set: { speed: 200 } }, { name: "快到顶 270", set: { speed: 270 } }],
  tell: ({ speed }) => {
    if (!speed) return "没有风，空气一点也不压。抓地全靠车自己的重量。";
    const Z = pressed(STOCK, speed), more = share(gripTimes(Z) - 1), load = share(loadTimes(Z) - 1), end = `后轴按自己的重量算，多得的是前轴的约 ${relative(STOCK, speed).toFixed(1)} 倍：车尾占的便宜更大`;
    if (speed === start.speed) return `空气压的是车重的 ${load}，抓地多了 ${more}。${end}。`;
    return `车速是原来的 ${+(speed / start.speed).toFixed(2)} 倍，空气压的是原来的${rough(sum(speed) / sum(start.speed))} 倍，抓地比没有风多 ${more}。${end}。`;
  },
};

/** 差这么多以内，就说几乎没变：极限按几成算，车速按 km/h，平衡按几成 */
export const STILL = { limit: 0.005, top: 1, balance: 0.01 };
const split: Trial<Hands> = {
  presets: [
    { name: "原始", set: { front: STOCK.f, rear: STOCK.r } }, { name: "只加前 122", set: { front: 122, rear: 100 } }, { name: "只减前 60", set: { front: 60, rear: 100 } },
    { name: "只加后 140", set: { front: 100, rear: 140 } }, { name: "都做到", set: { front: 80, rear: 120 } },
  ],
  tell: ({ front, rear }) => {
    const w = { f: front, r: rear }, { apart, holds, fast, limit, was, top: speed } = standing(w), first = fast < -STILL.balance ? "快弯里车尾先滑" : fast > STILL.balance ? "快弯里车头先滑" : "快弯里两头差不多一起滑";
    const way = holds.apart ? "快弯和中速弯的平衡几乎一样" : apart < 0 ? "弯越快越往甩尾走" : "弯越快越往推头走";
    if (front === STOCK.f && rear === STOCK.r) return `${way}，${first}。这就是要修的毛病。`;
    const by = limit / was - 1, more = speed - top(STOCK), corner = Math.abs(by) <= STILL.limit ? "快弯能开多快几乎没变" : by > 0 ? "快弯能开得更快" : "快弯只能开得更慢", line = Math.abs(more) < STILL.top ? "直道几乎一样快" : `直道${more > 0 ? "快" : "慢"}约 ${Math.round(Math.abs(more))} km/h`;
    return `${way}，${first}。${corner}，${line}。`;
  },
};
export const trials = { throat, press, split };
