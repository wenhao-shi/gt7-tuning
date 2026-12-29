import type { Trial } from "../../chapter.ts";
import { pct, radian, share } from "../../kit/format.ts";
import { both } from "./bristle.ts";
import { wheels } from "./drive.ts";
import { INNER_MOST } from "./inner.ts";
import { sideLeft } from "./model.ts";
import { coasting, ends, moment, need, spare, stairs } from "./tilt.ts";
import { PUSH_MAX, start, type Hands } from "./start.ts";

/** circle：现在用到哪里。x、y、use 都是最大值的几成，left 是侧面最多还剩几成；edge 是碰到圆边 */
export function onCircle({ alpha, push }: Pick<Hands, "alpha" | "push">) {
  const x = Math.min(1, push / INNER_MOST), f = both(radian(alpha), x);
  return { x, y: f.y, use: f.use, slide: f.slide, left: sideLeft(1, x), edge: f.use > 0.995 };
}
const circle: Trial<Hands> = {
  presets: [
    { name: "原始 不推", set: { alpha: 8, push: 0 } }, { name: "推一点", set: { alpha: 8, push: 600 } }, { name: "侧面少一成", set: { alpha: 8, push: 1297 } },
    { name: "全拿去推", set: { alpha: 8, push: PUSH_MAX } }, { name: "斜得少", set: { alpha: 3, push: 1297 } },
  ],
  tell: (h) => {
    const { x, y, use, left, edge } = onCircle(h);
    if (!edge) return `${h.push ? `推用掉 ${share(x)}，拐弯用掉 ${share(y)}，合起来` : "没有推，拐弯"}用掉 ${share(use)}，没到圆边。${use > 0.9 ? "车尾的余量不多了。" : "车尾还有余量。"}`;
    if (!h.push) return "抓地全拿来拐弯，车尾抓得最牢。再要往前推，就得从侧面扣。";
    const end = left > 0.97 ? "几乎是白送的，车尾照样抓得住。" : left > 0.65 ? "再推就亏得越来越快，车尾更容易甩。" : left > 0.02 ? "侧面亏掉一大截，车尾很容易甩出去。" : "它不能再帮着拐弯，车尾会甩出去。";
    return `推掉这个后轮的 ${share(x)}，侧面最多还剩 ${share(left)}。${end}`;
  },
};

/** steady：匀速要推多少，后轴的侧面因此少了几成 */
export function cruise(n: number) {
  const w = wheels(n), { ri, ro } = w.most;
  return { ...w, lost: 1 - (sideLeft(ri, w.P / 2) + sideLeft(ro, w.P / 2)) / (ri + ro) };
}
const few = (x: number) => (x < 0.01 ? "不到 1%" : ` ${share(x)}`);
const steady: Trial<Hands> = {
  presets: [{ name: "原始 1.0 g", set: { n: 1 } }, { name: "慢慢开 0.6 g", set: { n: 0.6 } }, { name: "多三成 1.3 g", set: { n: 1.3 } }, { name: "贴着极限", set: { n: 1.345 } }],
  tell: ({ n }) => {
    const now = cruise(n), was = cruise(start.n), by = n / start.n - 1, times = now.P / was.P;
    if (Math.abs(by) < 1e-9) return `快慢不变，后轮也一直在推。推力还小，后轴的侧面只少了${few(now.lost)}，车尾抓得住。`;
    const end = Math.max(now.useF, now.useR) > 0.98 ? "前后都快用满，再快一点就要滑出去。" : `后轴的侧面因此少了${few(now.lost)}，${now.useR > 0.9 ? "车尾的余量不多了。" : "车尾还有余量。"}`;
    return `横向${by > 0 ? "多" : "少"} ${share(Math.abs(by))}，要推的约是原来的 ${+times.toFixed(1)} 倍。${end}`;
  },
};

