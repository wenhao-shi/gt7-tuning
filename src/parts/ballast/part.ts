import { pendingBench, type Part } from "../types.ts";

export interface BallastSpec { /** 滑块推到头时，配重离轴距中点多远 m */ reach: number }
export const ballast = ({ reach }: BallastSpec): Part<"ballast"> =>
  ({ model: (_axle, { mass, position }) => ({ mass, at: (position / 50) * reach }), bench: () => pendingBench("配重") });
