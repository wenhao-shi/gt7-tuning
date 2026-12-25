import type { SymId } from "./symbols.ts";
import { SYM_IDS } from "./symbols.ts";

/** 一步是怎么来的。define 只是给东西起名字 */
export type Kind = "derive" | "approx" | "fit" | "define";
export type PageId = "whole" | "arb" | "again";
interface Equation { page: PageId; kind: Kind; /** 一句话说它是什么 */ name: string; tex: string }
const eq = (page: PageId, kind: Kind, name: string, tex: string): Equation => ({ page, kind, name, tex });

/** 全部编号的式子，按正文里出现的先后。编号由顺序决定 */
export const EQUATIONS = {
  turn: eq("whole", "derive", "拐弯要多大的侧向力", String.raw`\vF = \frac{\vm \vv^2}{\vR} = \vm\,\vay`),
  bristle: eq("whole", "approx", "刷毛歪了，每米胎面出多少力", String.raw`\vq(\vu) = \vk\,\vell\,\vu\,\tan\val`),
  pressure: eq("whole", "approx", "接地面上的压力", String.raw`\vp(\vu) = \frac{6\vN}{\vell}\,\vu(1-\vu)`),
  sliding: eq("whole", "derive", "接地面里滑动的占几成", String.raw`\vt = \frac{\vk\vell^2\tan\val}{6\vmu\vN} = \frac{\tan\val}{\tan\vas},\qquad \tan\vas = \frac{6\vmu\vN}{\vk\vell^2}`),
  brush: eq("whole", "derive", "侧偏角换来多少侧向力", String.raw`\vF = \vmu\vN\left[\,1-(1-\vt)^3\,\right]`),
  sensitivity: eq("whole", "fit", "摩擦系数随载荷下降", String.raw`\vmu(\vN) = \vmuz\left[\,1-\vs\left(\frac{\vN}{\vNz}-1\right)\right]`),
  grip: eq("whole", "derive", "一个轮子最多能出多少侧向力", String.raw`\vFax = \va\vN - \vb\vN^2,\qquad \va = \vmuz(1+\vs),\quad \vb = \frac{\vmuz\vs}{\vNz}`),
  axle: eq("whole", "derive", "一根轴最多能出多少侧向力", String.raw`\vFax = \va\vW - \tfrac12\vb\vW^2 - 2\vb\vD^2`),
  transfer: eq("whole", "derive", "两根轴一共搬多少载荷", String.raw`\vDf + \vDr = \frac{\vm\,\vay\,\vh}{\vT}`),
  demand: eq("whole", "derive", "每根轴要出多少侧向力", String.raw`\vFf = \vn\,\vWf,\qquad \vFr = \vn\,\vWr`),
  split: eq("whole", "define", "前后怎么分：先假设一个 λ", String.raw`\vDf = \vlam\,\vDo\,\vn,\qquad \vDr = (1-\vlam)\,\vDo\,\vn`),
  limit: eq("whole", "derive", "每根轴在几个 g 时用满", String.raw`\begin{aligned}\vnf + \frac{2\vb\,\vlam^2\vDo^2}{\vWf}\,\vnf^2 &= \va - \tfrac12\vb\vWf\\[4pt] \vnr + \frac{2\vb\,(1-\vlam)^2\vDo^2}{\vWr}\,\vnr^2 &= \va - \tfrac12\vb\vWr\end{aligned}`),
  balance: eq("whole", "define", "平衡：哪一头先用满", String.raw`\vB = \frac{\vnr}{\vnf} - 1`),

  moment: eq("arb", "approx", "载荷转移和侧倾角", String.raw`\vDf\,\vT = \vKf\,\vph,\qquad \vDr\,\vT = \vKr\,\vph`),
  share: eq("arb", "derive", "前轴分走几成：比谁硬", String.raw`\vlam = \frac{\vDf}{\vDf+\vDr} = \frac{\vKf}{\vKf+\vKr}`),
  springRoll: eq("arb", "derive", "弹簧的侧倾刚度", String.raw`\vKs = \tfrac12\,\vkw\,\vT^2`),
  strain: eq("arb", "derive", "拧过去多少，剪应变就有多大", String.raw`\vgam = \frac{\vrho\,\vpsi}{\vLt}`),
  hooke: eq("arb", "fit", "钢的剪应力和剪应变成正比", String.raw`\vtau = \vGs\,\vgam`),
  torsion: eq("arb", "derive", "拧一根管子要多大扭矩", String.raw`\vM = \frac{\vGs\,\vJ}{\vLt}\,\vpsi,\qquad \vJ = \frac{\pi}{32}\left(\vDout^4-\vDin^4\right)`),
  bending: eq("arb", "derive", "一头夹死的胳膊，尖端弯多少", String.raw`\vdel = \frac{\vFb\,\vc^3}{3\vE\vI}`),
  blade: eq("arb", "derive", "胳膊转了一个角度以后弯多少", String.raw`\vdel = \frac{\vFb\,\vc^3}{3\vE}\left(\frac{\cos^2\vth}{\vIa}+\frac{\sin^2\vth}{\vIb}\right)`),
  barRate: eq("arb", "derive", "整根防倾杆的杆端刚度", String.raw`\frac{1}{\vkb} = \frac{\vc^2\,\vLt}{2\vGs\vJ} + \frac{\vc^3}{3\vE}\left(\frac{\cos^2\vth}{\vIa}+\frac{\sin^2\vth}{\vIb}\right)`),
  barRoll: eq("arb", "derive", "防倾杆的侧倾刚度", String.raw`\vKb = 2\,\vkb\,\ve^2`),
  answer: eq("arb", "derive", "第一页的未知数", String.raw`\vlam = \frac{\vKsf+\vKbf}{\vKsf+\vKbf+\vKsr+\vKbr}`),

  circle: eq("again", "approx", "一个轮子的力有一个总上限", String.raw`\vFx^2 + \vFy^2 \le \vFax^2`),
  worth: eq("again", "approx", "λ 每多一点，平衡动多少", String.raw`\frac{\mathrm d\vB}{\mathrm d\vlam} \approx 8\,\vb\,\vn\,\vm\vg\left(\frac{\vh}{\vT}\right)^{2}`),
} satisfies Record<string, Equation>;
export type EqId = keyof typeof EQUATIONS;
export const EQ_IDS = Object.keys(EQUATIONS) as EqId[];

