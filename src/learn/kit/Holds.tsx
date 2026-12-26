import type { ReactNode } from "react";

export interface Holding { /** 要成立的是什么 */ name: ReactNode; /** 现在成不成立 */ ok: boolean; /** 现在的数 */ now: ReactNode }
/**
 * 几个条件，每个旁边说现在成不成立。跟着滑块变，只是说明现状：不算分，不庆祝，也不用红色。
 * 成立是一个实心的点，不成立是一个空心的圈，后面再写一遍字，所以不靠颜色分。
 */
export const Holds = ({ label, items }: { label: string; items: readonly Holding[] }) => (
  <ul className="holds" aria-label={label}>{items.map(({ name, ok, now }, i) => (
    <li key={i} data-ok={ok}><svg viewBox="0 0 12 12" aria-hidden="true"><circle cx={6} cy={6} r={4.4} /></svg><i>{ok ? "成立" : "不成立"}</i><span>{name}</span><output>{now}</output></li>
  ))}</ul>
);
