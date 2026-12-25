import { expect, test } from "bun:test";
import { dirname, join, normalize } from "node:path";
import { Glob } from "bun";

/*
 * 模块边界。每个模块只能从别的模块的入口文件导入，且只能依赖下表列出的模块。
 * 值为 "type" 表示只许引用类型。改这张表等于改架构，先改 docs/architecture.md。
 */
const ALLOWED: Record<string, Record<string, "any" | "type">> = {
  engine: {},
  parts: { engine: "type" },
  library: { engine: "type", parts: "type" },
  assembly: { engine: "any", parts: "any", library: "any" },
  ui: { engine: "any", parts: "any", library: "any", assembly: "any" },
};
const ENTRY = /^(index|shape|view)\.ts$/;
/** 计算部分不得引入画面依赖 */
const PURE = /^(engine\/|library\/|parts\/(index|types)\.ts|parts\/[^/]+\/(law|part)\.ts|assembly\/(index|assemble|geometry|ballast|solve|measure)\.ts)/;

test("模块之间只走约定的入口和方向", async () => {
  const bad: string[] = [], root = import.meta.dir;
  for await (const file of new Glob("*/**/*.{ts,tsx}").scan(root)) {
    const from = file.split("/")[0], isTest = file.endsWith(".test.ts"), src = await Bun.file(join(root, file)).text();
    for (const [, type, path] of src.matchAll(/^(?:import|export)\s+(type\s+)?[^;]*?from\s+"([^"]+)"/gm)) {
      if (!path.startsWith(".")) {
        if (!isTest && PURE.test(file)) bad.push(`${file} 不应依赖第三方库 ${path}`);
        continue;
      }
      const target = normalize(join(dirname(file), path)), to = target.split("/")[0];
      if (to === from) continue;
      const rule = ALLOWED[from]?.[to];
      if (!rule) bad.push(`${file} 不应依赖 ${to}`);
      else if (rule === "type" && !type) bad.push(`${file} 对 ${to} 只能引用类型`);
      else if (!ENTRY.test(target.slice(to.length + 1))) bad.push(`${file} 绕过了 ${to} 的入口：${path}`);
    }
  }
  expect(bad).toEqual([]);
});
