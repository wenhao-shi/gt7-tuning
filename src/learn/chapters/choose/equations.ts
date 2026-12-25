import { eq } from "../../chapter.ts";

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  lap: eq("define", "一圈的时间", String.raw`\vtl = \oint \frac{\mathrm d\vs}{\vv}`),
  corner: eq("derive", "抓地多一点，弯里省几成时间", String.raw`\frac{\delta\vt}{\vt} = -\tfrac12\,\frac{\delta\vn}{\vn}`),
  carry: eq("derive", "出弯快一点，后面的直道省多少", String.raw`\delta\vt = -\frac{\delta\vv}{\va}\left(1-\frac{\vvo}{\vvp}\right)`),
  first: eq("derive", "整车的极限和平衡，各由哪根轴定", String.raw`\vn = \min(\vnf,\,\vnr),\qquad \delta\vB \approx \frac{\delta\vnr}{\vnr}-\frac{\delta\vnf}{\vnf}`),
  book: eq("approx", "一圈省多少：九格加起来", String.raw`\delta\vtl \approx -\sum_i \vwi\,\vga`),
  add: eq("approx", "几个滑块一起动：照列相加", String.raw`\vBi \approx \vBoi + \sum_j \vcij\,\vxj`),
  pair: eq("derive", "两个抱怨，两个滑块", String.raw`\begin{pmatrix}\vx\\ \vy\end{pmatrix} = \frac{1}{c_{11}c_{22}-c_{12}c_{21}}\begin{pmatrix}c_{22}&-c_{12}\\-c_{21}&c_{11}\end{pmatrix}\begin{pmatrix}\delta B_1\\ \delta B_2\end{pmatrix}`),
};
