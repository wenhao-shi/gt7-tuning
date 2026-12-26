import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { P3 } from "./camera.ts";

/** 跟着三维位置走的一个名字，是网页文字，大小和图例一样。lit 是此刻要读者看的那一个 */
export function Label({ at, lit = false, s, children }: { at: P3; lit?: boolean; /** 它写的是哪个量，比如 "arb/th" */ s?: string; children: string }) {
  const { gl, camera, size, invalidate } = useThree(), el = useRef<HTMLSpanElement | null>(null), p = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => { const span = document.createElement("span"); span.className = "tag3d"; gl.domElement.parentElement!.append(span); el.current = span; return () => span.remove(); }, [gl]);
  useEffect(() => { if (s) el.current!.dataset.s = s; }, [s]);
  useEffect(() => { el.current!.textContent = children; el.current!.toggleAttribute("data-lit", lit); invalidate(); }, [children, lit, invalidate]);
  useFrame(() => { if (!el.current) return; p.set(...at).project(camera); el.current.style.translate = `calc(${((p.x + 1) / 2) * size.width}px - 50%) calc(${((1 - p.y) / 2) * size.height}px - 50%)`; });
  return null;
}