/** slant：这个弯、这种轮胎，开到极限时车头和前轮斜多少，两步各让平衡走多远 */
export function slanted({ radius, soft }: Pick<Hands, "radius" | "soft">) {
  const full = radian(soft), { f, r } = ends({ radius, full }), { nose, steer } = moment(f, "f", { radius, full });
  return { f, r, nose, steer, ...stairs({ radius, full }) };
}
const slant: Trial<Hands> = {
  presets: [
    { name: "原始 中速弯", set: { radius: start.radius, soft: 8 } }, { name: "慢弯", set: { radius: 20, soft: 8 } }, { name: "快弯", set: { radius: 130, soft: 8 } },
    { name: "轮胎更硬", set: { radius: start.radius, soft: 5 } }, { name: "又急又硬", set: { radius: 20, soft: 5 } },
  ],
  tell: ({ radius, soft }) => {
    const now = slanted({ radius, soft }), was = slanted(start), by = now.all - was.all, more = Math.abs(by) < 0.002 ? "和原来几乎一样" : `推头比原来${by > 0 ? "更重" : "轻一点"}`;
    const bend = radius === start.radius ? "" : radius < start.radius ? "弯更急，前轮打得更多，外侧前轮拽得更狠" : "弯更缓，车头斜得更多，载荷往后轮搬得更多", out = now.nose < 0 ? "，车头还朝着弯外" : "", tyre = soft === start.soft ? "" : soft < start.soft ? "轮胎更硬，车头斜得更少" : "轮胎更软，车头斜得更多";
    if (!bend && !tyre) return "后轮推车让后轴先软，斜着的车头和前轮又让前轴更快用满。加起来，车头先滑。";
    return `${bend && tyre ? `${bend.split("，").slice(0, 1)}，${tyre.split("，")[0]}${out}` : bend || tyre}。车头还是先滑，平衡 ${pct(now.all)}，${more}。`;
  },
};

/** throttle：两根轴各用掉几成，先不够用的是哪一根。spin 是内侧后轮连推力都给不出，这时后轴用掉几成说不出来 */
export function pressed({ ax, nx }: Pick<Hands, "ax" | "nx">) {
  const { front: f, rear: r, spin } = need(nx, ax), end = spin > 1 ? "spin" : r >= f ? "r" : "f", most = Math.max(f, r, spin);
  return { f, r, end, most, state: most > 1 ? "over" : most > 0.985 ? "full" : "spare" } as const;
}
/** 横向不变，油门一点点加上去，先不够用的是哪一头。两根轴贴得很近时，它和现在用得多的不一定是同一根 */
export const next = ({ nx }: Pick<Hands, "nx">) => (spare(nx, "front") < spare(nx) ? "f" : "r");
/** 横向不变，油门全松、只靠拖拽慢下来，两根轴撑不撑得住 */
export const coasts = ({ nx }: Pick<Hands, "nx">) => { const { front, rear } = need(nx, coasting(nx)); return Math.max(front, rear) <= 1; };
const throttle: Trial<Hands> = {
  presets: [
    { name: "原始 匀速", set: { nx: 1.23, ax: 0 } }, { name: "刚好用满", set: { nx: 1.23, ax: 0.2 } }, { name: "给多了", set: { nx: 1.23, ax: 0.3 } },
    { name: "再回点方向", set: { nx: 1.165, ax: 0.3 } }, { name: "油门太狠", set: { nx: 1.165, ax: 0.45 } }, { name: "方向太满", set: { nx: 1.31, ax: 0 } },
  ],
  tell: (h) => {
    const { f, r, end: now, most, state } = pressed(h), end = state === "full" ? next(h) : now, [a, slip] = end === "r" ? ["后", "车尾往外甩"] : ["前", "车头往外推"];
    if (state === "spare") return `前轴用掉 ${share(f)}，后轴用掉 ${share(r)}，都还有余量。车稳稳地走在线上${pressed({ nx: h.nx, ax: h.ax + 0.02 }).most < 1 ? "，还能再加一点油门" : ""}。`;
    if (state === "full") return `${Math.min(f, r) > 0.985 ? "两根轴都" : `${now === "r" ? "后" : "前"}轴`}差不多用满了。再加油门，先是${slip}。`;
    // 匀速撑得住，收一点就够；匀速撑不住，再看油门全松、车慢下来的时候撑不撑得住
    const so = h.nx <= Math.min(ends().f, ends().r) ? "收一点油门，或者再回一点方向。" : coasts(h) ? "匀速也不够：把油门松开，或者先少拐一点。" : "油门全松也不够，得先少拐一点。";
    if (end === "spin") return `内侧后轮全拿来推也不够，只会空转，车加不了这么快。${so}`;
    return `${a}轴要出的，比能出的${most > 2 ? "多一倍还不止" : most < 1.0005 ? "只多一点点" : `多 ${share(most - 1, most < 1.01 ? 1 : 0)}`}，${slip}。${so}`;
  },
};
export const trials = { circle, steady, slant, throttle };
