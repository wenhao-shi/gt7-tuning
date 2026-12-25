import { eq } from "../../chapter.ts";

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  closed: eq("derive", "只看位置的力，来回一趟做的功是零", String.raw`\oint F(\vz)\,\mathrm d\vz = 0`),
  share: eq("derive", "每晃一个来回，收走几成能量", String.raw`\frac{\vWo}{\vEo} = \frac{\pi\,\vcw\,\vom\,\vX^2}{\tfrac12\,\vkw\,\vX^2} = \frac{2\pi\,\vcw\,\vom}{\vkw}`),
  pipe: eq("derive", "细长的孔：压差和速度成正比", String.raw`\vdp = \frac{8\pi\,\veta\,\vLh}{\vAh^2}\,\vQ`),
  jet: eq("approx", "短的孔：压差和速度的平方成正比", String.raw`\vdp = \frac{\vro}{2}\left(\frac{\vQ}{\vAh}\right)^{2}`),
  valve: eq("approx", "会自己开大的孔", String.raw`\vQ \propto \vdp\cdot\sqrt{\vdp} \qquad\Rightarrow\;\; \vFd \propto \vvd^{\,2/3}`),
  law: eq("fit", "实验室用的减振器：两段直线", String.raw`\vFd = \vcd\,\vvd\;\;(\vvd\le\vvk),\qquad \vFd = \vcd\,\vvk+\tfrac12\vcd\,(\vvd-\vvk)\;\;(\vvd>\vvk)`),
  wheel: eq("derive", "从减振器折算到车轮", String.raw`\vcw = \frac{\vcd}{\vi^2}`),
  zeta: eq("derive", "阻尼比", String.raw`\vze = \frac{\vcw}{2\sqrt{\vkw\,\vms}}`),
  over: eq("derive", "第一次冲过头几成", String.raw`\exp\!\left(-\frac{\pi\,\vze}{\sqrt{1-\vze^2}}\right)`),
  two: eq("derive", "一个角，两个质量", String.raw`\begin{aligned}&\begin{pmatrix}\vms&0\\0&\vmw\end{pmatrix}\!\begin{pmatrix}\ddot{\vz}\\\ddot{\vy}\end{pmatrix} +\vcw\begin{pmatrix}1&-1\\-1&1\end{pmatrix}\!\begin{pmatrix}\dot{\vz}\\\dot{\vy}\end{pmatrix}\\[4pt]&\quad+\begin{pmatrix}\vkw&-\vkw\\-\vkw&\vkw+\vkt\end{pmatrix}\!\begin{pmatrix}\vz\\\vy\end{pmatrix} = \begin{pmatrix}0\\\vkt\,\vr\end{pmatrix}\end{aligned}`),
  modes: eq("approx", "两种晃法的快慢", String.raw`\vomo^2 \approx \frac{1}{\vms}\,\frac{\vkw\vkt}{\vkw+\vkt},\qquad \vomt^2 \approx \frac{\vkw+\vkt}{\vmw}`),
  state: eq("derive", "写成一阶以后的矩阵", String.raw`\begin{pmatrix}0&0&1&0\\[4pt]0&0&0&1\\[4pt]-\frac{\vkw}{\vms}&\frac{\vkw}{\vms}&-\frac{\vcw}{\vms}&\frac{\vcw}{\vms}\\[7pt]\frac{\vkw}{\vmw}&-\frac{\vkw+\vkt}{\vmw}&\frac{\vcw}{\vmw}&-\frac{\vcw}{\vmw}\end{pmatrix}`),
  contact: eq("derive", "接地力为什么会变", String.raw`\vN - (\vms+\vmw)\vg = \vms\,\ddot{\vz} + \vmw\,\ddot{\vy}`),
  cross: eq("approx", "加阻尼从哪里开始变成坏事", String.raw`\vomx^2 \approx \frac{1}{\vms}\,\frac{2\,\vkst\,\vkt}{\vkst+\vkt}`),
  jack: eq("derive", "回弹更硬，车身就被越拉越低", String.raw`\vFm = \tfrac12\,\vvm\,(\vcr-\vcb)`),
};
