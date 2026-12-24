import index from "./index.html";

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: Number(process.env.PORT ?? 5177),
  development: { hmr: true, console: true },
  routes: { "/": index },
});
console.log(`GT7 调校实验室：${server.url}`);
