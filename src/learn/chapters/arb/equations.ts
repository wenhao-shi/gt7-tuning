import { eq } from "../../chapter.ts";

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  moment: eq("approx", "载荷转移和侧倾角", String.raw`\vDf\,\vT = \vKf\,\vph,\qquad \vDr\,\vT = \vKr\,\vph`),
  share: eq("derive", "前轴分走几成：比谁硬", String.raw`\vlam = \frac{\vDf}{\vDf+\vDr} = \frac{\vKf}{\vKf+\vKr}`),
  springRoll: eq("derive", "弹簧的侧倾刚度", String.raw`\vKs = \tfrac12\,\vkw\,\vT^2`),
  strain: eq("derive", "拧过去多少，剪应变就有多大", String.raw`\vgam = \frac{\vrho\,\vpsi}{\vLt}`),
  hooke: eq("fit", "钢的剪应力和剪应变成正比", String.raw`\vtau = \vGs\,\vgam`),
  torsion: eq("derive", "拧一根管子要多大扭矩", String.raw`\vM = \frac{\vGs\,\vJ}{\vLt}\,\vpsi,\qquad \vJ = \frac{\pi}{32}\left(\vDout^4-\vDin^4\right)`),
  bending: eq("derive", "一头夹死的胳膊，尖端弯多少", String.raw`\vdel = \frac{\vFb\,\vc^3}{3\vE\vI}`),
  blade: eq("derive", "胳膊转了一个角度以后弯多少", String.raw`\vdel = \frac{\vFb\,\vc^3}{3\vE}\left(\frac{\cos^2\vth}{\vIa}+\frac{\sin^2\vth}{\vIb}\right)`),
  barRate: eq("derive", "整根防倾杆的杆端刚度", String.raw`\frac{1}{\vkb} = \frac{\vc^2\,\vLt}{2\vGs\vJ} + \frac{\vc^3}{3\vE}\left(\frac{\cos^2\vth}{\vIa}+\frac{\sin^2\vth}{\vIb}\right)`),
  barRoll: eq("derive", "防倾杆的侧倾刚度", String.raw`\vKb = 2\,\vkb\,\ve^2`),
  answer: eq("derive", "λ 由四个侧倾刚度决定", String.raw`\vlam = \frac{\vKsf+\vKbf}{\vKsf+\vKbf+\vKsr+\vKbr}`),
};
