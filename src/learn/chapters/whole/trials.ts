import type { Trial } from "../../chapter.ts";
import { brief, radian, share } from "../../kit/format.ts";
import { balance, limits, plain } from "../../model/car.ts";
import { G, REF, TYRE } from "../../model/reference.ts";
import { axleGrip, grip, slipUse } from "../../model/tyre.ts";
import { need } from "./bend.ts";
import { shareNow, start, target, type Hands } from "./start.ts";

const Wf = REF.mass * G * REF.frontWeight, even = axleGrip(TYRE, Wf, 0);
/** 怎么分都超不过的极限：两根轴一起用满时几个 g */
export const best = () => Math.min(...Object.values(limits(plain(REF, target()))));
/** 前轴亏掉几成 */
export const lost = (delta: number) => 1 - axleGrip(TYRE, Wf, delta) / even;
/** 写成一位小数是 0.0% */
const FLAT = 0.0005;
/** 先用满的是哪根轴，在几个 g；B 和式子里的一样，拿后轴的极限和前轴的比；even 是两根轴一起用满 */
export function first(lam: number) {
  const at = limits(plain(REF, lam)), end = at.f < at.r ? "f" : "r", B = balance(at);
  return { end, g: at[end], other: at[end === "f" ? "r" : "f"], B, even: Math.abs(B) < FLAT } as const;
}

const turning: Trial<Hands> = {
  presets: [{ name: "原始 60", set: { speed: 60 } }, { name: "慢一点 45", set: { speed: 45 } }, { name: "快一成 66", set: { speed: 66 } }, { name: "快到 100", set: { speed: 100 } }],
  tell: ({ speed }) => {
    const n = need(speed), by = speed / start.speed - 1, more = n / need(start.speed) - 1;
    const end = n > best() ? `超过了这辆车最多能给的 ${best().toFixed(2)}，总有一头会滑出去。` : n > 1.2 ? "快到顶了，再快一点就有一头要滑。" : by > 0 ? "地面还给得起，车还拐得过去。" : "地面给得起，车稳稳地拐过去。";
    return by ? `车速${by > 0 ? "快" : "慢"} ${share(Math.abs(by))}，要的侧向力${more >= 1 ? `变成 ${(1 + more).toFixed(1)} 倍` : `${by > 0 ? "多" : "少"} ${share(Math.abs(more))}`}。${end}` : `四块接地面平均要出自己压着的力的 ${share(n)}。${end}`;
  },
};
const slip: Trial<Hands> = {
  presets: [{ name: "原始 1°", set: { alpha: 1, load: 3500 } }, { name: "用掉九成", set: { alpha: 4.3, load: 3500 } }, { name: "整块在滑", set: { alpha: 9, load: 3500 } }, { name: "压重一倍", set: { alpha: 1, load: 7000 } }, { name: "又重又斜", set: { alpha: 4.3, load: 7000 } }],
  tell: ({ alpha, load }) => {
    const u = slipUse(TYRE, radian(alpha)), w = load / start.load - 1, g = grip(TYRE, load) / grip(TYRE, start.load) - 1;
    const heavy = w ? `压${w > 0 ? "重" : "轻"} ${share(Math.abs(w))}，最多能出的力只${w > 0 ? "多" : "少"} ${share(Math.abs(g))}。` : "";
    if (!alpha) return `${heavy}轮子朝哪边就往哪边走，没有侧向力，车不拐弯。`;
    if (radian(alpha) >= TYRE.full) return `${heavy}整块都在滑，力到顶了：方向再多打，车也不多拐。`;
    return u >= 0.9 ? `${heavy}已经用掉 ${share(u)}，曲线快平了：方向再多打，车几乎不多拐。` : `${heavy}用掉了最大侧向力的 ${share(u)}：方向再多打一点，力还会涨，车还听话。`;
  },
};
/** 几倍只说个大概：整倍数照写，别的留一位小数，过了十倍只说十几倍多。太小的不写成 0 倍 */
const times = (x: number) => { const near = +x.toFixed(1), exact = Math.abs(x - near) < 1e-9; return x < 0.05 ? "不到 0.1 倍" : x > 10 ? `${["十", "十一"][Math.floor(x) - 10]}倍多` : `${exact ? "" : "约"} ${near} 倍`; };
const load: Trial<Hands> = {
  presets: [{ name: "原始 1000", set: { delta: 1000 } }, { name: "压得一样", set: { delta: 0 } }, { name: "差两倍", set: { delta: 2000 } }, { name: "快离地", set: { delta: 3390 } }],
  tell: ({ delta }) => {
    const x = brief(lost(delta)), k = delta / start.delta;
    if (!delta) return "左右压得一样重，前轴一点不亏，车头最晚滑。";
    if (k === 1) return `外侧轮多出的力，补不上内侧轮少掉的。前轴亏了 ${x} 的抓地，车头会早一点滑。`;
    if (Math.abs(k - 1) < 0.049) return `左右差和原来几乎一样，前轴还是亏 ${x}。车头比原来${k > 1 ? "早" : "晚"}一点点滑。`;
    return `左右差变成原来的${times(k)}，亏的变成${times(k * k)}，共 ${x}。车头比原来${k > 1 ? "早" : "晚"}一点滑。`;
  },
};
/** 开到 n 个 g，算不算超过了极限 */
export const past = (n: number, g: number) => n > g + 0.001;
const ends: Trial<Hands> = {
  presets: [{ name: "原始 0.625", set: { lam: 0.625, n: 1.3 } }, { name: "平衡点", set: { lam: 0.51, n: 1.3 } }, { name: "平衡点，开到顶", set: { lam: 0.51, n: 1.395 } }, { name: "前轴更多", set: { lam: 0.7, n: 1.35 } }, { name: "后轴更多", set: { lam: 0.35, n: 1.35 } }],
  tell: (s) => {
    const { end, g, B, even } = first(shareNow(s)), over = past(s.n, g), by = brief(Math.abs(B)), much = Math.abs(B) < 0.01 ? "多了一点" : "太多";
    const [a, rest, move] = end === "f" ? ["前", `后轴的极限高 ${by}，高出来的用不上`, "车头往外推"] : ["后", `比前轴的极限低 ${by}，前轴高出来的用不上`, "车尾往外甩"];
    if (even) return `正在最好的地方：两根轴一起用满，谁也不浪费，最多 ${g.toFixed(2)} g。${over ? "现在已经超过，整辆车一起往外滑。" : "车能开到最快。"}`;
    return `${a}轴分得${much}，到 ${g.toFixed(2)} g 就先用满，${rest}。${over ? `现在已经超过，${move}。` : `再快下去，${move}。`}`;
  },
};
export const trials = { turning, slip, load, ends };
