import { pendingBench, type Part } from "../types.ts";
import { diffModel, type DiffSpec } from "./law.ts";

export const differential = (spec: DiffSpec): Part<"diff"> => ({ model: (_axle, setting) => diffModel(spec, setting), bench: () => pendingBench("差速器") });
