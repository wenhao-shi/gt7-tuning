import { useState } from "react";
import { G } from "../physics/car.ts";
import type { AxleLoad } from "../physics/steady.ts";
import { tireCapacity } from "../physics/tire.ts";
import { Key } from "./Timeline.tsx";

const W = 306, H = 186, L = 40, R = 12, T = 12, B = 42, Y0 = 84;

/** 整根轴的合计抓地，随左右载荷差增大而下降。以左右均分时为 100%。 */
export function GripChart({ name, a, b }: { name: string; a: AxleLoad; b: AxleLoad }) {
  const [hover, setHover] = useState<"a" | "b" | null>(null);
  const mean = (a.inner + a.outer) / 2;
  const max = Math.ceil(mean / G / 100) * 100;
  const grip = (kg: number) =>
    ((tireCapacity(mean - kg * G) + tireCapacity(mean + kg * G)) / (2 * tireCapacity(mean))) * 100;
  const x = (kg: number) => L + (kg / max) * (W - L - R);
  const y = (p: number) => T + ((100 - p) / (100 - Y0)) * (H - T - B);
  const end = mean / G;
  const curve = Array.from({ length: 41 }, (_, i) => (i / 40) * end)
    .map((k, i) => `${i ? "L" : "M"}${x(k).toFixed(1)},${y(grip(k)).toFixed(1)}`).join("");
  const pts = ([["a", a, "var(--color-a)"], ["b", b, "var(--color-b)"]] as const).map(([k, d, c]) => {
    const kg = (d.outer - d.inner) / 2 / G;
    return { k, c, kg, p: grip(kg) };
  });
  const shown = pts.find((p) => p.k === hover);
  const text = (p: (typeof pts)[number]) =>
    `${p.k === "a" ? "原始" : "改后"}：转移 ${p.kg.toFixed(0)} kg，剩余抓地 ${p.p.toFixed(1)}%`;
  return (
    <figure>
      <figcaption className="mb-1 flex items-center justify-between text-xs">
        <span>{name}：左右越不均，抓地越少</span>
        <span className="flex gap-3 text-dim"><Key which="a" /><Key which="b" /></span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img"
        aria-label={`${name}载荷转移与合计抓地的关系。${pts.map(text).join("；")}`}>
        <g fontSize="10" fill="var(--color-dim)" fontFamily="var(--font-num)">
          {[100, 95, 90, 85].map((p) => (
            <g key={p}>
              <line x1={L} x2={W - R} y1={y(p)} y2={y(p)} stroke="var(--color-line)" />
              <text x={L - 6} y={y(p) + 3.5} textAnchor="end">{p}%</text>
            </g>
          ))}
          {Array.from({ length: max / 100 + 1 }, (_, i) => i * 100).map((k) => (
            <text key={k} x={x(k)} y={H - B + 15} textAnchor="middle">{k}</text>
          ))}
        </g>
        <text x={(L + W - R) / 2} y={H - 8} fontSize="10" fill="var(--color-dim)" textAnchor="middle">
          从内侧轮转移到外侧轮的载荷（kg）
        </text>
        <path d={curve} fill="none" stroke="var(--color-dim)" strokeWidth="2" strokeLinecap="round" />
        {pts.map((p) => (
          <g key={p.k} onPointerEnter={() => setHover(p.k)} onPointerLeave={() => setHover(null)}>
            <line x1={x(p.kg)} x2={x(p.kg)} y1={y(p.p)} y2={H - B} stroke={p.c} strokeWidth="1.5"
              strokeDasharray={p.k === "a" ? "5 3" : undefined} />
            <circle cx={x(p.kg)} cy={y(p.p)} r="13" fill="transparent" />
            <circle cx={x(p.kg)} cy={y(p.p)} r="5" fill={p.c} stroke="var(--color-ink)" strokeWidth="2" />
          </g>
        ))}
      </svg>
      <p className="min-h-5 text-xs text-dim">
        {shown ? text(shown) : "外侧轮多压的重量，换不回内侧轮丢掉的抓地。"}
      </p>
    </figure>
  );
}
