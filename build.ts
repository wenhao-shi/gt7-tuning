import tailwind from "bun-plugin-tailwind";

const result = await Bun.build({
  entrypoints: ["./src/index.html"],
  outdir: "./dist",
  minify: true,
  plugins: [tailwind],
});
for (const o of result.outputs) console.log(o.path, `${(o.size / 1024).toFixed(0)} KB`);
