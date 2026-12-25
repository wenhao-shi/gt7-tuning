import { eq } from "../../chapter.ts";

export const equations = {
  turn: eq("approx", "两个后轮转得一样快时，毛根错开的差", String.raw`\vsxi-\vsxo \approx \frac{\vT}{\vR}`),
  equal: eq("derive", "开放式差速器：扭矩永远平分，转速随便差", String.raw`\vMi = \vMo = \tfrac12\vMd,\qquad \vomi+\vomo = 2\,\vom`),
  gap: eq("approx", "转得一样快时，两个后轮的力差多少方向", String.raw`\frac{\vFxi}{\vFyi}-\frac{\vFxo}{\vFyo} = \frac{\vkx}{\vk}\,\frac{\vT}{\vR\tan\valr}`),
  apart: eq("derive", "焊死的后轴，内侧比外侧多推多少", String.raw`\vPd = \underbrace{\frac{2\vFyi\vFyo}{\vFr}\,\frac{\vkx}{\vk}\,\frac{\vT}{\vR\tan\valr}}_{\text{路不一样长}}\;-\;\underbrace{\vP\,\frac{\vFyo-\vFyi}{\vFr}}_{\text{压得不一样重}}`),
  yaw: eq("derive", "左右推得不一样，两根轴要出的侧向力", String.raw`\vFf = \vn\,\vWf + \frac{\vPd\,\vT}{2\vL},\qquad \vFr = \vn\,\vWr - \frac{\vPd\,\vT}{2\vL}`),
  ramp: eq("derive", "给油能换来多少夹紧", String.raw`\vbe = \frac{\vmc\,\vfc\,\vrm}{\vrp\tan\vep}`),
  hold: eq("derive", "离合片最多扛得住多少", String.raw`|\vPd| \le \frac{\vMh}{\vrw},\qquad \vMh = \vMz + \vbe\,|\vMd|`),
};
