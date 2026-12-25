import { useEffect, useMemo, useState } from "react";
import { trackFit, type CarModel, type CornerFit, type Factor } from "../engine/index.ts";
import { FACTOR, TRACKS, type Corner } from "../library/index.ts";
import { cornerWord, runoffNote, trackWord } from "./explain.ts";
import { useLab } from "./store.ts";
import { Key } from "./Timeline.tsx";

const signed = (d: number) => `${d > 0 ? "+" : d < 0 ? "−" : ""}${Math.abs(d).toFixed(1)}`;

type Fit = ReturnType<typeof trackFit<Corner>>;
/**
 * 四条赛道的评分。每个弯都要模拟一遍才知道会不会冲出路面，全算约 10 ms，会拖慢滑块。
 * 所以正在看的赛道立刻算，其余的随后一条一条算；没算完时为 undefined，不显示旧结论。
 */
function useFits(cars: { a: CarModel; b: CarModel }, index: number): (Fit | undefined)[] {
  const now = useMemo(() => trackFit(cars.a, cars.b, TRACKS[index].corners), [cars, index]);
  const [rest, setRest] = useState<{ cars?: typeof cars; fits: Fit[] }>({ fits: [] });
  useEffect(() => {
    const fits: Fit[] = [];
    const step = () => {
      fits.push(trackFit(cars.a, cars.b, TRACKS[fits.length].corners));
      if (fits.length === TRACKS.length) setRest({ cars, fits });
      else id = window.setTimeout(step);
    };
    let id = window.setTimeout(step);
    return () => clearTimeout(id);
  }, [cars]);
  return TRACKS.map((_, i) => (i === index ? now : rest.cars === cars ? rest.fits[i] : undefined));
}

const Off = ({ children }: { children: React.ReactNode }) => <span className="text-xs leading-4 text-warn">{children}</span>;

function Bars({ corners, scale, selected, onSelect, full }: {
  corners: CornerFit<Corner>[]; scale: number; selected: number; onSelect?: (i: number) => void; full: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div className="flex h-full min-h-0 items-stretch">
      {corners.map((fit, i) => {
        const { corner, delta, runoff } = fit;
        const h = `${(Math.abs(delta) / scale) * (full ? 84 : 100)}%`;
        const Tag = onSelect ? "button" : "div";
        return (
          <Tag key={corner.name} onClick={onSelect && (() => onSelect(i))}
            aria-pressed={onSelect ? i === selected : undefined}
            aria-label={onSelect ? [corner.name, cornerWord(fit), signed(delta), runoffNote(fit)].filter(Boolean).join("，") : undefined}
            onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}
            className={`flex min-w-0 flex-1 flex-col rounded ${onSelect ? "hover:bg-raised" : ""} ${full && i === selected ? "bg-raised" : ""}`}>
            <span className="flex flex-1 flex-col items-center justify-end">
              {full && (hover === i || i === selected) && delta >= 0 && <Num v={delta} />}
              {delta > 0 && <span className="w-1/3 max-w-6 rounded-t bg-b" style={{ height: h }} />}
            </span>
            <span className="h-px w-full bg-dim" />
            <span className="flex flex-1 flex-col items-center">
              {delta < 0 && <span className="w-1/3 max-w-6 rounded-b bg-a" style={{ height: h }} />}
              {full && (hover === i || i === selected) && delta < 0 && <Num v={delta} />}
            </span>
            {/* 琥珀色只表示警示：这个弯会冲出路面 */}
            {full ? <span className="h-4 text-center"><Off>{runoff && "冲出"}</Off></span>
              : <span className={`mx-auto mt-0.5 size-1.5 shrink-0 rounded-full ${runoff ? "bg-warn" : ""}`} />}
            {!full && <span className="hidden truncate px-0.5 pt-1 text-center text-xs text-dim @2xl:block">{corner.name}</span>}
            {full && <span className="h-11 px-1 pt-1 text-center text-xs leading-tight text-balance">{corner.name}</span>}
          </Tag>
        );
      })}
    </div>
  );
}
const Num = ({ v }: { v: number }) => <span className="font-num py-0.5 text-xs">{signed(v)}</span>;

