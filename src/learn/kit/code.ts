import { readFileSync } from "node:fs";

/*
 * 打包时执行的宏：直接读源文件。
 */
export interface Listing { file: string; code: string }
/**
 * 把源文件里的几个函数原样取出来，给正文展示。展示的就是正在跑的那一份，不会抄错。
 * file 从 src/ 算起；names 是要的函数，不写就是整个文件。源文件里函数之间要空一行。
 */
export function codeOf(file: string, ...names: string[]): Listing {
  const blocks = readFileSync(new URL(`../../${file}`, import.meta.url), "utf8").trim().split(/\n\n+/);
  if (!names.length) return { file, code: blocks.join("\n\n") };
  const code = names.map((name) => {
    const found = blocks.find((b) => new RegExp(`(function|const|interface) ${name}\\b`).test(b));
    if (!found) throw new Error(`${file} 里没有 ${name}`);
    return found;
  }).join("\n\n");
  return { file, code };
}
/** chapters.ts 里各章的先后。模块自己记不住导出的先后，只能去读它的文字 */
export const chapterNames = (): string[] => [...readFileSync(new URL("../chapters.ts", import.meta.url), "utf8").matchAll(/^export \{ default as (\w+) \}/gm)].map((m) => m[1]!);
