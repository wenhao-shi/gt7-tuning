import type { At, CauseId } from "./model/gap.ts";
import type { Terms } from "./model/car.ts";

/*
 * 一章由什么组成。一章的全部东西都在 chapters/<名字>/ 里，从那里的 index.ts 交出来；
 * 编号、引用、目录、检查都从这里长出来，不用再到别处登记。
 */

/** 一步是怎么来的。define 只是给东西起名字 */
export type Kind = "derive" | "approx" | "fit" | "define";
export interface Equation { kind: Kind; /** 一句话说它是什么 */ name: string; tex: string }
export const eq = (kind: Kind, name: string, tex: string): Equation => ({ kind, name, tex });

/** 一个字母。公式里写 \v 加名字（\vlam），画出来是 tex，指一下就看得到说明 */
export interface Sym { tex: string; name: string; unit?: string; /** 这辆车的数值；会变的量不写 */ here?: string }
export const sym = (tex: string, name: string, unit?: string, here?: string): Sym => ({ tex, name, unit, here });

/** 一张图或一个实验。shows 是指到“图 x.y”时看到的一句话：画的是什么、该看哪里；实验不要在这里说出答案 */
export interface Fig { name: string; shows: string }
export const fig = (name: string, shows: string): Fig => ({ name, shows });

/** 动笔的检查：算出一个数再填 */
export interface Sum {
  answer: number;
  /** 差几成以内算对 */
  within: number;
  unit: string;
  /** 常见的算错，各自说明错在哪 */
  slips: { value: number; say: string }[];
  /** 不是常见错误时给的提示。[axle] 会变成可以点的“式 1.8” */
  hint: string;
  /** 算对以后改读者手上的什么，比如把答案摆到图上 */
  then?: (x: number) => object;
}
/** 动手的检查：看读者现在调到哪里。没到就说差在哪，到了返回空。手上有哪些数每章不同，类型写在各章的 checks.ts */
export type Reach = (hands: any) => string;

/**
 * 一个小实验：几个点一下就到的设定，和一句跟着现在的设定走的话。H 是这一章读者手上的数。
 * 设定改的就是滑块自己的数，所以点过以后可以接着拖。
 */
export interface Trial<H = any> {
  /** 第一个是原始设定，也就是一进来的样子。set 要写全这个实验的每一个滑块，不然点下去停在哪里要看之前拖到了哪里 */
  presets: readonly { name: string; set: Partial<H> }[];
  /** 现在发生了什么、为什么，一句话。从模型算，滑块能到的每一处都要对，包括原始设定 */
  tell: (hands: H) => string;
}

/** 这一章把小模型的哪一项讲细了 */
export interface Term {
  /** 它顶替了完整计算里的哪几件事。第三页的对比图据此知道哪些已经讲过 */
  covers: readonly CauseId[];
  /** 要先有哪几件事，它才说得通。比如差速器只有在后轮推着车的时候才起作用。它们必须由前面的章讲过 */
  needs?: readonly CauseId[];
  /** 换上以后，和只打开这几件事的完整计算最多差多少平衡。写在这里，测试照它检查 */
  within: number;
  /** 拿到前面各章已经换好的五项，返回自己换掉的那几项。只读不改 */
  replace: (before: Terms, at: At) => Partial<Terms>;
}

/** 一个字母画在哪张图里：自己的图写名字（"twist"），别的章的写全名（"whole/ends"）。没有实物可画的写清为什么：bare("只是积分用的变量") */
export type Drawn = string | { bare: string };
export const bare = (why: string): Drawn => ({ bare: why });

export interface Chapter {
  id: string;
  section: "原理" | "零件";
  /** 目录里的短名字；页面的标题 */
  short: string; title: string;
  symbols: Record<string, Sym>;
  /** 式子和图都按正文里出现的先后写，编号由顺序决定 */
  equations: Record<string, Equation>;
  figures: Record<string, Fig>;
  /** 正文里引用的每一个算出来的数 */
  numbers: Record<string, () => string>;
  /** 每个实验最后的检查。名字和图的名字一样；有检查的图就是实验 */
  checks: Record<string, Sum | Reach>;
  /** 不出题的小实验。名字和图的名字一样；写在这里的图不要再写进 checks */
  trials?: Record<string, Trial>;
  /** 每个用到的字母的定义画在哪里。写了它，这一章就用“一屏一件事、左图右文”的版面，测试也会查有没有漏画的 */
  drawn?: Record<string, Drawn>;
  /** 读者手上的数，一开始是多少 */
  start: object;
  model?: Term;
  /** 正文。读到这一页才下载 */
  page: () => Promise<{ default: () => unknown }>;
}
/** 只为了让类型记住这一章有哪些名字，写错引用时马上报错 */
export const chapter = <const C extends Chapter>(c: C) => c;