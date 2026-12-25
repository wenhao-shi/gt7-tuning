import { eq } from "../../chapter.ts";

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  lean: eq("derive", "过弯时，两个车轮各倒多少", String.raw`\vco = \vcs - \vcl,\qquad \vci = -\vcs - \vcl`),
  lost: eq("derive", "车身侧倾带走多少", String.raw`\vcl = \vph - \frac{\vT}{2\,\vxO}\left(\vph-\vpt\right)`),
  arc: eq("derive", "倒着滚，刷毛歪多少", String.raw`\vq(\vu) = \vk\,\frac{\vell^2\sin\vc}{2\,\vr}\,\vu(1-\vu)`),
  across: eq("approx", "压力偏了，抓地就亏", String.raw`\vFax = \va\vN - \vb\vN^2\left(1+\frac{\vom^2}{3}\right)`),
  grip: eq("fit", "倒着的轮子，最多能出多少侧向力", String.raw`\vFc = \vFax\,\frac{1+\vnu}{1+\vnu\left(1-\vc/\vcb\right)^2}`),
  long: eq("approx", "倒着的轮子，最多能推、能刹多少", String.raw`\vFx \le \frac{\vFax}{1+\vnu\left(\vc/\vcb\right)^2}`),
  best: eq("approx", "一根轴装多少外倾最好", String.raw`\vcx = \left(\vcb+\vcl\right)\frac{\vFo-\vFi}{\vFo+\vFi}`),
};
