import { expect, test } from "bun:test";
import { DEFAULT_SETUP, ITEM_IDS, ITEMS, type Control, type Setup } from "../library/index.ts";
import { decode, encode, snap } from "./share.ts";

test("只写和默认不同的滑块，读回来一模一样", () => {
  const setup: Setup = { ...DEFAULT_SETUP, "spring.f": 280, "arb.r": 6, "toe.f": -0.15, "camber.r": 0 };
  expect(encode({ setup, item: "toe" })).toBe("item=toe&arb.r=6&spring.f=280&camber.r=0&toe.f=-0.15");
  expect(decode(`#${encode({ setup, item: "toe" })}`)).toEqual({ setup, item: "toe" });
  expect(encode({ setup: DEFAULT_SETUP, item: "arb" })).toBe("item=arb");
});
test("每个滑块的每一格都能写进网址再读回来，不带浮点尾巴", () => {
  for (const c of ITEM_IDS.flatMap((i): Control[] => ITEMS[i].controls)) for (let i = 0; c.min + i * c.step <= c.max + c.step / 2; i++) {
    const v = snap(c, c.min + i * c.step), { setup } = decode(`${c.key}=${v}`);
    expect(setup[c.key]).toBe(v); expect(String(v).length).toBeLessThanOrEqual(5); expect(Object.is(v, -0)).toBe(false);
  }
});
test("默认值都在格子上，否则一读网址就会变", () => {
  for (const c of ITEM_IDS.flatMap((i): Control[] => ITEMS[i].controls)) expect(snap(c, DEFAULT_SETUP[c.key])).toBe(DEFAULT_SETUP[c.key]);
});
test("乱写的网址不会弄坏界面", () => {
  expect(decode("#item=nope&nope=3&__proto__=1&constructor=2&spring.f=abc&spring.r=&arb.f=99&arb.r=-1e9&camber.f=2.04&ride.f=NaN&ride.r=Infinity&toe.r=%zz"))
    .toEqual({ setup: { ...DEFAULT_SETUP, "arb.f": ITEMS.arb.controls[0].max, "arb.r": 1, "camber.f": 2 }, item: undefined });
  for (const junk of ["", "#", "#&&&=", "#%", "#item", "#spring.f"]) expect(decode(junk)).toEqual({ setup: DEFAULT_SETUP, item: undefined });
});
