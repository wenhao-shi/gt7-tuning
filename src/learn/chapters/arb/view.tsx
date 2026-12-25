import { Range } from "../../kit/controls.tsx";
import { STEPS, STOCK, type Bars } from "./model.ts";

/** 两根杆的滑块。后面的章也用它，改的是同一对数 */
export function Sliders({ bars, onChange }: { bars: Bars; onChange: (b: Bars) => void }) {
  const one = (a: "f" | "r", name: string) => <Range name={name} value={bars[a]} from={STOCK[a]} min={1} max={STEPS[a]} step={1} show={(x) => `D${x} / ${STEPS[a]}`} onChange={(x) => onChange({ ...bars, [a]: x })} />;
  return <div className="sliders">{one("f", "前防倾杆")}{one("r", "后防倾杆")}</div>;
}
