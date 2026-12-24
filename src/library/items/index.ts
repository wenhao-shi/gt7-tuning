import { arb } from "./arb.ts";
import { spring } from "./spring.ts";

/** 已完成的调校项。新增一项：写一个文件，在这里登记 */
export const ITEMS = { arb, spring };
export type ItemId = keyof typeof ITEMS;
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[];

/** 左侧导航。名称与 ITEMS 相同的可以点开，其余为计划中。依据 docs/gt7-tuning-inventory.md */
export const MENU: { name: string; items?: string[] }[] = [
  { name: "悬挂", items: ["车身高度", "防倾杆", "阻尼比", "自然频率", "外倾角", "束角"] },
  { name: "差速器" }, { name: "空力" }, { name: "变速箱" }, { name: "制动" },
  { name: "转向" }, { name: "动力与重量" }, { name: "轮胎" },
];
