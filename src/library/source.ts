/** 出处登记处。新增资料先在这里登记，再在数值旁引用 */
const SOURCES = {
  "iracing-amg-gt3": {
    title: "iRacing Mercedes-AMG GT3 2020 手册 V9",
    url: "https://s100.iracing.com/wp-content/uploads/2024/07/Mercedes-AMG-GT3-2020-Manual_V9.pdf",
  },
  "iracing-ford-gt3": {
    title: "iRacing Ford GT GT3 手册",
    url: "https://www.manualslib.com/manual/2121387/Ford-Gt-Gt3.html?page=17",
  },
  "optimumg-2": {
    title: "OptimumG Springs & Dampers Tech Tip 2",
    url: "https://optimumg.com/wp-content/uploads/2020/01/SpringsDampers_Tech_Tip_2.pdf",
  },
  "setup-genius": {
    title: "Setup Genius: Ride Frequency",
    url: "https://setupgenius.com.au/resources/glossary/ride-frequency",
  },
  "polimi-296-gt3": {
    title: "Ugolini、Uderzo：Ferrari 296 GT3 气动仿真，米兰理工硕士论文",
    url: "https://www.politesi.polimi.it/handle/10589/234326",
  },
  "polito-civic-tcr": {
    title: "Marcato：本田思域 TCR 气动仿真，都灵理工硕士论文",
    url: "https://webthesis.biblio.polito.it/8786/",
  },
  "pirelli-igtc-2018": {
    title: "倍耐力 IGTC 加州 8 小时 2018 GT3 技术手册",
    url: "https://www.intercontinentalgtchallenge.com/documents/notice/2772/P_Book+-+IGTC+California+8+Hours+2018+GT3+Log+13.pdf",
  },
  "iracing-mustang-gt3": {
    title: "iRacing Ford Mustang GT3 手册 V2",
    url: "https://s100.iracing.com/wp-content/uploads/2024/06/Mustang-GT3_Manual_V2.pdf",
  },
  "nhtsa-1999": {
    title: "Heydinger 等：实测车辆惯量，SAE 1999-01-1336（NHTSA 数据库）",
    url: "https://www.lfs.net/attachment/44487",
  },
  "porsche-gt3r-2012": {
    title: "保时捷 911 GT3 R 2012 技术手册",
    url: "https://www.manualslib.com/manual/882094/Porsche-911-Gt3-R-2012.html",
  },
  "porsche-gt3r-991": {
    title: "The Racer's Group：保时捷 911 GT3 R（991）规格，FIA 认证的齿比",
    url: "https://www.theracersgroup.com/racecars/porsche-911-gt3-r-991/",
  },
  "hrt-amg-gt3": {
    title: "Haupt Racing Team：Mercedes-AMG GT3 赛车规格",
    url: "https://hauptracingteam.de/en/mercedes-amg-gt3.html",
  },
} as const;
type SourceId = keyof typeof SOURCES;

/**
 * assumed：没有出处，只保证量级合理。
 * inferred:出处：原文没有这个数，是用原文的数字推断出来的，推断过程写在数值旁和 docs 里
 */
type Origin = SourceId | `inferred:${SourceId}` | "assumed";
/** 每个数值各写一个出处；前后轴成对、来处又不同的数，两个分开写 */
type Origins<T> = { [K in keyof T]: Origin | (T[K] extends { f: number; r: number } ? { f: Origin; r: Origin } : never) };
/** 一组数值和它们的出处。漏标任何一个都无法通过类型检查 */
export interface Sourced<T> { value: T; origin: Origins<T> }
export const sourced = <T extends object>(value: T, origin: Origins<T>): Sourced<T> => ({ value, origin });
