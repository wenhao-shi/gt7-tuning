import * as THREE from "three";
import type { Axle } from "../../engine/index.ts";
import { bolt, both, box, lathe, merge, once, pin, rod, sleeve } from "../kit/geometry.ts";

type Geo = THREE.BufferGeometry;
/** perch：弹簧下座到减振器下销的距离 m；topSeat：弹簧上座到塔顶的距离 m。由装它的地方决定 */
export interface DamperSeats { perch: Record<Axle, number>; topSeat: number }

/**
 * 减振器的全部形状，整车和试验台共用。
 * body、collars、pin、bush、fork 的原点在下销，+y 指向塔顶；rod、stop、seat、nut 的原点在塔顶，随车身动。
 */
export function damperShape({ perch, topSeat }: DamperSeats) {
  const tubeOf = (axle: Axle) => {
    const seatY = perch[axle], top = axle === "f" ? seatY + 0.1 : seatY + 0.15;
    const base = axle === "f" ? 0.026 : 0.158;
    const body = once(() => {
      const t0 = axle === "f" ? 0.09 : base + 0.034;
      const thread: [number, number][] = [[t0, 0.0245]];
      for (let y = t0 + 0.002; y < top - 0.014; y += 0.005) thread.push([y, 0.0272], [y + 0.0025, 0.0248]);
      thread.push([top - 0.013, 0.0272], [top - 0.005, 0.0272], [top - 0.001, 0.022], [top, 0.0084]);
      return merge([
        ...(axle === "f"
          ? [sleeve(0, 0, 0, 0.0195, 0.0125, 0.02), lathe([[0.0165, 0.01], [0.026, 0.021], [0.036, 0.0235], [0.09, 0.0245]], 40)]
          : [lathe([[base, 0.0001], [base, 0.021], [base + 0.003, 0.0245], [t0, 0.0245]], 40)]),
        lathe(thread, 40, 0.3),
      ]);
    });
    const collars = once(() => {
      const ring = (y: number, r: number, h: number) => merge([
        lathe([[y, 0.0255], [y, r - 0.002], [y + 0.002, r], [y + h - 0.002, r], [y + h, r - 0.002], [y + h, 0.0255]], 48),
        ...Array.from({ length: 8 }, (_, i) =>
          box([0, y + h / 2, r], [0.011, h * 0.98, 0.006], 0.0015).rotateY((i / 8) * Math.PI * 2)),
      ]);
      return merge([ring(seatY - 0.029, 0.034, 0.011), ring(seatY - 0.017, 0.037, 0.012),
        lathe([[seatY - 0.0055, 0.0255], [seatY - 0.0055, 0.052], [seatY, 0.0535], [seatY, 0.0292], [seatY + 0.01, 0.0286], [seatY + 0.01, 0.0255]], 48)]);
    });
    return { body, collars };
  };
  const f = tubeOf("f"), r = tubeOf("r");
  /** 后减振器的叉形下端：上面抱住筒身，两条腿跨过半轴，夹在下摆臂单耳两侧 */
  const fork = once(() => {
    const legs = both((s): Geo[] => {
      const shape = new THREE.Shape();
      shape.moveTo(-0.012, 0.012).lineTo(-0.014, 0.15).lineTo(0.014, 0.15).lineTo(0.012, 0.012);
      shape.absarc(0, 0, 0.017, 0.75, Math.PI - 0.75, true).closePath();
      return [new THREE.ExtrudeGeometry(shape, { depth: 0.006, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2, curveSegments: 20 })
        .translate(0, 0, s * 0.0315 - 0.003)];
    });
    return merge([
      ...legs,
      box([0, 0.152, 0], [0.036, 0.016, 0.076], 0.005),
      lathe([[0.15, 0.0238], [0.15, 0.029], [0.154, 0.031], [0.182, 0.031], [0.186, 0.029], [0.186, 0.0238]], 40),
      // 抱箍的开口凸耳
      ...both((s) => [box([-0.036, 0.168, s * 0.0065], [0.02, 0.026, 0.006], 0.002)]),
    ]);
  });
  const pins = { f: once(() => merge([...pin(0, 0, 0, 0.0275, 0.006)])), r: once(() => merge([...pin(0, 0, 0, 0.036, 0.006), ...pin(-0.039, 0.168, 0, 0.0095, 0.0032)])) };
  const bush = once(() => rod([0, 0, -0.0205], [0, 0, 0.0205], 0.0128, 0.0128, 28));
  const rods = { f: once(() => rod([0, -0.405, 0], [0, 0.022, 0], 0.0085, 0.0085, 24)), r: once(() => rod([0, -0.335, 0], [0, 0.022, 0], 0.0085, 0.0085, 24)) };
  const seat = once(() => merge([
    lathe([[-topSeat - 0.01, 0.0286], [-topSeat, 0.0292], [-topSeat, 0.0535], [-topSeat + 0.006, 0.0535], [-0.03, 0.03], [-0.024, 0.026], [-0.024, 0.0083]], 48),
  ]));
  const stop = once(() => lathe([[-0.1, 0.0083], [-0.099, 0.0155], [-0.096, 0.0175], [-0.09, 0.0155], [-0.08, 0.021], [-0.072, 0.017], [-0.06, 0.023], [-0.03, 0.024], [-0.026, 0.0083]], 32));
  const nut = once(() => bolt([0, 0.012, 0], [0, 1, 0], 0.0095));
  return { body: { f: f.body, r: r.body }, collars: { f: f.collars, r: r.collars }, pin: pins, bush, fork, rod: rods, stop, seat, nut };
}
