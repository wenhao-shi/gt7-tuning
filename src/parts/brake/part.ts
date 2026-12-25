import type { Part } from "../types.ts";

/** setting 为前轴占合计制动力的 % */
export const brake = (): Part<"brake"> => {
  const model = (front: number) => front / 100;
  return {
    model: (_axle, front) => model(front),
    bench(_axle, front) {
      const share = model(front), kn = (n: number) => `${(n / 1000).toFixed(1)} kN`, SHOW = 12e3;
      return {
        tag: { title: `前 ${front}　后 ${100 - front}` },
        load: { label: "踩踏板，四个车轮合计的制动力", unit: "kN", min: 0, max: 25, step: 0.5, start: 12 },
        manual: (x) => x * 1000,
        curves: [{ name: "前轴", law: (x) => share * x }, { name: "后轴", law: (x) => (1 - share) * x }],
        chart: {
          title: "同样踩一脚，前后各分到多少", caption: "合计制动力（kN），纵轴为一根轴的制动力（kN）",
          x: { max: 25, tick: 5, unit: "kN", scale: 1e-3 }, y: { max: 25, tick: 5, unit: "kN", scale: 1e-3 },
        },
        facts: [
          { name: "合计 12 kN 时前轴", value: kn(share * SHOW) }, { name: "合计 12 kN 时后轴", value: kn((1 - share) * SHOW) },
          { name: "前轴是后轴的几倍", value: (share / (1 - share)).toFixed(1) },
        ],
      };
    },
  };
};
