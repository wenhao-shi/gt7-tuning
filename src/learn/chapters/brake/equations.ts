import { eq } from "../../chapter.ts";

// 公式里的中文要写成 ${"…"}：直接写在 String.raw 里，打包时会变成转义字符

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  bar: eq("derive", "平衡杆把脚的力分成两份", String.raw`\frac{\vSf}{\vSr} = \frac{\vxr}{\vxf}`),
  torque: eq("fit", "油压换来多大的制动力矩", String.raw`\vM = 2\,\vmup\,\vpb\,\vAc\,\vrd`),
  ground: eq("approx", "力矩换来地面的力", String.raw`\vX = \frac{\vM}{\vrw}`),
  share: eq("define", "前后按固定的比例分", String.raw`\vXf = \vbe\,\vX,\qquad \vXr = (1-\vbe)\,\vX,\qquad \vX = \vm\vg\,\vd`),
  loads: eq("derive", "刹车时重量往前搬", String.raw`\vNf = \vm\vg\left(\frac{\vlr}{\vL}+\frac{\vh}{\vL}\,\vd\right),\qquad \vNr = \vm\vg\left(\frac{\vlf}{\vL}-\frac{\vh}{\vL}\,\vd\right)`),
  ideal: eq("derive", "两根轴一样吃力的比例", String.raw`\vbes = \frac{\vlr}{\vL}+\frac{\vh}{\vL}\,\vd`),
  best: eq("derive", "刹得最狠的比例", String.raw`\vbe = \frac{\vlr}{\vL}+\frac{\vh}{\vL}\,\vmu`),
  slide: eq("approx", "锁死的轮子出的力", String.raw`\vFl = \vmu\vN,\qquad \text{${"方向和它的运动相反"}}`),
  loose: eq("derive", "车头歪一点，侧向力长多少", String.raw`\frac{\vFs}{\vpsi} \approx \begin{cases}\dfrac{3}{\vas}\sqrt{(\vmu\vN)^2-\vFx^2} & \text{${"还在滚"}}\\[8pt] \vmu\vN & \text{${"锁死"}}\end{cases}`),
  yaw: eq("derive", "车头会不会越转越快", String.raw`\vIz\,\ddot{\vpsi} \approx \begin{cases}+\,(\vC\,\vlf-\vFl\,\vlr)\,\vpsi & \text{${"后轴锁死"}}\\[6pt] -\,(\vC\,\vlr-\vFl\,\vlf)\,\vpsi & \text{${"前轴锁死"}}\end{cases}`),
  left: eq("approx", "刹车用掉一些，侧面还剩多少", String.raw`\vFs \le \sqrt{\vFax^2-\vFx^2}`),
  turning: eq("derive", "一边刹车一边拐弯，两根轴各要什么（都除以 mg）", String.raw`\begin{array}{l|ccc} & \text{${"侧向"}} & \text{${"制动"}} & \text{${"压着"}}\\ \hline \text{${"前轴"}} & \vn\,\frac{\vlr}{\vL} & \vbe\,\vd & \frac{\vlr}{\vL}+\frac{\vh}{\vL}\vd\\[6pt] \text{${"后轴"}} & \vn\,\frac{\vlf}{\vL} & (1-\vbe)\,\vd & \frac{\vlf}{\vL}-\frac{\vh}{\vL}\vd\end{array}`),
  hardware: eq("derive", "制动器的比例和轮胎的比例差在发动机", String.raw`\vbe = \vbeh\left(1-\frac{\vE}{\vX}\right)`),
};
