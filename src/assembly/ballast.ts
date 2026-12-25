import type { Body } from "../engine/index.ts";
import type { Load } from "../parts/index.ts";

type Chassis = Omit<Body, "brakeFront">;
/** 压上配重后的车身。配重放在重心的高度，所以重心高不变 */
export function loaded(body: Chassis, { mass: added, at }: Load): Chassis {
  if (!added) return body;
  const { wheelbase } = body, mass = body.mass + added;
  // 离前轴的距离
  const own = wheelbase * (1 - body.frontWeight), extra = wheelbase / 2 + at, cg = (body.mass * own + added * extra) / mass;
  const more = body.mass * (own - cg) ** 2 + added * (extra - cg) ** 2;
  return { ...body, mass, frontWeight: 1 - cg / wheelbase, yawInertia: body.yawInertia + more, pitchInertia: body.pitchInertia + more };
}
