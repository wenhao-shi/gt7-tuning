import { pendingBench, type Part } from "../types.ts";
import { tyreModel, type TyreSpec } from "./law.ts";

export const tyre = (spec: TyreSpec): Part<"tyre"> => ({ model: () => tyreModel(spec), bench: () => pendingBench("轮胎") });
