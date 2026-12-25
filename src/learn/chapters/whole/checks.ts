import type { Sum } from "../../chapter.ts";
import { radian, share } from "../../kit/format.ts";
import { plain, used } from "../../model/car.ts";
import { G, REF, TYRE } from "../../model/reference.ts";
import { axleGrip, slipUse } from "../../model/tyre.ts";
import { shareNow, type Hands } from "./start.ts";

const W = REF.mass * G * REF.frontWeight, b = (TYRE.mu0 * TYRE.s) / TYRE.N0, even = axleGrip(TYRE, W, 0), percent = (x: number) => share(x, 1);

const load: Sum = {
  answer: Math.sqrt((0.05 * even) / (2 * b)), within: 0.02, unit: "N",
  slips: [
    { value: Math.sqrt((0.05 * even) / b), say: "少了一个 2。外侧轮和内侧轮各亏 bΔ²，合起来是 2bΔ²。" },
    { value: Math.sqrt((0.05 * W) / (2 * b)), say: "这是重量的 5%。题目问的是抓地的 5%，先算 Δ = 0 时前轴最多能出多少侧向力。" },
  ],
  hint: "先由[axle]算出 Δ = 0 时前轴最多能出多少力，取它的 5%，让它等于 2bΔ²，再解出 Δ。",
  // 算出来的 Δ 摆到图上，下一个实验从它出发
  then: (x) => ({ delta: Math.round(x), lam: null }),
};
export const checks = {
  slip: ({ alpha }: Hands) => { const u = slipUse(TYRE, radian(alpha)); return Math.abs(u - 0.9) < 0.006 ? "" : `现在用掉了 ${percent(u)}，要的是 90%。`; },
  load,
  ends: (s: Hands) => {
    const u = used(plain(REF, shareNow(s)), s.n), low = Math.min(u.f, u.r), high = Math.max(u.f, u.r);
    if (low >= 0.995 && high <= 1.0005) return "";
    if (high > 1.0005) return `${u.f > u.r ? "前" : "后"}轴要出的力超过了它的极限，这样的弯跑不出来。`;
    return Math.abs(u.f - u.r) > 0.005 ? `两根轴还没有一起用满：前轴 ${percent(u.f)}，后轴 ${percent(u.r)}。` : "两根轴差不多了，可是都还没有用满，横向加速度还能再高。";
  },
};
