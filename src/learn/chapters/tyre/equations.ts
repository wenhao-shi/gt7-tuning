import { eq } from "../../chapter.ts";

export const equations = {
  slip: eq("derive", "毛根往两个方向各错开多少", String.raw`\vsy = (1-\vsx)\tan\val,\qquad \vsig = \sqrt{\vsx^2+\vsy^2}`),
  any: eq("derive", "刷毛朝任何方向歪，合力有多大", String.raw`\sqrt{\vFx^2+\vFy^2} = \vmu\vN\left[\,1-(1-\vt)^3\,\right],\qquad \vt = \frac{\vsig}{\tan\vas}`),
  circle: eq("derive", "摩擦圆", String.raw`\vFx^2+\vFy^2 \le (\vmu\vN)^2`),
  side: eq("derive", "朝前用掉一份，侧面最多还剩多少", String.raw`\vFy \le \sqrt{(\vmu\vN)^2-\vFx^2} \approx \vmu\vN - \frac{\vFx^2}{2\vmu\vN}`),
  scrub: eq("derive", "斜着滚的拖拽", String.raw`\vFd = \vF\sin\val`),
  air: eq("fit", "空气阻力", String.raw`\vFa = \tfrac12\,\vra\,\vAd\,\vv^2`),
  push: eq("approx", "匀速过弯，后轮要往前推多少", String.raw`\vP = \vFf\sin\valf + \vFr\sin\valr + \vFa`),
  rear: eq("approx", "推着车的后轴，在几个 g 时用满", String.raw`\vnr\,\vWr = \sqrt{\vFi^2-(\vP/2)^2} + \sqrt{\vFo^2-(\vP/2)^2}`),
  nose: eq("approx", "车头往弯里斜多少", String.raw`\vbe = \valr - \frac{\vlr}{\vR}`),
  steer: eq("approx", "前轮比车身再斜多少", String.raw`\vde = \frac{\vL}{\vR} + \valf - \valr`),
  tug: eq("derive", "外侧前轮把车头往弯外拽，前轴要多出多少", String.raw`\vFe\,\vL = (\vFfo-\vFfi)\sin\vde\cdot\frac{\vT}{2}`),
  ahead: eq("derive", "过弯的加速度，有多少落在车头方向上", String.raw`\vab = \vn\,\vg\,\sin\vbe`),
  shift: eq("derive", "往前加速时，前轴的载荷搬到后轴", String.raw`\vDx = \frac{\vm\,\vax\,\vh}{\vL}`),
};
