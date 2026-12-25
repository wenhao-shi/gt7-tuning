import index from "./index.html";
import learn from "./learn.html";

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: Number(process.env.PORT ?? 5177),
  development: { hmr: true, console: true },
  routes: {
    "/": index,
    "/learn.html": learn,
    // 后台线程，每次请求都重新打包，改了代码刷新就行
    "/solver.js": async () => new Response((await Bun.build({ entrypoints: [`${import.meta.dir}/ui/solver.ts`] })).outputs[0]),
  },
});
console.log(`GT7 调校实验室：${server.url}`);
