import { eq } from "../../chapter.ts";

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  place: eq("derive", "重心朝配重挪多少", String.raw`\vdx = \frac{\vmb}{\vm+\vmb}\,\vxb,\qquad \vhn = \frac{\vm\vh+\vmb\vhb}{\vm+\vmb}`),
  lever: eq("derive", "前后两根轴各多压多少", String.raw`\vdWf = \vmb\vg\,\frac{\vlr-\vxb}{\vL},\qquad \vdWr = \vmb\vg\,\frac{\vlf+\vxb}{\vL}`),
  loss: eq("derive", "一根轴的极限：从 a 里扣掉两份", String.raw`\vnl = \va-\tfrac12\vb\vW-\tfrac12\vb\vW\,\vmo^2,\qquad \vmo = \frac{2\vD}{\vW}`),
  heavier: eq("approx", "只加重量，极限降多少", String.raw`\vnl' \approx \vnl - \frac{\vmb}{\vm}\,(\va-\vnl)`),
  even: eq("derive", "放在多高，左右不匀的那一份不变", String.raw`\frac{(\vm\vh+\vmb\vhb)^2}{\vm+\vmb} = \vm\,\vh^2`),
  slope: eq("derive", "一根轴压得更重，它的极限降多少", String.raw`\frac{\partial \vnl}{\partial \vW} = -\tfrac12\vb\left(1-\vmo^2\right)`),
  shift: eq("approx", "把重量从后轴挪到前轴，平衡变多少", String.raw`\vdB \approx \frac{\vb\,\vdW}{2\vnl}\left[\left(1-\vmof^2\right)+\left(1-\vmor^2\right)\right]`),
  help: eq("approx", "有一份下压力帮忙时的极限", String.raw`\vnl \approx \vmu\left(1+\frac{\vDa}{\vW}\right)`),
  chore: eq("approx", "有一份纵向的活要干时的极限", String.raw`\vnl \approx \sqrt{\vmu^2-\left(\frac{\vX}{\vW}\right)^2}`),
  lumps: eq("fit", "整车横摆惯量的估计", String.raw`\vIz = \vkap\,\vm\,\vlf\,\vlr`),
  parallel: eq("derive", "装上配重，横摆惯量多多少", String.raw`\vIzn = \vIz + \frac{\vm\,\vmb}{\vm+\vmb}\,\vxb^2`),
  turn: eq("derive", "让车头转起来，前轴要多出的侧向力", String.raw`\vdF = \frac{\vIz\,\vdom}{\vL}`),
  ratio: eq("approx", "这份力是前轴平时的几成", String.raw`\frac{\vdF}{\vFf} \approx \vkap\,\frac{\vlf}{\vst}`),
};
