import { useMemo, useState } from "react";
import { trackFit, type CornerFit, type Factor } from "../engine/index.ts";
import { FACTOR, TRACKS, type Corner } from "../library/index.ts";
import { useLab } from "./store.ts";
import { Key } from "./Timeline.tsx";

const word = (d: number) =>
  Math.abs(d) < 0.25 ? "差别不大" : d > 0 ? (d > 1.5 ? "改后明显更适合" : "改后略适合")
    : d < -1.5 ? "原始明显更适合" : "原始略适合";
const signed = (d: number) => `${d > 0 ? "+" : d < 0 ? "−" : ""}${Math.abs(d).toFixed(1)}`;

function Bars({ corners, scale, selected, onSelect, full }: {
  corners: CornerFit<Corner>[]; scale: number; selected: number; onSelect?: (i: number) => void; full: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div className="flex h-full min-h-0 items-stretch">
      {corners.map(({ corner, delta }, i) => {
        const h = `${(Math.abs(delta) / scale) * (full ? 84 : 100)}%`;
        const Tag = onSelect ? "button" : "div";
        return (
          <Tag key={corner.name} onClick={onSelect && (() => onSelect(i))}
            aria-pressed={onSelect ? i === selected : undefined}
            aria-label={onSelect ? `${corner.name}，${word(delta)}，${signed(delta)}` : undefined}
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
            {!full && <span className="hidden truncate px-0.5 pt-1 text-center text-xs text-dim @2xl:block">{corner.name}</span>}
            {full && <span className="h-11 px-1 pt-2 text-center text-xs leading-tight text-balance">{corner.name}</span>}
          </Tag>
        );
      })}
    </div>
  );
}
const Num = ({ v }: { v: number }) => <span className="font-num py-0.5 text-xs">{signed(v)}</span>;

export function TrackPane({ main }: { main: boolean }) {
  const { cars, trackIndex, cornerIndex, selectTrack, selectCorner, set } = useLab();
  const fits = useMemo(() => TRACKS.map((track) => ({ track, ...trackFit(cars.a, cars.b, track.corners) })), [cars]);
  const fit = fits[trackIndex];
  // 四条赛道共用一个刻度，切换赛道时柱高可以直接比较；下限避免微小差异被放大
  const scale = Math.max(4, ...fits.flatMap((f) => f.corners.map((c) => Math.abs(c.delta))));
  if (!main)
    return (
      <div className="flex h-full flex-col px-4 pt-9 pb-3">
        <p className="text-sm">{fit.track.name}：{word(fit.delta)}</p>
        <div className="@container mt-1 min-h-0 flex-1">
          <Bars corners={fit.corners} scale={scale} selected={cornerIndex} full={false} />
        </div>
      </div>
    );
  const sel = fit.corners[cornerIndex];
  const parts = (Object.entries(sel.parts) as [Factor, number][])
    .filter(([, v]) => Math.abs(v) >= 0.05)
    .sort((p, q) => Math.abs(q[1]) - Math.abs(p[1]));
  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto px-6 pt-24 pb-5">
      <div className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="选择赛道">
        {fits.map((f, i) => (
          <button key={f.track.id} onClick={() => selectTrack(i)} aria-pressed={i === trackIndex}
            className={`rounded px-3 py-2 text-left ${i === trackIndex ? "bg-raised" : "hover:bg-panel"}`}>
            <span className="block font-semibold">{f.track.name}</span>
            <span className="block text-xs">{word(f.delta)}</span>
            <span className="mt-0.5 block text-xs text-dim">{f.track.trait}</span>
          </button>
        ))}
      </div>
      <div className="flex min-h-56 flex-1 flex-col">
        <div className="mb-1 flex gap-5 text-xs text-dim">
          <span className="flex items-center gap-1.5"><Key which="b" label={false} />向上：改后更适合</span>
          <span className="flex items-center gap-1.5"><Key which="a" label={false} />向下：原始更适合</span>
        </div>
        <div className="min-h-0 flex-1">
          <Bars corners={fit.corners} scale={scale} selected={cornerIndex} onSelect={selectCorner} full />
        </div>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-t border-line pt-3">
        <div className="min-w-0 text-sm">
          <h3 className="font-semibold">{sel.corner.name}：{word(sel.delta)}</h3>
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
          <p className="mt-2 text-xs text-dim">分数只用于比较两套设定。弯道数据为近似值，不代表圈速。</p>
        </div>
        <button onClick={() => set({ view: "motion" })}
          className="shrink-0 rounded bg-text px-4 py-2 text-sm font-semibold text-ink hover:bg-white">
          看这个弯的动态
        </button>
      </div>
    </div>
  );
}
