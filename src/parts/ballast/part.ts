import type { Part } from "../types.ts";

export interface BallastSpec { /** 滑块推到头时，配重离轴距中点多远 m */ reach: number }
export const ballast = ({ reach }: BallastSpec): Part<"ballast"> => {
  const at = (position: number) => (position / 50) * reach;
  return {
    model: (_axle, { mass, position }) => ({ mass, at: at(position) }),
    bench(_axle, { mass, position, car }) {
      // 没有车就谈不上前后承重；整车取设定时一定会给
      if (!car) throw new Error("配重的试验台需要知道压在哪辆车上");
      const share = (kg: number) => car.frontShare({ mass: kg, at: at(position) }), total = car.mass + mass, front = share(mass) * total;
      const place = position ? `${position < 0 ? "前" : "后"} ${Math.abs(position)}` : "正中";
      return {
        tag: { title: `${mass} kg　${place}` },
        load: { label: "把配重放上去多少", unit: "%", min: 0, max: 100, step: 5, start: 100 },
        manual: (percent) => (mass * percent) / 100,
        hint: { manual: "钢板每块 20 kg。箭头是前后两个秤各托住多重。" },
        curves: [{ law: share }],
        chart: {
          title: "配重越重、越靠前，前轴分到的越多", caption: "放上去的配重（kg），纵轴为前轴承重占全车的 %",
          x: { name: "配重", max: 200, tick: 50, unit: "kg", scale: 1 }, y: { name: "前轴占比", min: 40, max: 56, tick: 4, unit: "%", scale: 100 },
        },
        facts: [
          { name: "前轴承重", value: `${front.toFixed(0)} kg` }, { name: "后轴承重", value: `${(total - front).toFixed(0)} kg` },
          { name: "前轴占比", value: `${(share(mass) * 100).toFixed(1)}%` }, { name: "全车", value: `${total} kg` },
        ],
      };
    },
  };
};
