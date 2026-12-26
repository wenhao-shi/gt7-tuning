import type { Trial } from "../../chapter.ts";
import { RADIUS } from "../../model/reference.ts";
import { target } from "../whole/index.ts";
import { lag, left, matrix, roots, smallEdge, speedAt, stiff, topOf, UNSEEN } from "./model.ts";
import { ASK, FLOOR, HELD, REST, start, type Hands } from "./start.ts";

/** 车头转到九成：几秒，这段时间车走了几米。v 是 m/s */
export const nineTenths = (v: number) => { const s = Math.LN10 * lag(v); return { s, way: s * v }; };
/** 几倍。离 1 很近时多写一位，不然看不出变了 */
const times = (k: number) => `${Number(k.toFixed(Math.abs(k - 1) < 0.15 ? 2 : 1))} 倍`;
const turnin: Trial<Hands> = {
  presets: [100, 120, 150, 180, 200].map((speed, i) => ({ name: i ? `${speed} km/h` : "原始 100 km/h", set: { speed } })),
  tell: ({ speed }) => {
    const { s, way } = nineTenths(speed / 3.6), k = speed / start.speed, road = `车已经往前走了约 ${Math.round(way)} 米`;
    if (k === 1) return `车头要约 ${s.toFixed(1)} 秒才转到九成，${road}。这一段里，车几乎还在直着走。`;
    return k > 1 ? `车头转到九成的时间是原来的 ${times(k)}，走过的路是 ${times(k * k)}，约 ${Math.round(way)} 米。越快的弯，方向要越早打。` : `车头转到九成的时间是原来的 ${times(k)}，走过的路是 ${times(k * k)}，约 ${Math.round(way)} 米。慢弯里，方向可以晚一点打。`;
  },
};

/** λ 离平衡点这么近，就当作两根轴一起用满 */
export const EVEN = 0.004;
/** 这个 λ 时，哪一头先用满 */
export const firstOf = (lam: number) => (Math.abs(lam - target()) < EVEN ? "both" : lam < target() ? "rear" : "front");
const WHO = { both: "两根轴一起用满", rear: "后轴先用满", front: "前轴先用满" }, gap = (part: number) => `${(part * 100).toFixed(part < 0.0095 ? 1 : 0)}%`;
/** edge 里实际摆着的 g：开不到那么多时，停在极限跟前，差 0.002 g */
export const reached = (lam: number, n: number) => Math.min(n, topOf(lam) - 0.002);
const edge: Trial<Hands> = {
  presets: [
    { name: "原始 0.51，1.30 g", set: { lam: start.lam, n: start.n } }, { name: "前轴少分 0.46", set: { ...ASK } }, { name: "0.46，只开到 1.00 g", set: { lam: ASK.lam, n: 1 } }, { name: "前轴多分 0.56", set: { lam: 0.56, n: start.n } },
  ],
  tell: ({ lam, n }) => {
    const top = topOf(lam), at = smallEdge(lam, RADIUS), who = WHO[firstOf(lam)], held = `查到离极限 ${gap(UNSEEN)} 的地方，碰歪了都会自己回来。`;
    if (n > reached(lam, n)) return `${who}，这辆车到不了这么多 g，停在极限跟前。${at === null ? held : `从约 ${at.toFixed(2)} g 起，碰歪了就要车手去修。`}`;
    if (at === null) return firstOf(lam) === "both" ? `前后轴几乎一起变软。${held}` : `前轴比后轴先软，极限是 ${top.toFixed(2)} g。${held}`;
    if (n < at) return `后轴还够硬，碰歪了会自己回来。再快到约 ${at.toFixed(2)} g 就不会了，那时离极限还有 ${gap(1 - at / top)}。`;
    return `后轴已经太软，碰歪了不再自己回来，要车手去修。可是离极限还有 ${gap(1 - n / top)}，抓地并没有用完。`;
  },
};

/** 三秒以后剩几成 */
export const rest = (share: number, radius: number) => left(share, radius, 3);
/** 三秒以后超过一这么多，才说它变大了；没到的，是先小了一些再变大 */
export const STILL = 0.05;
/** 方向不动，偏差最后是不是越来越大。看的是特征值，不是三秒那一刻：有时它先小下去，再反过来变大 */
export const grows = (share: number, radius: number) => roots(matrix(stiff(share, HELD), speedAt(HELD, radius)))[0].re > 0;
const poke: Trial<Hands> = {
  presets: [
    { name: "原始 55 m", set: { share: ASK.lam, radius: RADIUS } }, { name: "同一辆车，130 m", set: { share: ASK.lam, radius: 130 } }, { name: "130 m，前轴多分一点", set: { share: 0.515, radius: 130 } }, { name: "130 m，前轴多分很多", set: { share: 0.56, radius: 130 } },
  ],
  tell: ({ share, radius }) => {
    const x = rest(share, radius), size = Math.abs(x), part = Math.round(size * 100), low = topOf(share) < FLOOR;
    if (grows(share, radius)) return size > 1 + STILL ? `碰歪的那一点越来越大，三秒以后是原来的${x > 20 ? "二十倍以上" : ` ${x.toFixed(1)} 倍`}。方向不动，车回不来，要车手去修。` : `碰歪的那一点先小了一些，三秒时是 ${part}%，再往后会越来越大。方向不动，车回不来，要车手去修。`;
    if (size > REST) return `碰歪的那一点在慢慢消失，三秒以后还剩 ${part}%。方向不动，车也会自己回来，只是慢。`;
    return `碰歪的那一点三秒以内就没有了，车自己回来。${!low ? "极限也几乎没有少。" : `可是${share < target() ? "后轴先用满" : "前轴先用满，车头会先推出去"}，极限只有 ${topOf(share).toFixed(2)} g。`}`;
  },
};
export const trials = { turnin, edge, poke };
