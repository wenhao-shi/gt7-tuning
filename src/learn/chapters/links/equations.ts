import { eq } from "../../chapter.ts";

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  path: eq("derive", "车轮每抬 1 米，接地点往外挪多少米", String.raw`\veta = \frac{\vyO}{\vxO}`),
  wheel: eq("derive", "地面的力，有一份不经过弹簧", String.raw`\vNout = \vSout + \veta\,\vFout,\qquad \vNin = \vSin - \veta\,\vFin`),
  height: eq("define", "侧倾中心的高度", String.raw`\vhc = \frac{\vT}{2}\,\veta = \frac{\vT}{2}\cdot\frac{\vyO}{\vxO}`),
  axle: eq("derive", "一根轴的载荷转移分成两份", String.raw`\vD\,\vT = \tfrac12\left(\vSout-\vSin\right)\vT + \vF\,\vhc`),
  tyre: eq("derive", "摆臂那一份也会压扁轮胎", String.raw`\vD\,\vT = \vKx\,\vph + \frac{\vKx}{\vK}\,\vn\,\vW\,\vhc`),
  part: eq("define", "摆臂那一份占全部的几成", String.raw`\vQ = \frac{\vKx}{\vK}\cdot\frac{\vW\,\vhc}{\vm\vg\,\vh}`),
  roll: eq("derive", "扣掉摆臂那一份，车身歪多少", String.raw`\vph = \frac{\vm\vg\vh\,(1-\vQf-\vQr)}{\vKxf+\vKxr-\vm\vg\,(\vh-\vhb)}\;\vn`),
  share: eq("approx", "有了摆臂以后的 λ", String.raw`\vlam \approx \vlamp + (1-\vlamp)\,\vQf - \vlamp\,\vQr`),
  jack: eq("derive", "摆臂把车身往上抬", String.raw`\vU = \veta\left(\vFout-\vFin\right)`),
};
