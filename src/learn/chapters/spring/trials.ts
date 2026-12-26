import type { Trial } from "../../chapter.ts";
import { brief, once, share } from "../../kit/format.ts";
import { rest } from "./bench.ts";
import { FIXED, hertzOf, REACH, rollAngle, rollStiffness, shareOf, simple, SOFT, STOCK, toSetup, type Pick } from "./model.ts";
import type { Hands } from "./start.ts";

const hertz: Trial<Hands> = {
  presets: [{ name: `原始 ${STOCK.f}`, set: { front: STOCK.f } }, { name: `软到 3 Hz：${SOFT}`, set: { front: SOFT } }, { name: `最软 ${REACH.f[0]}`, set: { front: REACH.f[0] } }, { name: `最硬 ${REACH.f[1]}`, set: { front: REACH.f[1] } }],
  tell: ({ front }) => {
    const by = front / STOCK.f - 1, hz = hertzOf("f", { "spring.f": front }) / hertzOf("f") - 1, mm = Math.abs(rest(front) - rest(STOCK.f)) * 1000, soft = by < 0;
    if (!by) return `一角车身压着，弹簧短了 ${(rest(front) * 1000).toFixed(0)} mm；放开以后每秒晃 ${hertzOf("f").toFixed(1)} 次。车头动起来就是这个快慢。`;
    return `弹簧${soft ? "软" : "硬"}了 ${share(Math.abs(by))}，停着时${soft ? "多" : "少"}压短 ${mm.toFixed(mm < 9.95 ? 1 : 0)} mm，每秒的次数只${soft ? "少" : "多"} ${share(Math.abs(hz))}。两根都再压下去同样多，所以晃得一样大，只是${soft ? "软的慢" : "硬的快"}；压的力一样大，或者刹车一样重，${soft ? "软的动得更多" : "硬的动得更少"}。`;
  },
};

/** 平衡比原始动了不到这么多，就当没有动 */
const STILL = 0.003;
const stock = once(() => simple().balance);
export const drift = (p: Pick) => { const now = simple(toSetup(p)).balance, by = now - stock(); return { now, by, still: Math.abs(by) < STILL }; };
/** 一根轴比原来硬了几成。动了不到百分之二，就当一样硬 */
export const harder = (a: "f" | "r", p: Pick) => { const x = rollStiffness(a, toSetup(p)).both / rollStiffness(a).both - 1; return Math.abs(x) < 0.02 ? 0 : x; };
const word = (x: number) => (x ? (x > 0 ? "变硬" : "变软") : "和原来一样硬");
/** 前面 or 后面补上了：弹簧和杆往相反的方向动，加起来和原来一样 */
const mended = (a: "f" | "r", p: Pick) => { const s = p[a] - STOCK[a], b = a === "f" ? p.barF - STOCK.barF : p.barR - STOCK.barR; return s * b < 0 && !harder(a, p); };

const pair: Trial<Hands> = {
  presets: [
    { name: "原始", set: { pick: STOCK } }, { name: "前弹簧放软", set: { pick: { ...STOCK, f: SOFT } } }, { name: "再用杆补", set: { pick: FIXED } },
    { name: "前后一起硬", set: { pick: { ...STOCK, f: 380, r: 210 } } }, { name: "前软后硬", set: { pick: { ...STOCK, f: REACH.f[0], r: REACH.r[1] } } },
  ],
  tell: ({ pick }) => {
    const { now, by, still } = drift(pick), f = harder("f", pick), r = harder("r", pick), lam = shareOf(toSetup(pick)) - shareOf(), roll = rollAngle(1, toSetup(pick)) / rollAngle(1) - 1;
    const first = Math.abs(now) < STILL ? "两头差不多同时滑" : now > 0 ? "车头先滑" : "车尾先滑", same = (Object.keys(STOCK) as (keyof Pick)[]).every((k) => pick[k] === STOCK[k]);
    if (same) return `前轴比后轴硬，载荷转移它搬 ${share(shareOf())}。${first}。`;
    const fixed = mended("f", pick) && !r ? "前弹簧和前杆一软一硬，正好抵消" : mended("r", pick) && !f ? "后弹簧和后杆一软一硬，正好抵消" : "";
    const did = fixed || (f && r && f * r > 0 ? `前后都${word(f)}` : !f && !r ? "前后都和原来差不多硬" : [f && `前轴${word(f)}`, r && `后轴${word(r)}`].filter(Boolean).join("，"));
    const lean = Math.abs(roll) < 0.01 ? "" : `，车身${roll > 0 ? "多" : "少"}歪 ${share(Math.abs(roll))}`;
    if (still) return `${did}${lean}。平衡几乎不动，${first}。`;
    return `${did}，${lam > 0 ? "前" : "后"}轴多搬 ${brief(Math.abs(lam)).slice(0, -1)} 个百分点${fixed ? "" : lean}。${by > 0 ? "车更容易推头，还是车头先滑" : now > STILL ? "车往甩尾走，但还是车头先滑" : now < -STILL ? "车往甩尾走，变成车尾先滑" : "车往甩尾走，两头差不多同时滑"}。`;
  },
};
export const trials = { hertz, pair };
