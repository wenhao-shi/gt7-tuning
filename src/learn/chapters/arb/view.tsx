import type { ReactNode } from "react";
import { Range } from "../../kit/controls.tsx";
import { STEPS, STOCK, type Bars } from "./model.ts";

/** 两根杆的滑块。后面的章也用它，改的是同一对数。letters 在名字后面写上它改的是哪个量 */
export function Sliders({ bars, onChange, letters }: { bars: Bars; onChange: (b: Bars) => void; letters?: Record<"f" | "r", { of: string; name: ReactNode }> }) {
  const one = (a: "f" | "r", name: string) => <Range name={letters ? <>{name} {letters[a].name}</> : name} of={letters?.[a].of} value={bars[a]} from={STOCK[a]} min={1} max={STEPS[a]} step={1} show={(x) => `D${x} / ${STEPS[a]}`} onChange={(x) => onChange({ ...bars, [a]: x })} />;
  return <div className="sliders">{one("f", "前防倾杆")}{one("r", "后防倾杆")}</div>;
}
