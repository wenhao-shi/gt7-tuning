/** [arb/springRoll] 弹簧的侧倾刚度：wheelRate 是把弹簧折算到车轮处有多硬 */
export const springRoll = (wheelRate: number, track: number) => (wheelRate * track ** 2) / 2;

/** [arb/barRoll] 防倾杆的侧倾刚度：endRate 是杆端有多硬，e 是车身每侧倾 1 弧度杆端走多远 */
export const barRoll = (endRate: number, e: number) => 2 * endRate * e ** 2;

/** [arb/share] 前轴分走几成 */
export const frontShare = (Kf: number, Kr: number) => Kf / (Kf + Kr);
