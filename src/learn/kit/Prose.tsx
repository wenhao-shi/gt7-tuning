import type { CSSProperties, ReactNode } from "react";
import type { Kind } from "../chapter.ts";
import type { Listing } from "./code.ts";
import { KIND, withRefs } from "./math.tsx";

export const Sec = ({ title, children }: { title: string; children: ReactNode }) => <section className="sec"><h2>{title}</h2>{children}</section>;

/** 推理的一步，左边标着它是怎么来的 */
export const Step = ({ kind, children }: { kind: Kind; children: ReactNode }) => (
  <div className="step" data-kind={kind}><b className="kind" title={KIND[kind].note}>{KIND[kind].name}</b><p>{children}</p></div>
);

/** 主要结果的检查：单位对不对，推到极端对不对 */
export const Checks = ({ children }: { children: ReactNode }) => <div className="checks"><b>检查一下</b><ul>{children}</ul></div>;

/** 可以跳过的内容：只放数学复习和旁证 */
export const Aside = ({ title, children }: { title: ReactNode; children: ReactNode }) => <details className="aside"><summary>{title}</summary><div>{children}</div></details>;

/** 正在跑的代码。注释里的 [whole/axle] 变成可以点的式子编号；太长的行折到下一行，比原来多缩进两格，看得出没有完 */
export function Code({ file, code, title = "看看这张图在跑的代码" }: Listing & { title?: string }) {
  return (
    <details className="code">
      <summary>{title}<small>{file}</small></summary>
      <pre tabIndex={0}><code>
        {code.split("\n").map((line, i) => {
          const at = line.search(/\/\*\*|\/\/|^\s*\*/), comment = at < 0 ? "" : line.slice(at);
          return <span key={i} className="row" style={{ "--in": line.search(/\S|$/) } as CSSProperties}>{at < 0 ? line : line.slice(0, at)}{comment && <i>{withRefs(comment)}</i>}{"\n"}</span>;
        })}
      </code></pre>
    </details>
  );
}
