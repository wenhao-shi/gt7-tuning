import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 零件·变速箱：发动机好用的转速只有一小段，六对齿轮让它一直待在附近 */
export default chapter({
  id: "gearbox", section: "零件", short: "变速箱", title: "变速箱：让发动机一直待在山顶附近",
  symbols, equations, numbers, checks: {}, trials, start,
  figures: {
    need: fig("为什么要能换比例", "发动机如果直接连着车轮，好用的转速只对应一小段车速。"),
    chain: fig("从发动机到后轮", "一对齿轮的齿数定比例；两级比例接起来，车速就定死了转速。"),
    box: fig("实验：箱子里面，哪一对在传力", "六对齿轮一直咬着，亮的那一对正在传力。下面是转速怎么一次次回到同一段。"),
    place: fig("一条扭矩曲线，变成六条推力曲线", "齿比大的又高又窄，齿比小的又矮又宽；每一条都碰着同一条双曲线。"),
    six: fig("实验：只挪一个挡", "一个挡的推力曲线沿着功率不变的双曲线滑，别的挡不动。"),
    left: fig("送到地面的功率", "六个挡接起来，每个车速送出最大功率的几成，缺口在哪里。"),
    cross: fig("该换挡的地方", "2 挡和 3 挡的功率随车速怎么变，在哪里一样大；那里两个挡各转多快。"),
    shift: fig("实验：拉到多少转再换", "换挡前后的功率，换早了、换晚了各丢掉哪一块。"),
    top: fig("山顶有多平", "功率最高点附近像一条抛物线；步子小一半，缺口浅到四分之一。"),
    steps: fig("实验：中间四个挡怎么分", "每个车速，箱子能把最大功率的几成送出去，和加速的总时间。"),
    cost: fig("同样深的缺口，哪里更费时间", "少一成功率要多花的时间随车速怎么变，和由此算出来的最好的车速差。"),
    slide: fig("“最高速度”挪的是整张图", "六条推力曲线一起挪；车真的最高车速和加速时间各变多少。"),
    final: fig("实验：“最高速度”定多少", "所有挡的推力一起挪，定低和定高各亏多少。"),
    tenth: fig("末端车速的 1.1 倍", "三种直道：末端多快，最低可以定到多少，1.1 倍落在哪里。"),
    mesh: fig("一对齿轮之间的力，和一个齿", "力、半径、两轴的距离；放大的一个齿，齿高、齿根厚、齿宽和齿根的应力。"),
    tooth: fig("实验：一个齿要受多大力", "一对齿轮和放大的一个齿。换挡位、两轴的距离和齿宽，看齿根的应力。"),
    widths: fig("为什么六对齿轮一个比一个窄", "从侧面看箱子的六对齿轮，和两只箱子的齿根应力。"),
    toll: fig("真车每换一次挡要付什么", "一次换挡里转速和推力怎么变，多花的时间从哪里来；几个挡最快。"),
    feel: fig("手感和计时，比的不是同一件事", "同一个挡和同一个车速各比一次；算上换挡的损失；1 挡被后轮截住多少。"),
    use: fig("直道末端看转速表", "三种读数各说明什么；单独挪一个挡，旁边的缺口怎么变。"),
    who: fig("一条直道，每一段谁说了算", "先是后轮，再是功率，最后是空气；定得太低，才轮到红线。"),
  },
  drawn,
  page: () => import("./page.tsx"),
});
/* 收尾那一章用的：一条直道该把“最高速度”定多少，定错了亏几秒，末端的转速表怎么读，在哪里换挡 */
export { boxOf, evenRpm, EXIT, FREE, lostBy, lowest, readEnd, REAL, run, sprint, STOCK_BOX, topFor, type Box, type Real } from "./model.ts";
