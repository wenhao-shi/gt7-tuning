/** 图 2.1 的四个动作，由正在读的那一段决定 */
export type Act = "rest" | "heave" | "roll" | "blade";
export const ACTS: { id: Act; name: string; label: string }[] = [
  { id: "rest", name: "停着", label: "防倾杆横穿车身，两端的胳膊用连杆接到左右摆臂" },
  { id: "heave", name: "两轮一起抬", label: "两个车轮一起抬起，整根杆跟着转，没有变形" },
  { id: "roll", name: "一高一低", label: "一个车轮抬起、一个落下，管子被拧，胳膊被扳弯，杆把两边往回推" },
  { id: "blade", name: "转胳膊", label: "胳膊立起来以后几乎不弯，管子拧得更多" },
];
