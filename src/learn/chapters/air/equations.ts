import { GT3 } from "../../../library/index.ts";
import { eq } from "../../chapter.ts";

const { best, fade, frontShare, shareAt, shareRate } = GT3.wing.value, mm = (x: number) => (x * 1000).toFixed(0), apart = (x: number) => mm(1 / Math.sqrt(x));
/** 编号的式子，按正文里出现的先后 */
export const equations = {
  press: eq("derive", "多压一份 Z 以后，这根轴在几个 g 时用满", String.raw`\vn + \frac{2\vb\vD^2}{\vW} = \va\,(1+\vz) - \tfrac12\vb\vW\,(1+\vz)^2,\qquad \vz = \frac{\vZ}{\vW}`),
  along: eq("derive", "沿着流线：快的地方压强低", String.raw`\vP + \tfrac12\,\vra\,\vw^2 = \text{沿途不变}`),
  across: eq("derive", "横着流线：弯的外侧压强高", String.raw`\frac{\mathrm d\vP}{\mathrm d\vrc} = \frac{\vra\,\vw^2}{\vrc}`),
  same: eq("derive", "同一股空气，窄的地方快", String.raw`\vS\,\vw = \text{沿途不变}`),
  throat: eq("approx", "底板下面的空气有多快", String.raw`\left(\frac{\vw}{\vv}\right)^{2} = \frac{1}{\left(\vH/\vHe\right)^2 + \vCf\,\vLu/\vH}`),
  best: eq("derive", "底板离地多高时，下面的空气最快", String.raw`\vHb = \left(\tfrac12\,\vCf\,\vLu\,\vHe^2\right)^{1/3}`),
  down: eq("fit", "车有多快，就压多重", String.raw`\vZf = \tfrac12\,\vra\,\vAf\,\vv^2,\qquad \vZr = \tfrac12\,\vra\,\vAr\,\vv^2`),
  height: eq("fit", "下压力面积随车高怎么变（H 用毫米）", String.raw`\begin{gathered}\vAf+\vAr = \frac{(\vAf+\vAr)_{\text{最大}}}{\left[1+\left(\frac{\vHf-${mm(best.f)}}{${apart(fade.f)}}\right)^2\right]\left[1+\left(\frac{\vHr-${mm(best.r)}}{${apart(fade.r)}}\right)^2\right]}\\[6pt] \vet = ${frontShare} - ${(-shareRate.f / 1000).toFixed(4)}\,(\vHf-${mm(shareAt.f)}) + ${(shareRate.r / 1000).toFixed(4)}\,(\vHr-${mm(shareAt.r)})\end{gathered}`),
  radius: eq("derive", "弯越大，空气帮得越多", String.raw`\vz = \frac{\vra\,\vA\,\vg\,\vR}{2\vW}\;\vn`),
  even: eq("approx", "两根轴得到同样多的帮助", String.raw`\vzf = \vzr \quad\Longleftrightarrow\quad \frac{\vZf}{\vZr} = \frac{\vWf}{\vWr}`),
  price: eq("approx", "把空气往上推，要付多少阻力", String.raw`\vFd = \frac{\vZ^2}{2\,\vra\,\vS\,\vv^2} \qquad\Longrightarrow\qquad \vAd = \frac{\vA^2}{4\vS}`),
};
