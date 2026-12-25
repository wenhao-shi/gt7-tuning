import { DEFAULT_SETUP, type Preset, type Setup, type SetupKey, type TuningItem } from "../library/index.ts";

/** 预设说的是这一项的全部滑块：没写到的就是默认值。别的调校项不动 */
export const settingsOf = ({ controls }: Pick<TuningItem, "controls">, { b }: Preset): Partial<Setup> =>
  Object.fromEntries(controls.map(({ key }) => [key, b[key] ?? DEFAULT_SETUP[key]]));
/** 现在正好是哪个预设。有一个滑块对不上就不算 */
export const presetOf = (item: Pick<TuningItem, "controls" | "presets">, setup: Setup): Preset | undefined =>
  item.presets.find((p) => Object.entries(settingsOf(item, p)).every(([k, v]) => setup[k as SetupKey] === v));
