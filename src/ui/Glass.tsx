import { useId, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";

interface Props extends ComponentPropsWithoutRef<"section"> {
  as?: "section" | "nav" | "div";
  /** 圆角 px */
  radius?: number;
  /** 边缘多宽的一圈会折弯背后的画面 px */
  bend?: number;
}
/** 只有 Chromium 会在 backdrop-filter 里执行 SVG 滤镜。Safari 也说自己支持，画出来却没有效果，所以只能认浏览器 */
const BENDS = typeof navigator !== "undefined" && /Chrom(e|ium)\//.test(navigator.userAgent);
/** 位移图按一半的分辨率画，看不出差别 */
const SCALE = 0.5;
/** 大小停住多久才重画位移图 ms。画一张要十几毫秒，拖动滑块时标题一换行，面板就变高变矮；这段时间先把旧的那张拉伸着用 */
const REST = 150;

/** 位移图：红、绿两个通道是每个像素往哪边借画面，128 是不动。越靠近边缘借得越远，像玻璃的圆边 */
function rim(w: number, h: number, radius: number, bend: number): string {
  const W = Math.max(1, Math.round(w * SCALE)), H = Math.max(1, Math.round(h * SCALE)), R = Math.min(radius, w / 2, h / 2);
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H }), ctx = canvas.getContext("2d")!, img = ctx.createImageData(W, H);
  /** 到圆角矩形边缘的距离，里面为负 */
  const edge = (x: number, y: number) => {
    const qx = Math.abs(x - w / 2) - w / 2 + R, qy = Math.abs(y - h / 2) - h / 2 + R;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - R;
  };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = i / SCALE, y = j / SCALE, at = (j * W + i) * 4, near = Math.min(1, Math.max(0, 1 + edge(x, y) / bend)) ** 3;
    let dx = 0, dy = 0;
    if (near) { dx = edge(x + 1, y) - edge(x - 1, y); dy = edge(x, y + 1) - edge(x, y - 1); }
    const n = Math.hypot(dx, dy) || 1;
    img.data.set([128 - (dx / n) * near * 127, 128 - (dy / n) * near * 127, 128, 255], at);
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

/**
 * 玻璃面板，所有浮在画面上的面板都用它。只管材质，位置和内边距由 className 决定。
 * 不要套在另一块玻璃里：里面那块看不到背后的画面，只会变暗。
 */
export function Glass({ as: Tag = "section", radius = 26, bend = 24, className = "", style, children, ...rest }: Props) {
  const el = useRef<HTMLElement>(null), id = `glass${useId().replace(/\W/g, "")}`;
  const [map, setMap] = useState<{ w: number; h: number; url: string }>();
  useLayoutEffect(() => {
    if (!BENDS) return;
    let w = 0, h = 0, url: string | undefined, timer: ReturnType<typeof setTimeout> | undefined;
    const draw = () => { url = rim(w, h, radius, bend); setMap({ w, h, url }); };
    const make = () => {
      const { offsetWidth, offsetHeight } = el.current!;
      if (!offsetWidth || !offsetHeight || (offsetWidth === w && offsetHeight === h)) return;
      w = offsetWidth; h = offsetHeight;
      if (!url) return draw();
      setMap({ w, h, url });
      clearTimeout(timer); timer = setTimeout(draw, REST);
    };
    make();
    const watch = new ResizeObserver(make);
    watch.observe(el.current!);
    return () => { watch.disconnect(); clearTimeout(timer); };
  }, [radius, bend]);
  return (
    <Tag {...rest} ref={el as React.RefObject<HTMLDivElement>} className={`glass ${className}`}
      style={{ ...style, borderRadius: radius, ...(map && ({ "--glass-bend": `url(#${id})` } as React.CSSProperties)) }}>
      {map && (
        <svg className="absolute size-0" aria-hidden="true">
          <filter id={id} x="0" y="0" width={map.w} height={map.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="soft" />
            <feImage href={map.url} x="0" y="0" width={map.w} height={map.h} preserveAspectRatio="none" result="rim" />
            <feDisplacementMap in="soft" in2="rim" scale="90" xChannelSelector="R" yChannelSelector="G" result="bent" />
            <feColorMatrix in="bent" type="saturate" values="1.7" />
          </filter>
        </svg>
      )}
      {children}
    </Tag>
  );
}
