import { beforeEach, expect, test } from "bun:test";
import { DEFAULT_SETUP, ITEM_IDS, ITEMS, type TuningItem } from "../library/index.ts";
import { useLab } from "./lab.ts";
import { presetOf, settingsOf } from "./presets.ts";

const items: TuningItem[] = ITEM_IDS.map((i) => ITEMS[i]), lab = () => useLab.getState();
beforeEach(() => lab().reset());

test("只有每个滑块都对上才算某个预设：预设没写到的滑块动过，就不算", () => {
  const ride: TuningItem = ITEMS.ride, rear = ride.presets.find((p) => !("ride.f" in p.b))!;
  expect(presetOf(ride, { ...DEFAULT_SETUP, ...rear.b })).toBe(rear);
  expect(presetOf(ride, { ...DEFAULT_SETUP, ...rear.b, "ride.f": 70 })).toBeUndefined();
  // 别的项改没改，不影响
  expect(presetOf(ride, { ...DEFAULT_SETUP, ...rear.b, "arb.f": 6 })).toBe(rear);
  for (const item of items) expect(presetOf(item, DEFAULT_SETUP)).toBeUndefined();
});
test.each(items.map((i) => [i.id, i] as const))("%s，不管先动过什么，点了预设，这一项没写到的滑块都回到默认，亮的就是它；别的项不动", (_, item) => {
  for (const p of item.presets) {
    lab().reset();
    const other = item.id === "arb" ? "spring.f" : "arb.f", moved = other === "arb.f" ? 6 : 200;
    lab().change({ ...Object.fromEntries(item.controls.map((c) => [c.key, c.max])), [other]: moved });
    lab().change(settingsOf(item, p));
    expect(lab().setup).toEqual({ ...DEFAULT_SETUP, ...p.b, [other]: moved });
    expect(presetOf(item, lab().setup)).toBe(p);
  }
});
