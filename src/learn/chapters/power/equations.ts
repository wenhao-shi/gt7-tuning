import { eq } from "../../chapter.ts";

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  cycle: eq("fit", "扭矩看每一口吸进多少空气", String.raw`\vM = \frac{\vw\,\vma}{4\pi}`),
  work: eq("derive", "功率看每一秒吸进多少空气", String.raw`\vP = \vM\,\vom = \vw\,\vmd`),
  peak: eq("derive", "功率最高的地方", String.raw`\frac{\mathrm d\vM}{\vM} = -\frac{\mathrm d\vom}{\vom}`),
  ground: eq("derive", "地面的推力只看功率和车速", String.raw`\vX = \frac{\vPw}{\vv},\qquad \vPw = \vet\,\vP`),
  drag: eq("fit", "空气往后拖多少", String.raw`\vFd = \tfrac12\,\vrh\,\vAd\,\vv^2`),
  top: eq("derive", "最高车速", String.raw`\vvt = \left(\frac{2\,\vPw}{\vrh\,\vAd}\right)^{1/3}`),
  accel: eq("derive", "剩下的功率拿来加速", String.raw`\vm\,\frac{\mathrm d\vv}{\mathrm d\vt} = \frac{\vPw}{\vv}\left[1-\left(\frac{\vv}{\vvt}\right)^3\right]`),
  time: eq("derive", "加速要几秒", String.raw`\vt = \frac{\vm}{\vPw}\int_{\vv_1}^{\vv_2}\frac{\vv\,\mathrm d\vv}{1-(\vv/\vvt)^3}`),
  rear: eq("derive", "加速时，重量往后搬", String.raw`\vNr = \vWr + \frac{\vh}{\vL}\,\vX`),
  hook: eq("approx", "两个后轮最多推多少", String.raw`\vX = \frac{\vmu\,\vWr}{1-\vmu\,\vh/\vL}`),
  edge: eq("derive", "过了这个车速，发动机才说了算", String.raw`\vvc = \frac{\vPw}{\vmu\,\vWr}\left(1-\vmu\,\frac{\vh}{\vL}\right)`),
  sonic: eq("derive", "孔里的气流越来越快时，每平方米过多少", String.raw`\mathrm d(\vdn\,\vu) = \vdn\left(1-\frac{\vu^2}{\vc^2}\right)\mathrm d\vu`),
  choke: eq("approx", "一个孔每秒最多过多少空气", String.raw`\vmd \le 0.58\,\vrh\,\vc\,\vAh`),
  same: eq("derive", "同样的功率重量比，差别只在空气", String.raw`\frac{\mathrm d\vv}{\mathrm d\vt} = \frac{\vPw}{\vm}\,\frac1{\vv} - \frac{\tfrac12\,\vrh\,\vAd}{\vm}\,\vv^2`),
};
