import type { Sum } from "../../chapter.ts";
import { share } from "../../kit/format.ts";
import { FRONT, lab, lockHz, VALVE } from "./model.ts";
import type { Hands } from "./start.ts";

const five = Math.log(20), hzOf = (k: number, m: number) => Math.sqrt(k / m) / (2 * Math.PI);
/** 冲过头正好 5% 时的阻尼 % */
export const solved = (100 * five) / Math.hypot(Math.PI, five);
const settle: Sum = {
  answer: solved, within: 0.02, unit: "%",
  slips: [
    { value: (100 * five) / Math.PI, say: "分母上的根号漏了。令 L = ln 20 / π，要解的是 ζ/√(1−ζ²) = L。" },
    { value: 5, say: "5% 是冲过头的大小。题目问的是阻尼比。" },
    { value: 100, say: "100% 时一点都不冲过头。允许冲过 5%，阻尼可以再小一些。" },
  ],
  hint: "令[over]等于 0.05，两边取对数：πζ/√(1−ζ²) = ln 20。先两边平方，再解出 ζ。",
  // 算出来的阻尼摆到图上，下一个实验从它出发
  then: (x) => ({ percent: Math.round(x), both: null }),
};
const lock: Sum = {
  answer: lockHz(FRONT), within: 0.02, unit: "Hz",
  slips: [
    { value: hzOf(FRONT.kt, FRONT.ms), say: "锁死以后车轮和车身是一整块，质量要加上车轮自己的。" },
    { value: hzOf(FRONT.kw, FRONT.ms), say: "这是只有弹簧时的。减振器锁死，弹簧两端的距离不变，它出不了力。还在动的是哪一根弹簧？" },
    { value: hzOf(FRONT.kw + FRONT.kt, FRONT.ms + FRONT.mu), say: "弹簧被锁住了，长度不变，它的刚度不该算进来。" },
    { value: lockHz(FRONT) * 2 * Math.PI, say: "这是每秒多少弧度，再除以 2π 就是赫兹。" },
  ],
  hint: "车身和车轮粘成一块，底下只剩轮胎这根弹簧。一块质量压在一根弹簧上，ω² = 刚度 ÷ 质量，再除以 2π 换成赫兹。",
};
export const checks = {
  settle, lock,
  split: ({ valve }: Hands) => {
    const kerb = lab(valve, "kerb"), rough = lab(valve, "rough"), was = lab(VALVE, "rough"), p = (x: number) => share(x, 1);
    if (valve.bump === VALVE.bump && valve.rebound === VALVE.rebound) return "两个滑块都还在原来的位置。";
    for (const [i, name] of [[1, "前"], [3, "后"]] as const) if (rough.variation[i] > was.variation[i] + 0.003) return `粗糙路面上，${name}轮的波动从 ${p(was.variation[i])} 变成了 ${p(rough.variation[i])}。在那里要紧的是哪一个数？`;
    if (kerb.airborne[1] + kerb.airborne[3] > 0) return "压上路肩以后，右侧有一个车轮离地了。总量够不够？";
    return kerb.variation[1] <= 0.29 ? "" : `压上路肩时，右前轮的波动是 ${p(kerb.variation[1])}，要到 29% 以下。`;
  },
};
