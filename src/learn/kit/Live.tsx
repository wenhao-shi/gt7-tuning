import { Component, lazy, Suspense, useEffect, useState, type ComponentType, type ReactNode } from "react";
import { useSeen } from "./controls.tsx";

/** 画不出来时留一句话，不拖垮整页。线条图还在 */
class Guard extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? <p className="none">这个浏览器画不了三维画面，这里用线条图代替。</p> : this.props.children; }
}
const idle = (f: () => void) => { const t = setTimeout(f, 600); return () => clearTimeout(t); };

/**
 * 一幅三维画面：`const Bench = live(() => import("./Bench.tsx"))`，用的时候 `<Bench className="bench3d" still={<Sketch … />} step={3} />`。
 * - still 是线条图，一直垫在下面。三维画面第一次画出来以前、标签页在后台时、浏览器画不了时，看到的都是它
 * - 页面空下来就先下载；离屏幕还有两屏时装上，之后不再拆，来回滚不会重来。翻到别的页才一起拆掉
 */
export function live<P extends object>(load: () => Promise<{ default: ComponentType<P> }>) {
  const View = lazy(load) as unknown as ComponentType<P>;
  return function Live({ className, still, ...props }: P & { className: string; still: ReactNode }) {
    const [box, near] = useSeen<HTMLDivElement>("200% 0px"), [on, setOn] = useState(false);
    useEffect(() => { if (near) setOn(true); }, [near]);
    useEffect(() => idle(() => void load().catch(() => {})), []);
    return <div ref={box} className={`live ${className}`}><div aria-hidden={on || undefined}>{still}</div>{on && <Guard><Suspense><View {...(props as unknown as P)} /></Suspense></Guard>}</div>;
  };
}
