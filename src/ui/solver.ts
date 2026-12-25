import { compute, type Job } from "./job.ts";

/* 后台线程的入口。单独打包成 solver.js，见 build.ts 和 server.ts */
addEventListener("message", (e: MessageEvent<Job>) => postMessage(compute(e.data)));
