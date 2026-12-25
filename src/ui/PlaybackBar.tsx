import { useEffect, useRef, useState } from "react";
import { BUMPS } from "../library/index.ts";
import { Glass } from "./Glass.tsx";
import { useLab } from "./lab.ts";
import { clock, duration, onFrame, play, seek } from "./playback.ts";

/** 播放、进度条、过弯还是过颠簸。进度直接写进 DOM，不经过 React */
export function PlaybackBar() {
  const { mode, corner, bump, hideBody, show, showBump, set } = useLab(), bar = useRef<HTMLInputElement>(null), [playing, setPlaying] = useState(clock.playing);
  useEffect(() => onFrame(() => {
    const el = bar.current!, end = duration();
    el.value = String(clock.t / end);
    el.style.setProperty("--at", `${(clock.t / end) * 100}%`);
    el.setAttribute("aria-valuetext", `${clock.t.toFixed(1)} 秒，共 ${end.toFixed(1)} 秒`);
    // 值没变时 React 不会重画
    setPlaying(clock.playing);
  }), []);
  return (
    <Glass className="playback" aria-label="回放">
      <button className="pill" onClick={() => play(!clock.playing)}>{playing ? "暂停" : "播放"}</button>
      <input ref={bar} type="range" className="scrub" aria-label="回放进度" min={0} max={1} step={0.001} defaultValue={0}
        onChange={(e) => { play(false); set({ phase: undefined }); seek(e.target.valueAsNumber * duration()); }} />
      <button className="pill" aria-pressed={mode === "corner"} onClick={() => show(corner, "mid")}>过弯</button>
      <button className="pill" aria-pressed={mode === "bump"} onClick={() => showBump(bump)}>过颠簸</button>
      {mode === "bump" && BUMPS.map((b, i) => <button key={b.id} className="pill" aria-pressed={i === bump} onClick={() => showBump(i)}>{b.name}</button>)}
      <button className="pill" aria-pressed={hideBody} onClick={() => set({ hideBody: !hideBody })}>隐藏车身</button>
    </Glass>
  );
}
