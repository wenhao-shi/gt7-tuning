import { ABSENT, ITEM_IDS, ITEMS } from "../library/index.ts";
import { Glass } from "./Glass.tsx";
import { useLab } from "./lab.ts";

const MAIN = ITEM_IDS.filter((i) => ITEMS[i].group === "main"), MORE = ITEM_IDS.filter((i) => ITEMS[i].group === "more");

/** 设定栏：八项常用的，其余和这辆车没有的收在“更多”里 */
export function ItemBar() {
  const item = useLab((s) => s.item), open = useLab((s) => s.open);
  return (
    <>
      <Glass as="nav" className="items" aria-label="调校项">
        {MAIN.map((i) => <button key={i} className="pill" aria-current={i === item ? "page" : undefined} onClick={() => open(i)}>{ITEMS[i].name}</button>)}
        <button className="pill" popoverTarget="more" aria-current={MORE.includes(item) ? "page" : undefined}>{MORE.includes(item) ? ITEMS[item].name : "更多"}</button>
      </Glass>
      <div id="more" popover="auto" className="more">
        {MORE.map((i) => (
          <button key={i} className="pill" popoverTarget="more" popoverTargetAction="hide" aria-current={i === item ? "page" : undefined} onClick={() => open(i)}>{ITEMS[i].name}</button>
        ))}
        <h2>这辆车没有的</h2>
        <dl>{ABSENT.map(({ name, why }) => <div key={name}><dt>{name}</dt><dd>{why}</dd></div>)}</dl>
      </div>
    </>
  );
}
