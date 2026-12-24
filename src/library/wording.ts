import type { Factor, Verdict } from "../engine/index.ts";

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
