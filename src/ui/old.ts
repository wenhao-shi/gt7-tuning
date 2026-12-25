/* 旧界面只认识防倾杆和弹簧，这里是它要的文字。新界面接上后，连同旧界面一起删掉 */
export const OLD_IDS = ["arb", "spring"] as const;
export type OldId = (typeof OLD_IDS)[number];
export const OLD: Record<OldId, {
  partName: string; derived?: "rideFrequency"; why: string; together: string; stage: string; manual: string; follow: string; followDetail: string;
}> = {
  arb: {
    partName: "防倾杆",
    why: "车身侧倾时，左右车轮一高一低，带着两片刀片反向摆动，把扭力管拧紧。刀片立得越直，杆越硬，侧倾就越小：",
    together: "前后两根杆",
    stage: "半透明蓝杆是原始设定的参照，没有装在车上",
    manual: "两根杆的两端移动同样的距离，看谁更费力",
    follow: "两根杆各按自己的整车侧倾受力",
    followDetail: "两根杆各自按整车侧倾受力，和主画面过弯同步。",
  },
  spring: {
    partName: "弹簧", derived: "rideFrequency",
    why: "车身侧倾时，外侧弹簧压短、内侧伸长。弹簧越硬，同样的力压得越少，侧倾就越小：",
    together: "前后弹簧和防倾杆",
    stage: "红色为改后的弹簧，和原始的粗细对比请看单件试验台",
    manual: "两根弹簧压同样的力，看谁缩得多",
    follow: "外侧车轮的弹簧，各按自己的侧倾受力",
    followDetail: "按弯外侧车轮的压缩量受力，和主画面过弯同步。",
  },
};
