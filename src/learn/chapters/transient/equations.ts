import { eq } from "../../chapter.ts";

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  ends: eq("derive", "前轮只推车头，后轮只推车尾", String.raw`\vaf = \frac{\vFf}{\vWf/\vg},\qquad \var = \frac{\vFr}{\vWr/\vg}`),
  slip: eq("derive", "侧偏角怎么变：车头在转，路也在弯", String.raw`\valfd = \dot{\vde}+\vom-\frac{\vaf}{\vv},\qquad \valrd = \vom-\frac{\var}{\vv}`),
  yaw: eq("derive", "车头转多快，由两个侧偏角定", String.raw`\vom = \frac{\vv}{\vL}\left(\vde-\valf+\valr\right)`),
  first: eq("approx", "车头追着方向走", String.raw`\vdom = \frac{1}{\vtau}\left(\frac{\vv\vde}{\vL}-\vom\right),\qquad \vtau = \frac{\vv}{\vc}`),
  rear: eq("approx", "车尾再追着车头走", String.raw`\vard = \frac{1}{\vtau}\left(\vv\vom-\var\right)`),
  need: eq("derive", "要几个 g，轴就得斜多少；再多斜一点，还能换来多少", String.raw`\valf(\vn) = \vas\left[1-\sqrt[3]{1-\vUf(\vn)}\,\right],\qquad \vcf = \frac{\vg}{\mathrm d\valf/\mathrm d\vn}`),
  joint: eq("derive", "两头一起多要一点，又回到稳态的曲线", String.raw`\vJ^{-1}\begin{pmatrix}1\\1\end{pmatrix} = \begin{pmatrix}1/\vcf\\1/\vcr\end{pmatrix}`),
  matrix: eq("derive", "偏离稳态以后怎么变", String.raw`\frac{\mathrm d}{\mathrm dt}\begin{pmatrix}\vxf\\[4pt]\vxr\end{pmatrix} = \left[\frac{\vv}{\vL}\begin{pmatrix}-1&1\\-1&1\end{pmatrix}-\frac{1}{\vv}\,\vJ\right]\begin{pmatrix}\vxf\\[4pt]\vxr\end{pmatrix}`),
  roots: eq("derive", "两个特征值的和与积", String.raw`\vSo+\vSt = -\frac{J_{11}+J_{22}}{\vv},\qquad \vSo\vSt = \det\vJ\left[\frac{1}{\vv^2}+\frac{1}{\vL}\left(\frac{1}{\vcf}-\frac{1}{\vcr}\right)\right]`),
  critical: eq("derive", "临界车速，只有前轴更硬时才有", String.raw`\vvc^2 = \frac{\vL\,\vcf\,\vcr}{\vcf-\vcr}\qquad(\vcf>\vcr)`),
  steer: eq("derive", "稳稳地过弯，方向要打多少", String.raw`\vde = \frac{\vL\,\vg\,\vn}{\vv^2}+\valf(\vn)-\valr(\vn)`),
  late: eq("derive", "车身还在歪的时候，载荷怎么分", String.raw`\vDf\,\vT = \vKf\,\vph+\vHf\,\dot{\vph},\qquad \vDr\,\vT = \vKr\,\vph+\vHr\,\dot{\vph}`),
  toe: eq("approx", "有束角时，前轴要斜多少", String.raw`\valf \approx \frac{\vg\,\vn}{\vcf}-\vbe\,\frac{2\vDf}{\vWf}`),
};
