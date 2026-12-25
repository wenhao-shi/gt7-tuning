import { eq } from "../../chapter.ts";

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  turn: eq("derive", "拐弯要多大的侧向力", String.raw`\vF = \frac{\vm \vv^2}{\vR} = \vm\,\vay`),
  bristle: eq("approx", "刷毛歪了，每米胎面出多少力", String.raw`\vq(\vu) = \vk\,\vell\,\vu\,\tan\val`),
  pressure: eq("approx", "接地面上的压力", String.raw`\vp(\vu) = \frac{6\vN}{\vell}\,\vu(1-\vu)`),
  sliding: eq("derive", "接地面里滑动的占几成", String.raw`\vt = \frac{\vk\vell^2\tan\val}{6\vmu\vN} = \frac{\tan\val}{\tan\vas},\qquad \tan\vas = \frac{6\vmu\vN}{\vk\vell^2}`),
  brush: eq("derive", "侧偏角换来多少侧向力", String.raw`\vF = \vmu\vN\left[\,1-(1-\vt)^3\,\right]`),
  sensitivity: eq("fit", "摩擦系数随载荷下降", String.raw`\vmu(\vN) = \vmuz\left[\,1-\vs\left(\frac{\vN}{\vNz}-1\right)\right]`),
  grip: eq("derive", "一个轮子最多能出多少侧向力", String.raw`\vFax = \va\vN - \vb\vN^2,\qquad \va = \vmuz(1+\vs),\quad \vb = \frac{\vmuz\vs}{\vNz}`),
  axle: eq("derive", "一根轴最多能出多少侧向力", String.raw`\vFax = \va\vW - \tfrac12\vb\vW^2 - 2\vb\vD^2`),
  transfer: eq("derive", "两根轴一共搬多少载荷", String.raw`\vDf + \vDr = \frac{\vm\,\vay\,\vh}{\vT}`),
  demand: eq("derive", "每根轴要出多少侧向力", String.raw`\vFf = \vn\,\vWf,\qquad \vFr = \vn\,\vWr`),
  split: eq("define", "前后怎么分：先假设一个 λ", String.raw`\vDf = \vlam\,\vDo\,\vn,\qquad \vDr = (1-\vlam)\,\vDo\,\vn`),
  limit: eq("derive", "每根轴在几个 g 时用满", String.raw`\begin{aligned}\vnf + \frac{2\vb\,\vlam^2\vDo^2}{\vWf}\,\vnf^2 &= \va - \tfrac12\vb\vWf\\[4pt] \vnr + \frac{2\vb\,(1-\vlam)^2\vDo^2}{\vWr}\,\vnr^2 &= \va - \tfrac12\vb\vWr\end{aligned}`),
  balance: eq("define", "平衡：哪一头先用满", String.raw`\vB = \frac{\vnr}{\vnf} - 1`),
};
