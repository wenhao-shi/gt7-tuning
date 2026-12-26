/*
 * 字和图互相指。指着一个字母、停在一条式子上或者拖着一个滑块时，同一屏里画着、写着同一个量的地方一起亮。
 * 只管并排的那种版面（.beside 和 .explore 里面），别的章不受影响。
 */
const HOME = ".beside, .fig.explore";
let lit: Element[] = [], root: Element | null = null;
export function clearTwins() { for (const el of lit) el.removeAttribute("data-on"); root?.removeAttribute("data-point"); lit = []; root = null; }
/** 让 ids 这几个量亮起来，除了 from 自己 */
export function lightTwins(from: Element, ids: readonly string[]) {
  clearTwins();
  const home = from.closest(HOME); if (!home || !home.closest("[data-layout]")) return;
  const all = [...home.querySelectorAll<HTMLElement>("[data-s]")].filter((el) => ids.includes(el.dataset.s!));
  // 图里没有画的，别的就不要变暗
  if (!all.some((el) => el.closest("svg, .live"))) return;
  root = home; home.setAttribute("data-point", ""); lit = all; for (const el of all) el.setAttribute("data-on", "");
}
