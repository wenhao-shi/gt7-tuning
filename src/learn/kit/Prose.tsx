import type { ReactNode } from "react";
import type { Kind } from "../equations.ts";
import { KIND } from "./math.tsx";
import { LISTINGS, type ListingId } from "./listings.ts";
import { R } from "./math.tsx";
import { EQ_IDS, type EqId } from "../equations.ts";

export const Sec = ({ title, children }: { title: string; children: ReactNode }) => <section className="sec"><h2>{title}</h2>{children}</section>;

/** 推理的一步，左边标着它是怎么来的 */
export const Step = ({ kind, children }: { kind: Kind; children: ReactNode }) => (
  <div className="step" data-kind={kind}><b className="kind" title={KIND[kind].note}>{KIND[kind].name}</b><p>{children}</p></div>
);

/** 主要结果的检查：单位对不对，推到极端对不对 */
export const Checks = ({ children }: { children: ReactNode }) => <div className="checks"><b>检查一下</b><ul>{children}</ul></div>;

/** 可以跳过的内容：只放数学复习和旁证 */
export const Aside = ({ title, children }: { title: string; children: ReactNode }) => <details className="aside"><summary>{title}</summary><div>{children}</div></details>;

/** 正在跑的代码。注释里的 [axle] 变成可以点的式子编号 */
export function Code({ id, title = "看看这张图在跑的代码" }: { id: ListingId; title?: string }) {
  const { file, code } = LISTINGS[id];
  return (
    <details className="code">
      <summary>{title}<small>{file}</small></summary>
      <pre tabIndex={0}><code>
        {code.split("\n").map((line, i) => {
          const at = line.search(/\/\*\*|\/\/|^\s*\*/), comment = at < 0 ? "" : line.slice(at);
          return <span key={i}>{at < 0 ? line : line.slice(0, at)}{comment && <em>{comment.split(/\[(\w+)\]/).map((t, j) => (j % 2 && EQ_IDS.includes(t as EqId) ? <R key={j} eq={t as EqId} /> : j % 2 ? `[${t}]` : t))}</em>}{"\n"}</span>;
        })}
      </code></pre>
    </details>
  );
}
