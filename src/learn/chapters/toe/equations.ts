import { eq } from "../../chapter.ts";

export const equations = {
  rod: eq("derive", "拉杆缩短多少，车轮转多少", String.raw`\vxt = \vrt\,\vep`),
  slip: eq("derive", "左右两个轮子各斜多少", String.raw`\valo = \val+\vep,\qquad \vali = \val-\vep`),
  gain: eq("approx", "束角让一根轴多出多少侧向力", String.raw`\vFe = \frac{3\vep}{\vas}(1-\vt)^2\,(\vFo-\vFi) \qquad {}-\;\frac{3\vep^2}{\vas^2}(1-\vt)\,(\vFo+\vFi)`),
  peak: eq("approx", "过弯时，束角在哪里最管用", String.raw`\vn = \tfrac35\,\vnr`),
  arm: eq("derive", "力跟着轮子歪了，等于力臂变了", String.raw`\vFf\left(\vlf-\tfrac{\vT}2\sin\vepf\right) = \vFr\left(\vlr+\tfrac{\vT}2\sin\vepr\right)`),
  back: eq("derive", "车歪了，把车头转回来的力矩", String.raw`\vMz = \vFr\,\vlr - \vFf\,\vlf{}`),
  turn: eq("derive", "被推歪以后，两个方向各怎么转", String.raw`\dot{\vchi} = \frac{\vFf+\vFr}{\vm\,\vv},\qquad \dot{\vom} = -\frac{\vMz}{\vIz}`),
};
