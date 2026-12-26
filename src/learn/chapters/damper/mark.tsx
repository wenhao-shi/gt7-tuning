import type { ReactNode } from "react";
import { A, It, Letter, Show, Sub, type Live, type P2 } from "../../kit/draw.tsx";

/** 公用的 Letter 不认得这几个字母（kit/draw.tsx 的希腊字母表里没有，或者带横线），在这里自己写 */
const GLYPH: Record<string, [string, string?]> = {
  ze: ["ζ"], eta: ["η"], om: ["ω"], omo: ["ω", "1"], omt: ["ω", "2"], oml: ["ω", "锁"], omx: ["ω", "×"], kst: ["k", "串"], Fm: ["F\u0304"], vm: ["|ẏ − ż|"],
};
export const L = ({ s }: { s: string }) => { const own = GLYPH[s]; return own ? <><It>{own[0]}</It>{own[1] && <Sub>{own[1]}</Sub>}</> : <Letter s={`damper/${s}`} />; };
const now = <T,>(x: Live<T>, t: number) => (typeof x === "function" ? (x as (t: number) => T)(t) : x);
/** 和 kit/draw.tsx 的 Mark 一样，只是字母用上面的 L，写在这一章的名下 */
export function Mark({ s, at, anchor, on, before, after, say, children }: { s: string; at: Live<P2>; anchor?: "start" | "middle" | "end"; on?: (t: number) => number; before?: ReactNode; after?: ReactNode; say?: string; children?: ReactNode }) {
  return (
    <Show on={on}><g className="def" data-s={`damper/${s}`}>{children}
      <A as="text" x={(t: number) => now(at, t)[0]} y={(t: number) => now(at, t)[1]} textAnchor={anchor}>{before}<L s={s} />{after}{say && <tspan className="say-more">{`\u2002${say}`}</tspan>}</A>
    </g></Show>
  );
}
