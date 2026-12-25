import { DEFAULT_SETUP, ITEM_IDS, ITEMS, SETUP_KEYS, type Control, type ItemId, type Setup } from "../library/index.ts";
import { useLab } from "./lab.ts";

/*
 * 用网址分享一套调校。写在 # 后面：正在看哪一项，和每个改过的滑块，例如 #item=spring&spring.f=280。
 * 旧链接和手改的链接都不能弄坏界面，所以读的时候什么都不信。
 */
const CONTROLS = new Map(ITEM_IDS.flatMap((i): Control[] => ITEMS[i].controls).map((c) => [c.key as string, c]));

/** 拉回范围内，对齐到滑块的格子，去掉浮点误差的尾巴 */
export function snap({ min, max, step }: Control, v: number): number {
  const at = min + Math.round((Math.min(max, Math.max(min, v)) - min) / step) * step;
  const digits = String(step).split(".")[1]?.length ?? 0;
  // 加 0 是为了把 −0 变成 0
  return Number(Math.min(at, max).toFixed(digits)) + 0;
}
export function encode({ setup, item }: { setup: Setup; item: ItemId }): string {
  return [`item=${item}`, ...SETUP_KEYS.filter((k) => setup[k] !== DEFAULT_SETUP[k]).map((k) => `${k}=${setup[k]}`)].join("&");
}
export function decode(text: string): { setup: Setup; item?: ItemId } {
  const setup: Record<string, number> = { ...DEFAULT_SETUP }, query = new URLSearchParams(text.replace(/^#/, ""));
  for (const [key, raw] of query) {
    const c = CONTROLS.get(key), v = Number(raw);
    if (c && raw.trim() !== "" && Number.isFinite(v)) setup[key] = snap(c, v);
  }
  return { setup: setup as Setup, item: ITEM_IDS.find((i) => i === query.get("item")) };
}

/** 停手多久才写网址 ms。浏览器限制改网址的次数，拖动时不能每步都写 */
const REST = 300;
const write = () => { const to = `#${encode(useLab.getState())}`; if (to !== location.hash) history.replaceState(null, "", to); };
const read = () => {
  const { setup, item } = decode(location.hash), lab = useLab.getState();
  lab.change(setup);
  if (item) lab.open(item);
};
/** 读一次网址，以后互相跟着变。画界面之前调用一次。只改当前这条历史记录，不会让“后退”失灵 */
export function connectUrl() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  if (location.hash) read();
  addEventListener("hashchange", read);
  useLab.subscribe((lab, old) => {
    if (lab.setup === old.setup && lab.item === old.item) return;
    clearTimeout(timer); timer = setTimeout(write, REST);
  });
}
/** 现在这套调校的完整网址 */
export function link(): string { write(); return location.href; }
