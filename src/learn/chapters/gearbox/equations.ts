import { eq } from "../../chapter.ts";

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  lock: eq("derive", "车速和挡位定死转速", String.raw`\vom = \frac{\vik\,\vif}{\vrw}\,\vv`),
  thrust: eq("derive", "一个挡能推多少", String.raw`\vX_k(\vv) = \frac{\vet\,\vik\,\vif}{\vrw}\;\vM\!\left(\frac{\vik\,\vif}{\vrw}\,\vv\right)`),
  cross: eq("derive", "该换挡的地方", String.raw`\vP(\vom) = \vP\!\left(\frac{\vom}{\vsp}\right),\qquad \vsp = \frac{\vik}{i_{k+1}}`),
  dip: eq("approx", "离开最好的转速，功率少几成", String.raw`\frac{\vP}{\vPm} \approx 1 - \vca\left(\ln\frac{\vom}{\vomp}\right)^2,\qquad \vca\approx3`),
  hole: eq("approx", "一步迈多大，换挡时缺多少", String.raw`\text{缺口} \approx \frac{\vca}{4}\,(\ln\vsp)^2`),
  spacing: eq("derive", "车速差该怎么分", String.raw`\vdv \propto \vv^{1/3}\left[1-\left(\frac{\vv}{\vvt}\right)^3\right]^{2/3}`),
  final: eq("define", "“最高速度”定的是终传比", String.raw`\vif = \frac{\vomr\,\vrw}{i_6\,\vvs}`),
  contact: eq("derive", "一对齿轮之间的力", String.raw`\vFt = \frac{\vM}{\vro} = \frac{\vM\,(1+\vik)}{\vda}`),
  root: eq("approx", "齿根每平方米受多大力", String.raw`\vsi = \frac{6\,\vFt\,\vht}{\vwt\,\vtt^2} \approx \frac{3.4\,\vFt}{\vwt\,\vmo}`),
  toll: eq("approx", "真车每换一次挡，大约多花几秒", String.raw`\vdt \approx \vta + \frac{\vJe\,(\vomA^2-\vomB^2)}{2\,\vPw}`),
};
