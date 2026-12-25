import { rm } from "node:fs/promises";
import tailwind from "bun-plugin-tailwind";
import katexFonts from "./katex-plugin.ts";

// 路径都从这个文件算起，不看在哪个目录里运行，所以清空的永远是项目自己的 dist。
// dist 如果是个链接，删掉的只是链接本身，不会动它指向的地方
const outdir = `${import.meta.dir}/dist`;
await rm(outdir, { recursive: true, force: true });
const result = await Bun.build({
  entrypoints: [`${import.meta.dir}/src/index.html`],
  outdir,
  minify: true,
  plugins: [tailwind],
});
// 后台线程是单独的一个文件，Bun 不会顺着 new Worker 去打包它
const solver = await Bun.build({ entrypoints: [`${import.meta.dir}/src/ui/solver.ts`], outdir, minify: true });
// 原理和零件的正文是另一个网页，自己一包：实验室的大小和快慢不受它影响。三维画面拆成单独的文件，读到那里才下载
const learn = await Bun.build({ entrypoints: [`${import.meta.dir}/src/learn.html`], outdir, minify: true, splitting: true, plugins: [katexFonts] });
for (const o of [...result.outputs, ...solver.outputs, ...learn.outputs]) console.log(o.path, `${(o.size / 1024).toFixed(0)} KB`);
