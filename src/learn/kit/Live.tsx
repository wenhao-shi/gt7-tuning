import { Component, Suspense, type ReactNode } from "react";
import { useSeen } from "./controls.tsx";

/** 画不出来时留一句话，不拖垮整页 */
class Guard extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? <p className="none">这个浏览器画不了三维画面。下面的文字和图不受影响。</p> : this.props.children; }
}
/** 三维画面的位置。快要看到时才加载，离远了就拆掉，把显存还回去 */
export function Live({ className, children }: { className: string; children: ReactNode }) {
  const [box, near] = useSeen("700px 0px");
  return <div ref={box} className={className}>{near && <Guard><Suspense>{children}</Suspense></Guard>}</div>;
}
