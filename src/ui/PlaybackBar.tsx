import { useEffect, useRef, useState } from "react";
import { BUMPS } from "../library/index.ts";
import { Charts } from "./Charts.tsx";
import { Glass } from "./Glass.tsx";
import { useLab } from "./lab.ts";
import { clock, duration, onFrame, play, seek } from "./playback.ts";

/** 播放、进度条、过弯还是过颠簸。进度直接写进 DOM，不经过 React */
export function PlaybackBar() {
  const { mode, corner, bump, show, showBump, set } = useLab(), bar = useRef<HTMLInputElement>(null), [playing, setPlaying] = useState(clock.playing);
  useEffect(() => onFrame(() => {
    const el = bar.current!, end = duration();
    el.value = String(clock.t / end);
    el.style.setProperty("--at", `${(clock.t / end) * 100}%`);
    el.setAttribute("aria-valuetext", `${clock.t.toFixed(1)} 秒，共 ${end.toFixed(1)} 秒`);
    // 值没变时 React 不会重画
    setPlaying(clock.playing);
  }), []);
  const seg = (on: boolean, name: string, go: () => void) => <button key={name} className="pill" aria-pressed={on} onClick={go}>{name}</button>;
  return (
    <Glass className="playback" radius={34} aria-label="回放">
      <div className="transport">
        <button className="play" aria-label={playing ? "暂停" : "播放"} onClick={() => play(!clock.playing)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? "M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" : "M8 5l11 7-11 7z"} /></svg>
        </button>
        <input ref={bar} type="range" className="scrub" aria-label="回放进度" min={0} max={1} step={0.005} defaultValue={0}
          onChange={(e) => { play(false); set({ phase: undefined }); seek(e.target.valueAsNumber * duration()); }} />
        {mode === "bump" && <div className="seg" role="group" aria-label="路面">{BUMPS.map((b, i) => seg(i === bump, b.name, () => showBump(i)))}</div>}
        <div className="seg" role="group" aria-label="看什么">{seg(mode === "corner", "过弯", () => show(corner, "mid"))}{seg(mode === "bump", "过颠簸", () => showBump(bump))}</div>
      </div>
      <Charts />
    </Glass>
  );
}
