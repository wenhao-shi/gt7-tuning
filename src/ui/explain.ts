import { DEG, G, sameSetup, type Setup } from "../physics/car.ts";
import { rideFrequency } from "../physics/rates.ts";
import type { Factor } from "../physics/fit.ts";
import { frontRollShare, limit, steadyState, verdictOf, type Verdict } from "../physics/steady.ts";

export const VERDICT: Record<Verdict, string> = {
  understeer: "推头", neutral: "中性", oversteer: "甩尾",
};
export const FACTOR: Record<Factor, { name: string; up: string; down: string }> = {
  grip: { name: "极限抓地", up: "四轮分担更均匀，极限更高", down: "一根轴提前到极限，整车极限降低" },
  balance: { name: "平衡", up: "转向特性更适合这里的弯速", down: "转向特性偏离这里需要的状态" },
  traction: { name: "出弯牵引", up: "内侧后轮压得更实，更早给油", down: "内侧后轮变轻，给油容易空转" },
  kerb: { name: "路肩与颠簸", up: "单轮更容易独立起伏，更贴地", down: "左右轮互相牵连，压路肩更容易弹跳" },
  response: { name: "变向响应", up: "车身更快站稳，连续变向更利落", down: "车身摆动更慢，变向更拖沓" },
};

/** 对比用的固定横向加速度 */
export const REF_G = 1.2;

export function facts(s: Setup) {
  const st = steadyState(s, REF_G * G), mid = limit(s, "mid");
  return {
    roll: st.roll / DEG,
    share: frontRollShare(s) * 100,
    transferF: st.transfer.f / G,
    transferR: st.transfer.r / G,
    capF: st.capacity.f, capR: st.capacity.r,
    limit: mid.g,
    balance: mid.balance,
    verdict: verdictOf(mid.balance),
    load: st.load,
    freqF: rideFrequency(s, "f"), freqR: rideFrequency(s, "r"),
  };
}

/** 主舞台上方的一句话结论 */
export function headline(a: Setup, b: Setup): string {
  if (sameSetup(a, b)) return "两套设定相同，拖动右侧滑块试试";
  const A = facts(a), B = facts(b);
  const shift = B.balance - A.balance, roll = B.roll / A.roll - 1;
  const rollText = roll < -0.05 ? "侧倾变小" : roll > 0.05 ? "侧倾变大" : "侧倾几乎不变";
  if (Math.abs(shift) < 0.006)
    return rollText === "侧倾几乎不变" ? "变化很小，侧倾和平衡都几乎不变" : `${rollText}，前后平衡几乎不变`;
  const much = Math.abs(shift) > 0.03 ? "明显" : "略微";
  return shift > 0
    ? `${rollText}，前轮负担加重，${much}更容易推头`
    : `${rollText}，后轮负担加重，${much}更容易甩尾`;
}
