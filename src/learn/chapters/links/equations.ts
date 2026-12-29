import { eq } from "../../chapter.ts";

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  path: eq("derive", "车轮每抬 1 米，接地点往外挪多少米", String.raw`\veta = \frac{\vyO}{\vxO}`),
  wheel: eq("derive", "地面的力，有一份不经过弹簧", String.raw`\vNout = \vSout + \veta\,\vFout,\qquad \vNin = \vSin - \veta\,\vFin`),
  height: eq("define", "侧倾中心的高度", String.raw`\vhc = \frac{\vT}{2}\,\veta = \frac{\vT}{2}\cdot\frac{\vyO}{\vxO}`),
  axle: eq("derive", "一根轴的载荷转移分成两份", String.raw`\vD\,\vT = \tfrac12\left(\vSout-\vSin\right)\vT + \vF\,\vhc`),
  own: eq("derive", "每 1 g，车轮自己另外搬过去的力矩", String.raw`\vMu = 2\,\vmw\,\vg\,(\vhu-\vhc)`),
  tyre: eq("derive", "不经过弹簧的两份，也会压扁轮胎", String.raw`\vD\,\vT = \vKx\,\vph + \frac{\vKx}{\vK}\,\vn\,(\vW\,\vhc+\vMu)`),
  part: eq("define", "不经过弹簧的占全部的几成", String.raw`\vQ = \frac{\vKx}{\vK}\cdot\frac{\vW\,\vhc+\vMu}{\vm\vg\,\vh}`),
  roll: eq("derive", "扣掉不经过弹簧的，车身歪多少", String.raw`\vph = \frac{\vm\vg\vh\,(1-\vQf-\vQr)}{\vKxf+\vKxr-\vm\vg\,(\vh-\vhb)}\;\vn`),
  share: eq("approx", "有了摆臂和车轮自己那一份以后的 λ", String.raw`\vlam \approx \vlamp + (1-\vlamp)\,\vQf - \vlamp\,\vQr`),
  jack: eq("derive", "摆臂把车身往上抬", String.raw`\vU = \veta\left(\vFout-\vFin\right)`),
};
