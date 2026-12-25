import { chapter, fig } from "../../chapter.ts";
import { checks } from "./checks.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";

/* 零件·变速箱：发动机好用的转速只有一小段，六对齿轮让它一直待在附近 */
export default chapter({
  id: "gearbox", section: "零件", short: "变速箱", title: "变速箱：让发动机一直待在山顶附近",
  symbols, equations, numbers, checks, start,
  figures: {
    box: fig("箱子里面", "六对齿轮一直咬着，亮的那一对正在传力。箭头是后轮推车的力。"),
    six: fig("一条扭矩曲线，六个位置", "每个挡的推力随车速怎么变，和一条功率不变的双曲线。"),
    shift: fig("实验：拉到多少转再换", "功率随转速的曲线，和换挡前、换挡后发动机各在哪里。"),
    steps: fig("实验：中间四个挡怎么分", "每个车速，箱子能把最大功率的几成送出去。"),
    final: fig("实验：“最高速度”定多少", "所有挡的推力一起左右挪，和空气阻力比。"),
    tooth: fig("一个齿要受多大力", "一对齿轮和放大的一个齿。换挡位、两轴的距离和齿宽，看齿根的应力。"),
  },
  page: () => import("./page.tsx"),
});
/* 收尾那一章用的：一条直道该把“最高速度”定多少，定错了亏几秒，末端的转速表怎么读，在哪里换挡 */
export { boxOf, evenRpm, EXIT, FREE, lostBy, lowest, readEnd, REAL, run, sprint, STOCK_BOX, topFor, type Box, type Real } from "./model.ts";
