import { eq } from "../../chapter.ts";
import { RATE } from "./model.ts";

const rate = (x: number) => Math.abs(x).toFixed(4);
/** 编号的式子，按正文里出现的先后 */
export const equations = {
  collar: eq("derive", "座圈拧一点，车身降多少", String.raw`\mathrm d\vH = -\vi\,\vxc`),
  mass: eq("derive", "重心低一点，极限高多少", String.raw`\frac{\mathrm d\vn}{\vn} = -\frac{2\vxi}{1+2\vxi}\cdot\frac{\mathrm d\vh}{\vh},\qquad \vxi = \frac{2\vb\vD^2}{\vn\,\vW}`),
  sink: eq("derive", "跑起来以后，前面离地多高", String.raw`\vHf = \vHfo - \frac{\vZf}{2}\left(\frac1{\vkwf}+\frac1{\vkt}\right)`),
  share: eq("fit", "车高动一点，前轴分到的下压力变多少（H 用毫米）", String.raw`\mathrm d\vet = -${rate(RATE.f)}\,\mathrm d\vHf + ${rate(RATE.r)}\,\mathrm d\vHr`),
  tip: eq("approx", "下压力往前挪一点，平衡动多少", String.raw`\mathrm d\vB \approx -(\vZf+\vZr)\left(\frac1{\vWf+\vZf}+\frac1{\vWr+\vZr}\right)\mathrm d\vet`),
  keep: eq("derive", "怎样降，前后分配才不变", String.raw`\mathrm d\vHr = \frac{${rate(RATE.f)}}{${rate(RATE.r)}}\,\mathrm d\vHf \approx 3\,\mathrm d{\vHf}`),
};
