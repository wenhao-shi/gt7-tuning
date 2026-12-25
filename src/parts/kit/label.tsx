import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { P3 } from "./geometry.ts";
import { C } from "./palette.ts";

const W = 680, H = 80;
/** 台架上的短标签，始终朝向镜头。画在贴图上，字变了才重画；text 每帧调用 */
export function Label({ text, at, height = 0.06, color = C.text }: { text: () => string; at: P3 | (() => THREE.Vector3); height?: number; color?: string }) {
  const sprite = useRef<THREE.Sprite>(null), last = useRef("");
  const tex = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => { last.current = ""; return () => tex.dispose(); }, [tex, color]);
  useFrame(() => {
    if (typeof at === "function") sprite.current?.position.copy(at());
    const s = text();
    if (s === last.current) return;
    last.current = s;
    const c = (tex.image as HTMLCanvasElement).getContext("2d")!;
    c.clearRect(0, 0, W, H);
    c.font = '600 46px "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif';
    c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    // 深色描边：标签压在亮的零件上也看得清
    c.strokeStyle = "rgba(0,0,0,.85)"; c.lineWidth = 10; c.strokeText(s, W / 2, H / 2);
    c.fillStyle = color; c.fillText(s, W / 2, H / 2);
    tex.needsUpdate = true;
  });
  return (
    <sprite ref={sprite} position={typeof at === "function" ? undefined : at} scale={[(height * W) / H, height, 1]} renderOrder={10}>
      <spriteMaterial map={tex} transparent depthTest={false} depthWrite={false} />
    </sprite>
  );
}
