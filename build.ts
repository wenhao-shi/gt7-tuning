import tailwind from "bun-plugin-tailwind";

const result = await Bun.build({
  entrypoints: ["./src/index.html"],
  outdir: "./dist",
  minify: true,
  plugins: [tailwind],
});
// 后台线程是单独的一个文件，Bun 不会顺着 new Worker 去打包它
const solver = await Bun.build({ entrypoints: ["./src/ui/solver.ts"], outdir: "./dist", minify: true });
for (const o of [...result.outputs, ...solver.outputs]) console.log(o.path, `${(o.size / 1024).toFixed(0)} KB`);