export const PAGES: PageId[] = ["whole", "arb", "again"];
export const PAGE: Record<PageId, { section: "原理" | "零件"; short: string; title: string }> = {
  whole: { section: "原理", short: "整体（简版）", title: "开快了，哪一头先滑" },
  arb: { section: "零件", short: "防倾杆", title: "防倾杆：一根拧得动的钢管，决定谁多分" },
  again: { section: "原理", short: "回到整体", title: "回到整体：同一个问题，再答一遍" },
};
/** 式 2.3：第二页的第三个 */
export const eqNo = (id: EqId) => { const { page } = EQUATIONS[id]; return `${PAGES.indexOf(page) + 1}.${EQ_IDS.filter((i) => EQUATIONS[i].page === page).indexOf(id) + 1}`; };

/** 图和实验，按出现的先后。实验就是能动手的图，和图一起编号 */
const FIGS = {
  whole: { turning: "拐弯的力只能来自四块接地面", slip: "实验：侧偏角换侧向力", load: "实验：左右压得不一样，亏多少", bodies: "两次力矩平衡", ends: "实验：哪一头先用满" },
  arb: { mechanism: "防倾杆什么时候出力", twist: "拧和弯，都从形变算起", bench: "实验：转胳膊，杆变硬多少", share: "实验：两根杆决定 λ" },
  again: { gap: "从简单模型到完整模型，一件一件打开", retry: "实验：用你的模型调平这辆车", stranger: "实验：一辆没见过的车" },
} as const;
export type FigId = { [P in PageId]: keyof (typeof FIGS)[P] }[PageId];
export const FIGURES = Object.fromEntries(PAGES.flatMap((page, p) => Object.entries(FIGS[page]).map(([id, name], i) => [id, { page, name, no: `${p + 1}.${i + 1}` }]))) as Record<FigId, { page: PageId; name: string; no: string }>;

/** 一段公式里用到了哪些字母，按出现的先后 */
export function symbolsIn(tex: string): SymId[] {
  const known = new Set<string>(SYM_IDS), out = new Set<SymId>();
  for (const [, name] of tex.matchAll(/\\v([A-Za-z]+)/g)) if (known.has(name)) out.add(name as SymId);
  return [...out];
}
