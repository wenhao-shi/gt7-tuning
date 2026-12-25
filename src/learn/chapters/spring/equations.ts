import { eq } from "../../chapter.ts";

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  motion: eq("derive", "一角车身压在弹簧上", String.raw`\vms\,\ddot{\vz} = -\vkw\,\vz`),
  freq: eq("derive", "自然频率", String.raw`\vfq = \frac{1}{2\pi}\sqrt{\frac{\vkw}{\vms}}`),
  sag: eq("derive", "竖直每 1 g 移动多远，只看频率", String.raw`\vzg = \frac{\vms\,\vg}{\vkw} = \frac{\vg}{(2\pi\vfq)^2}`),
  coil: eq("derive", "一根弹簧有多硬", String.raw`\vks = \frac{\vFs}{\vxs} = \frac{\vGs\,\vdw^4}{8\,\vDm^3\,\vZ}`),
  wheel: eq("derive", "折算到车轮处", String.raw`\vkw = \frac{\vks}{\vi^2}`),
  split: eq("approx", "只靠弹簧时的 λ，用频率写", String.raw`\vlam \approx \frac{\vWf\,\vff^2}{\vWf\,\vff^2+\vWr\,\vfr^2}`),
  tyre: eq("derive", "悬挂和轮胎串联", String.raw`\frac{1}{\vKx} = \frac{1}{\vKs+\vKb}+\frac{1}{\vKt},\qquad \vKt = \tfrac12\,\vkt\,\vT^2`),
  lean: eq("derive", "车身歪多少", String.raw`\vph = \frac{\vm\vg\vh}{\vKxf+\vKxr-\vm\vg\vh}\;\vn`),
  moved: eq("derive", "重心歪出去以后，一共搬多少载荷", String.raw`\vDf+\vDr = \frac{\vm\vg\vh\,\vn}{\vT}\cdot\frac{\vKxf+\vKxr}{\vKxf+\vKxr-\vm\vg\vh}`),
};
