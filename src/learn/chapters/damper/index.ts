import { chapter, fig } from "../../chapter.ts";
import { drawn } from "./drawn.ts";
import { equations } from "./equations.ts";
import { numbers } from "./numbers.ts";
import { start } from "./start.ts";
import { symbols } from "./symbols.ts";
import { trials } from "./trials.ts";

/* 零件·减振器：把弹簧还回来的能量收走，还要让车轮贴住路面 */
export default chapter({
  id: "damper", section: "零件", short: "阻尼", title: "减振器：弹簧还回来的，得有人收走",
  symbols, equations, numbers, checks: {}, trials, drawn, start,
  figures: {
    corner: fig("车身压在一根弹簧上", "一个角，先只看车身：位置 z 从停稳时量起，弹簧往回推，能量来回倒。"),
    loops: fig("来回一趟，收走多少", "三种力随位置画出来。来回两条线围出的面积，就是收走的能量。"),
    inside: fig("减振器里面", "活塞在油里来回，油从哪一圈孔过去，力有多大。"),
    holes: fig("油过孔的三种办法", "活塞怎么推油；细长的管、短的孔、压着阀片的孔，各自为什么要压差。"),
    curve: fig("力跟着速度怎么涨", "只有孔、加上阀片、实验室用的两段直线，三条线放在一起。"),
    lever: fig("从减振器到车轮", "从车前面看：车轮抬 1，减振器短 1/i；它出的力传到车轮，也只剩 1/i。"),
    release: fig("压一下，松手", "特征值 s、阻尼比 ζ 和第一次冲过头，各是曲线上的哪一段。"),
    settle: fig("实验：松手以后多久停下来", "把车身压下去再松手，一个质量在不同阻尼下怎么停。"),
    modes: fig("一个角的两种晃法", "车身、车轮、路面各从哪里量起；车身慢晃和车轮快跳，各自谁动得多，减振器走多少。"),
    plane: fig("特征值画成一个点", "点在哪里，说的就是哪一种动法：靠左消失得快，靠上来回得快。"),
    lock: fig("实验：阻尼一直加上去", "两个角同时松手；下面是两种晃法各自的阻尼比，和特征值的位置。"),
    frozen: fig("减振器锁死以后", "车身和车轮粘成一块，在轮胎上弹；前后两个角的阻尼比各有一个顶。"),
    contact: fig("接地力为什么会变", "把车身和车轮圈成一个整体，从外面碰到它的只有重力和地面。"),
    band: fig("路面起伏得多快，接地力变多少", "横轴是每秒起伏几次。先看接地力，再看车身：加阻尼从哪里开始变成坏事。"),
    ucurve: fig("四种路面，阻尼从小到大", "实线是实验室的整车，虚线是只有一个角的小模型。"),
    sides: fig("压缩和回弹，车身各挨什么力", "一个和弹簧相加，一个和弹簧相减；一直来回时，平均把车身往下拉。"),
    bent: fig("曲线是弯的，路肩上让开一半", "活塞走得很快时，实验室的减振器和一直是直线的比。"),
    split: fig("实验：总量不变，分给谁", "压缩和回弹各调多少，右前轮的接地力怎么变。"),
    map: fig("听车说什么，往哪边调", "压缩和回弹排成一张图，每一种毛病对应一个方向。"),
  },
  page: () => import("./page.tsx"),
});
export { eigen, hz, over, swings, times, zeta, type Root } from "./eigen.ts";
export { CORNER, cornerOf, critical, crossHz, lockHz, meanOf, rollDamping, VALVE, wheelDamping, type Corner, type Valve } from "./model.ts";
