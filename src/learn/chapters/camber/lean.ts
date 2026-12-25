/** 立直、朝弯内倒，都用 rad。best 是最好的倾斜，more 是倒到那里比立直多几成 */
export interface Lean { best: number; more: number }

/** [camber/lost] 车身歪 roll，其中 flat 是轮胎压扁的那一份，车轮因此少朝弯内倒多少。tilt 是 1/x_O，half 是半个轮距 */
export const lost = (roll: number, flat: number, tilt: number, half: number) => roll - half * tilt * (roll - flat);

/** [camber/lean] 外侧轮、内侧轮此刻朝弯内倒多少。set 是装车时的外倾 */
export const leans = (set: number, lost: number) => ({ out: set - lost, in: -set - lost });

/** [camber/grip] 倒了 lean，侧向力最多变成立直时的几倍 */
export const times = ({ best, more }: Lean, lean: number) => (1 + more) / (1 + more * (1 - lean / best) ** 2);

/** [camber/long] 往前推、往后刹，最多变成立直时的几倍 */
export const timesLong = ({ best, more }: Lean, lean: number) => 1 / (1 + more * (lean / best) ** 2);

/** [camber/best] 一根轴装多少外倾最好。Fo、Fi 是外侧、内侧轮立直时最多能出的侧向力 */
export const bestSet = (best: number, lost: number, Fo: number, Fi: number) => ((best + lost) * (Fo - Fi)) / (Fo + Fi);
