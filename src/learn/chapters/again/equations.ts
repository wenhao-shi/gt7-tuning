import { eq } from "../../chapter.ts";

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  circle: eq("approx", "一个轮子的力有一个总上限", String.raw`\vFx^2 + \vFy^2 \le \vFax^2`),
  worth: eq("approx", "λ 每多一点，平衡动多少", String.raw`\frac{\mathrm d\vB}{\mathrm d\vlam} \approx 8\,\vb\,\vn\,\vm\vg\left(\frac{\vh}{\vT}\right)^{2}`),
};
