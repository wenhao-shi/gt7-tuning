import { readFileSync } from "node:fs";

/**
 * 打包时执行的宏：把源文件里的几个函数原样取出来，给正文展示。展示的就是正在跑的那一份，不会抄错。
 * file 相对本目录；names 是要的函数，不写就是整个文件。源文件里函数之间要空一行。
 */
export function codeOf(file: string, ...names: string[]): string {
  const blocks = readFileSync(new URL(file, import.meta.url), "utf8").trim().split(/\n\n+/);
  if (!names.length) return blocks.join("\n\n");
  return names.map((name) => {
    const found = blocks.find((b) => new RegExp(`(function|const) ${name}\\b`).test(b));
    if (!found) throw new Error(`${file} 里没有 ${name}`);
    return found;
  }).join("\n\n");
}
