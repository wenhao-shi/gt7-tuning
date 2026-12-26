import { createContext, useContext, type ReactNode } from "react";

/*
 * 一张图有多大地方。浏览器里不用管：图装上以后自己量。
 * 测试里没有浏览器，由 labels.tsx 说明屏幕上有多大，图按这个大小画，再查字有没有相碰。
 */
export interface Size { /** 像素 */ w: number; h: number; phone: boolean; /** 只画这一个实验，不画别的 */ only?: string }
export const Room = createContext<Size | null>(null);

/** 几块图并排时，其中一块占多宽，0 到 1；tall 是样式里写死的高度（像素）。phone 是窄屏上的宽度，不写就是占满 */
export function Cell({ wide, phone = 1, tall, children }: { wide: number; phone?: number; tall?: number; children: ReactNode }) {
  const room = useContext(Room);
  return room ? <Room value={{ ...room, w: Math.round(room.w * (room.phone ? phone : wide)), h: tall ?? room.h }}>{children}</Room> : <>{children}</>;
}
