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
  // 原理和零件的正文。和 ui 互相不认识，只用网址来往
  learn: { engine: "any", parts: "any", library: "any", assembly: "any" },
};
const ENTRY = /^(index|shape|view)\.ts$/;
/** 计算部分不得引入画面依赖 */
const PURE = /^(engine\/|library\/|parts\/(index|types)\.ts|parts\/[^/]+\/(law|part|best)\.ts|assembly\/(index|assemble|geometry|ballast|solve|measure)\.ts|learn\/(model\/|chapter\.ts|kit\/format\.ts|three\/(camera|strokes)\.ts|chapters\/\w+\/\w+\.ts$))/;

/** 一个文件引用了谁。单双引号、只引入不取名、import() 都算，注释里的不算 */
function importsOf(src: string): { path: string; type: boolean }[] {
  const code = src.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "");
  return [
    ...[...code.matchAll(/^\s*(?:import|export)\s+(type\s+)?[^;]*?from\s*(["'])([^"'\s]+)\2/gm)].map(([, type, , path]) => ({ path, type: !!type })),
    ...[...code.matchAll(/^\s*import\s*(["'])([^"']+)\1/gm)].map(([, , path]) => ({ path, type: false })),
    ...[...code.matchAll(/\bimport\s*\(\s*(["'])([^"']+)\1/g)].map(([, , path]) => ({ path, type: false })),
  ];
}
test("每种写法的引用都查得到", () => {
  expect(importsOf(`import { x } from '../ui/index.ts';\nimport "../ui/a.ts"\nconst y = await import("../ui/b.ts");\nexport type { Z } from "../ui/c.ts";\n// import "../ui/d.ts"`))
    .toEqual([{ path: "../ui/index.ts", type: false }, { path: "../ui/c.ts", type: true }, { path: "../ui/a.ts", type: false }, { path: "../ui/b.ts", type: false }]);
});

test("模块之间只走约定的入口和方向", async () => {
  const bad: string[] = [], root = import.meta.dir;
  for await (const file of new Glob("*/**/*.{ts,tsx}").scan(root)) {
    const from = file.split("/")[0], isTest = /\.test\.tsx?$/.test(file), src = await Bun.file(join(root, file)).text();
    for (const { type, path } of importsOf(src)) {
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

test("学习部分：一章只从别的章的入口拿东西，而且只拿前面的", async () => {
  const bad: string[] = [], root = join(import.meta.dir, "learn"), list = await Bun.file(join(root, "chapters.ts")).text();
  const order = [...list.matchAll(/^export \{ default as (\w+) \}/gm)].map((m) => m[1]!), chapterOf = (path: string) => path.match(/^chapters\/(\w+)\//)?.[1];
  for await (const file of new Glob("**/*.{ts,tsx}").scan(root)) {
    // 名单要列出每一章；测试可以随便看
    if (file === "chapters.ts" || /\.test\.tsx?$/.test(file)) continue;
    const from = chapterOf(file);
    for (const { path } of importsOf(await Bun.file(join(root, file)).text())) {
      if (!path.startsWith(".")) continue;
      const target = normalize(join(dirname(file), path)), to = chapterOf(target);
      if (!to || to === from) continue;
      if (!from) bad.push(`${file} 是各章共用的，不应认识 ${to} 这一章`);
      else if (!/\/(index\.ts|view\.tsx)$/.test(target)) bad.push(`${file} 绕过了 ${to} 的入口：${path}`);
      else if (order.indexOf(to) > order.indexOf(from)) bad.push(`${file} 用了排在后面的 ${to}`);
    }
  }
  expect(order.length).toBeGreaterThan(1); expect(bad).toEqual([]);
});

/*
 * stanceOf 的第四个参数（前轴比按重量分的多出多少侧向力）漏写时不会报错，只会悄悄变成近似。
 * 过弯时要读载荷、行程、车高，用 tyresOf(car)(…).stance，它已经解好了。直接用 stanceOf 的只许是下面这些，每一处都写明为什么不会漏
 */
const STANCE: Record<string, string> = {
  "engine/stance.ts": "定义",
  "engine/index.ts": "入口",
  "engine/wheels.ts": "过弯时传的就是解出来的值；直线上的下压力和阻力是 0",
  "engine/profile.ts": "直道上踩满油门",
  "assembly/assemble.ts": "直线匀速，空力试验台用",
  "learn/chapters/air/model.ts": "只问车头抬起、车尾坐下以后的下压力，和侧向力无关",
  "learn/chapters/camber/model.ts": "直线刹车",
  "learn/chapters/spring/numbers.ts": "直线匀速、直线刹车",
};
test("过弯时不直接问 stanceOf：谁在用，都写明了为什么不会漏掉真正的侧向力", async () => {
  const used: string[] = [], root = import.meta.dir;
  for await (const file of new Glob("**/*.{ts,tsx}").scan(root)) if (!/\.test\.tsx?$/.test(file) && /\bstanceOf\b/.test((await Bun.file(join(root, file)).text()).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, ""))) used.push(file);
  expect(used.sort()).toEqual(Object.keys(STANCE).sort());
});
test("bodyOf 要自己给出两根轴的侧向力，引擎里只有解轮胎的那一处才知道，别处都不直接用", async () => {
  const used: string[] = [], root = import.meta.dir;
  for await (const file of new Glob("engine/*.ts").scan(root)) if (!/\.test\.ts$/.test(file) && /\bbodyOf\b/.test(await Bun.file(join(root, file)).text())) used.push(file);
  expect(used.sort()).toEqual(["engine/stance.ts", "engine/tyres.ts"]);
});
