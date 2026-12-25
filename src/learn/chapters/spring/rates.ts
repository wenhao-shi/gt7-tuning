/** 钢的剪切模量 Pa */
const G = 79.3e9;

/** [spring/coil] 一根弹簧有多硬 N/m：钢丝直径 d，圈的平均直径 D，有效圈数 Z */
export const coilRate = (d: number, D: number, Z: number) => (G * d ** 4) / (8 * D ** 3 * Z);

/** [spring/wheel] 折算到车轮处有多硬 N/m：弹簧每走 1，车轮走 ratio */
export const toWheel = (rate: number, ratio: number) => rate / ratio ** 2;

/** [spring/freq] 自然频率 Hz：车轮处的刚度 N/m，压在上面的一角车身 kg */
export const hertz = (wheelRate: number, mass: number) => Math.sqrt(wheelRate / mass) / (2 * Math.PI);

/** [spring/tyre] 一根轴的侧倾刚度，串上左右两条轮胎以后还剩多少 N·m/rad */
export const withTyre = (K: number, Kt: number) => (K * Kt) / (K + Kt);

/** [spring/lean] 横向加速度是 1 g 时车身歪多少 rad：lift 是重量乘重心高 N·m，K 是两根轴加起来的侧倾刚度 */
export const rollPerG = (lift: number, K: number) => lift / (K - lift);

/** [spring/moved] 重心跟着歪出去以后，要搬的载荷是原来的几倍 */
export const extra = (lift: number, K: number) => K / (K - lift);
