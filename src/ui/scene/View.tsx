import { useEffect, useRef, type ComponentRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useLab } from "../lab.ts";
import { onFrame } from "../playback.ts";

export const CAMERA = { position: [-5.8, 4.95, -7.1] as [number, number, number], fov: 30, near: 0.1, far: 260 };
const AIM: [number, number, number] = [0, 0.4, 0];
/** 空地里至少要放下这么宽、这么高 m */
const NEED = { w: 4.3, h: 3.2 }, NEED_NARROW = 4.8;

/** 面板占掉四边以后剩下的那块，单位 px。面板没量好之前都是 0 */
export interface Free { left: number; right: number; top: number; bottom: number }
export function freeOf(el: HTMLElement | null | undefined): Free {
  const px = (side: string) => parseFloat(el?.style.getPropertyValue(`--free-${side}`) ?? "") || 0;
  return { left: px("left"), right: px("right"), top: px("top"), bottom: px("bottom") };
}

/** 镜头：把车摆在面板之间空地的正中，大小正好放得下。可以拖动转着看 */
export function View({ host, narrow }: { host: HTMLElement | null; narrow: boolean }) {
  const { camera, size, invalidate, gl } = useThree(), controls = useRef<ComponentRef<typeof OrbitControls>>(null), last = useRef("");
  useEffect(() => {
    // 只在有东西变了的时候才画：播放、拖滑块、面板变大小、转镜头
    const again = () => invalidate(), stop = [onFrame(again), useLab.subscribe(again)], watch = new MutationObserver(again);
    if (host) watch.observe(host, { attributes: true, attributeFilter: ["style"] });
    return () => { stop.forEach((f) => f()); watch.disconnect(); };
  }, [invalidate, host]);
  // 手机上竖着划是滚动页面，横着划才转车
  useEffect(() => { if (narrow) gl.domElement.style.touchAction = "pan-y"; }, [gl, narrow]);
  useFrame(() => {
    const { left, right, top, bottom } = freeOf(host), { width: w, height: h } = size, key = [left, right, top, bottom, w, h].join();
    if (key === last.current) return;
    last.current = key;
    const c = camera as THREE.PerspectiveCamera, fw = Math.max(80, w - left - right), fh = Math.max(80, h - top - bottom);
    const reach = 2 * Math.tan((CAMERA.fov * Math.PI) / 360) * Math.hypot(CAMERA.position[0], CAMERA.position[1] - AIM[1], CAMERA.position[2]);
    c.zoom = (Math.min(fw / (narrow ? NEED_NARROW : NEED.w), fh / NEED.h) * reach) / h;
    c.setViewOffset(w, h, w / 2 - (left + fw / 2), h / 2 - (top + fh / 2), w, h);
  }, -2);
  return <OrbitControls ref={controls} target={AIM} enablePan={false} enableZoom={!narrow} enableDamping={false} minDistance={5} maxDistance={14} maxPolarAngle={1.5} />;
}
