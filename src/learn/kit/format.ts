/* 数在正文里怎么写：减号用 −，数和单位之间空一格 */
export const num = (x: number, digits = 0, unit = "") => `${plain(x.toFixed(digits))}${unit && ` ${unit}`}`;
/** 减号用 −；四舍五入以后是零的，不带减号 */
const plain = (t: string) => (Number(t) === 0 ? t.replace("-", "") : t.replace("-", "−"));
/** 带正负号的百分数 */
export const pct = (x: number, digits = 1) => { const t = (x * 100).toFixed(digits); return `${Number(t) > 0 ? "+" : ""}${plain(t)}%`; };
/** 百分点 */
export const pts = (x: number, digits = 1) => pct(x, digits).slice(0, -1);
/** 占几成，不带正负号 */
export const share = (x: number, digits = 0) => `${(x * 100).toFixed(digits)}%`;
/** 实验那句话里的百分数：最多两位有效数字。精确的读数写在图旁边 */
export const brief = (x: number) => share(x, Math.abs(x) < 0.0995 ? 1 : 0);
export const degree = (rad: number) => (rad * 180) / Math.PI;
export const radian = (deg: number) => (deg * Math.PI) / 180;
/** 用到才算，算过就记住：读第一页时不必等第三页的四十二种档位 */
export const once = <T,>(make: () => T) => { let v: { is: T } | undefined; return () => (v ??= { is: make() }).is; };
