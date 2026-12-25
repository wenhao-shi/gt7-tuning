import { useId } from "react";
import { project, type View } from "./camera.ts";
import type { Stroke } from "./strokes.ts";

/**
 * 三维画面的线条版，和三维画面同一个镜头、同一套位置，垫在它下面。
 * 三维画面还没画出来、或者这个浏览器画不了时，看到的是它，不会是一块黑。
 */
export function Sketch({ view, label, strokes }: { view: View; label: string; strokes: Stroke[] }) {
  const see = project(view), [w, h] = view.half, wide = (w / h) * 100, head = useId();
  return (
    <svg className="sketch" viewBox={`${-wide} -100 ${2 * wide} 200`} role="img" aria-label={label}>
      <marker id={head} viewBox="0 0 10 10" refX={7} refY={5} markerWidth={3.4} markerHeight={3.4} orient="auto"><path className="tip" d="M0 0L10 5L0 10Z" /></marker>
      {strokes.map(({ at, as, size = 0.012 }, i) => <polyline key={i} className={as} strokeWidth={Math.max(1, (size / h) * 100)} markerEnd={as === "force" ? `url(#${head})` : undefined} points={at.map((p) => see(p).map((v, k) => (k ? -100 * v : 100 * v).toFixed(1)).join()).join(" ")} />)}
    </svg>
  );
}
