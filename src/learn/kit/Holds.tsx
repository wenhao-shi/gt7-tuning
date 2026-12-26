import type { ReactNode } from "react";

export interface Holding { /** 看的是哪个数 */ name: ReactNode; /** 现在是多少，带单位 */ now: ReactNode; /** 线在哪里，单位和 now 一样 */ limit: ReactNode; /** 这条线是上限还是下限 */ side: "most" | "least"; /** 现在在不在线的这一边。只用来选中间的符号 */ ok: boolean }
/**
 * 几个数，各有一条线：现在是多少，上限或者下限是多少。跟着滑块变，只说现状。
 * 不写“成立”“做到了”这一类话，也不打勾、不变色：读者不是在做题。在线的哪一边，看中间的大于号小于号。
 */
export const Holds = ({ label, items }: { label: string; items: readonly Holding[] }) => (
  <ul className="holds" aria-label={label}>{items.map(({ name, now, limit, side, ok }, i) => (
    <li key={i} data-ok={ok}><span>{name}</span><output>{now}</output><i>{side === "most" ? (ok ? "≤" : ">") : ok ? "≥" : "<"} {side === "most" ? "上限" : "下限"} <data>{limit}</data></i></li>
  ))}</ul>
);
