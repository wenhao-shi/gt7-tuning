import * as THREE from "three";
import { once } from "./geometry.ts";

const std = (color: string, metalness: number, roughness: number) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness });

/** 零件一律用中性色；红、蓝、琥珀留给有含义的地方 */
export const M = once(() => ({
  steel: std("#AEB5C1", 0.95, 0.28),
  forged: std("#9BA3B1", 0.85, 0.42),
  cast: std("#767E8D", 0.75, 0.6),
  painted: std("#343B49", 0.35, 0.48),
  zinc: std("#D9DEE7", 0.95, 0.22),
  spring: std("#C3C9D4", 0.55, 0.32),
  rubber: std("#15181D", 0, 0.86),
  disc: std("#B4BAC5", 0.95, 0.34),
  caliper: std("#4A5264", 0.55, 0.38),
  mark: std("#7C8596", 0, 0.8),
}));
export type MaterialId = keyof ReturnType<typeof M>;