export function TrackPane({ main }: { main: boolean }) {
  const { cars, trackIndex, cornerIndex, selectTrack, selectCorner, set } = useLab();
  const fits = useFits(cars, trackIndex), fit = fits[trackIndex]!, track = TRACKS[trackIndex], total = trackWord(fit);
  // 刻度固定，切换赛道、拖动滑块时柱高都可以直接比较。只有差别特别大时才放宽
  const scale = Math.max(4, ...fit.corners.map((c) => Math.abs(c.delta)));
  if (!main)
    return (
      <div className="flex h-full flex-col px-4 pt-9 pb-3">
        <p className="text-sm"><span className="mr-3 inline-block">{track.name}：{total.verdict}</span><span className="inline-block"><Off>{total.off}</Off></span></p>
        <div className="@container mt-1 min-h-0 flex-1">
          <Bars corners={fit.corners} scale={scale} selected={cornerIndex} full={false} />
        </div>
      </div>
    );
  const sel = fit.corners[cornerIndex];
  const sum = Object.values(sel.parts).reduce((n, v) => n + v, 0);
  const parts = (Object.entries(sel.parts) as [Factor, number][])
    .filter(([, v]) => Math.abs(v) >= 0.05)
    .sort((p, q) => Math.abs(q[1]) - Math.abs(p[1]));
  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto px-6 pt-24 pb-5">
      <div className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="选择赛道">
        {TRACKS.map((t, i) => {
          const f = fits[i], w = f && trackWord(f);
          return <button key={t.id} onClick={() => selectTrack(i)} aria-pressed={i === trackIndex}
            className={`rounded px-3 py-2 text-left ${i === trackIndex ? "bg-raised" : "hover:bg-panel"}`}>
            <span className="block font-semibold">{t.name}</span>
            <span className="block text-xs">{w ? w.verdict : "计算中…"}</span>
            <span className="mt-0.5 block text-xs text-dim">{t.trait}</span>
            <span className="mt-0.5 block h-4 leading-4"><Off>{w?.off}</Off></span>
          </button>;
        })}
      </div>
      <div className="flex min-h-52 flex-1 flex-col">
        <div className="mb-1 flex flex-wrap gap-x-5 gap-y-1 text-xs text-dim">
          <span className="flex items-center gap-1.5"><Key which="b" label={false} />向上：改后更适合</span>
          <span className="flex items-center gap-1.5"><Key which="a" label={false} />向下：原始更适合</span>
          <span><Off>冲出</Off>：同样的操作会冲出路面</span>
        </div>
        <div className="min-h-0 flex-1">
          <Bars corners={fit.corners} scale={scale} selected={cornerIndex} onSelect={selectCorner} full />
        </div>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-t border-line pt-3">
        <div className="min-w-0 flex-1 basis-72 text-sm">
          <h3 className="mr-3 inline-block font-semibold">{sel.corner.name}：{cornerWord(sel)}</h3>
          {sel.runoff && <span className="text-warn">{runoffNote(sel)}</span>}
          {sel.runoff && sum > 0.05 && <p className="mt-1">单看下面几项是 {signed(sum)}，但路都留不住，不算更适合。</p>}
          {parts.length === 0 ? (
            <p className="mt-1 text-dim">两套设定在这个弯没有差别。</p>
          ) : (
            <ul className="mt-1 space-y-0.5">
              {parts.slice(0, 3).map(([k, v]) => (
                <li key={k}>
                  <span className="font-num mr-2 inline-block w-10 text-right text-xs">{signed(v)}</span>
                  {FACTOR[k].name}：<span className="text-dim">{v > 0 ? FACTOR[k].up : FACTOR[k].down}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-xs text-dim">1 分约等于 1% 的过弯抓地。换算和弯道数据都是估计值，不代表圈速。还没有计入下压力和车高，会低估加硬的好处。</p>
        </div>
        <button onClick={() => set({ view: "motion" })}
          className="shrink-0 rounded bg-text px-4 py-2 text-sm font-semibold text-ink hover:bg-white">
          看这个弯的动态
        </button>
      </div>
    </div>
  );
}
