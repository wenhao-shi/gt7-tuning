import { useEffect } from "react";
import { ABSENT, ITEM_IDS, ITEMS, type ItemId } from "../library/index.ts";
import { Glass } from "./Glass.tsx";
import { useLab } from "./lab.ts";
import { changedItems } from "./words.ts";

/** 改过的项名字旁有个红点 */
const Name = ({ i, on }: { i: ItemId; on: boolean }) => <>{ITEMS[i].name}{on && <span className="touched"><span className="sr-only">，已改</span></span>}</>;
const MAIN = ITEM_IDS.filter((i) => ITEMS[i].group === "main"), MORE = ITEM_IDS.filter((i) => ITEMS[i].group === "more");

/** 设定栏：八项常用的，其余和这辆车没有的收在“更多”里 */
export function ItemBar() {
  const item = useLab((s) => s.item), open = useLab((s) => s.open), setup = useLab((s) => s.setup), touched = changedItems(setup);
  // 窄屏时这一排放不下，正在看的那项要露全
  useEffect(() => {
    const on = document.querySelector<HTMLElement>(".items [aria-current]"), row = on?.parentElement;
    if (on && row) row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
  }, [item]);
  return (
    <>
      <Glass as="nav" className="items" aria-label="调校项">
        {MAIN.map((i) => <button key={i} className="pill" aria-current={i === item ? "page" : undefined} onClick={() => open(i)}><Name i={i} on={touched.includes(i)} /></button>)}
        <button className="pill" popoverTarget="more" aria-current={MORE.includes(item) ? "page" : undefined}>{MORE.includes(item) ? ITEMS[item].name : "更多"}{MORE.some((i) => touched.includes(i)) && <span className="touched"><span className="sr-only">，里面有改过的</span></span>}</button>
      </Glass>
      <div id="more" popover="auto" className="more">
        <div className="row">{MORE.map((i) => (
          <button key={i} className="pill" popoverTarget="more" popoverTargetAction="hide" aria-current={i === item ? "page" : undefined} onClick={() => open(i)}><Name i={i} on={touched.includes(i)} /></button>
        ))}</div>
        <h2>这辆车没有的</h2>
        <dl>{ABSENT.map(({ name, why }) => <div key={name}><dt>{name}</dt><dd>{why}</dd></div>)}</dl>
      </div>
    </>
  );
}
