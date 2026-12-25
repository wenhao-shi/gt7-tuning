import { codeOf } from "./code.ts" with { type: "macro" };

/** 每个实验背后正在跑的代码 */
export const LISTINGS = {
  slip: { file: "learn/sim/tyre.ts", code: codeOf("../sim/tyre.ts", "slipUse", "grip") },
  load: { file: "learn/sim/tyre.ts", code: codeOf("../sim/tyre.ts", "grip", "axleGrip") },
  ends: { file: "learn/sim/car.ts", code: codeOf("../sim/car.ts", "moved", "used", "limits", "balance") },
  bench: { file: "parts/arb/law.ts", code: codeOf("../../parts/arb/law.ts", "bladeAngle", "polar", "arbCompliance", "arbRate") },
  share: { file: "learn/sim/roll.ts", code: codeOf("../sim/roll.ts") },
  all: { file: "learn/sim/", code: [codeOf("../sim/tyre.ts"), codeOf("../sim/car.ts"), codeOf("../sim/roll.ts")].join("\n\n\n") },
};
export type ListingId = keyof typeof LISTINGS;
