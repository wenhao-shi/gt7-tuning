/*
 * 一套调校。键是“调校项.位置”，值用界面显示的单位（档位、N/mm 等），换算在装车时做。
 * 新增调校项时在这里加一行。
 */
export const DEFAULT_SETUP = {
  /** 刀片档位，D1 起 */
  "arb.f": 3, "arb.r": 4,
  /** N/mm */
  "spring.f": 210, "spring.r": 190,
};
export type SetupKey = keyof typeof DEFAULT_SETUP;
export type Setup = Readonly<Record<SetupKey, number>>;
export const sameSetup = (a: Setup, b: Setup) =>
  (Object.keys(a) as SetupKey[]).every((k) => a[k] === b[k]);
