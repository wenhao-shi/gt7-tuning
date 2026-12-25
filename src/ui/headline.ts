import { PHASES, type Phase } from "../engine/index.ts";
import { BUMPS, CORNERS, DEFAULT_SETUP, ITEMS, PHASE, sameSetup, type TuningItem } from "../library/index.ts";
import { measure, type Solved } from "../assembly/index.ts";
import type { Lab } from "./lab.ts";
import { bumpFigures, bumpLine, cornerLine, figureLine, shiftOf, steadyBump } from "./words.ts";

interface Spot { corner: number; phase: Phase }
interface Headline { title: string; /** 标题下面一行 */ below?: string; /** 这一格在表里圈出来 */ most?: Spot }

/** 什么都没改时的标题 */
export const START = "拖动滑块，看车怎么变";
const nameOf = ({ corner, phase }: Spot) => `${CORNERS[corner].name}${PHASE[phase]}`;
const shiftAt = (base: Solved, now: Solved, { corner, phase }: Spot) => shiftOf(base.table[corner].cells[phase].balance, now.table[corner].cells[phase].balance);
/** 平衡表里变得最多的一格。每一格都几乎不变，就没有 */
export function mostChanged(base: Solved, now: Solved): Spot | undefined {
  const moved = CORNERS.flatMap((_, corner) => PHASES.map((phase) => ({ corner, phase }))).map((spot) => ({ spot, ...shiftAt(base, now, spot) })).filter((x) => x.toward !== "none");
  return moved.sort((x, y) => y.by - x.by)[0]?.spot;
}

/**
 * 标题说什么。默认说画面停着的那一格；播放和拖动进度时没有选中的格子，就说这个弯的弯中。
 * 那一格几乎不变时，先看这一项自己的数字，数字也没变，就说表里变得最多的一格，并且圈出来，免得玩家以为调了没用。
 * 玩家自己点的格子一直是主角，别处的变化写在下面一行。
 */
export function headlineOf({ base, now, item, mode, corner, bump, phase, picked }: Pick<Lab, "base" | "now" | "item" | "mode" | "corner" | "bump" | "phase" | "picked">): Headline {
  if (sameSetup(now.setup, DEFAULT_SETUP)) return { title: START };
  if (mode === "bump") {
    const worst = (x: Solved) => { const { variation: v } = x.bump(bump); return Math.max(v[1], v[3]) * 100; };
    const { name } = BUMPS[bump], [a, b] = [worst(base), worst(now)], line = bumpLine(name, a, b);
    // 只说这种路面上的数字，下压力、最高车速和这时的画面没有关系
    const figure = steadyBump(a, b) ? figureLine(bumpFigures(base.bump(bump), now.bump(bump)), name) : undefined;
    return figure ? { title: figure, below: line } : { title: line };
  }
  const here: Spot = { corner, phase: phase ?? "mid" }, line = lineAt(here);
  if (shiftAt(base, now, here).toward !== "none") return { title: line };
  const { measures }: TuningItem = ITEMS[item], most = mostChanged(base, now);
  const figure = figureLine(measures.map((id) => ({ id, a: measure(base, id), b: measure(now, id) })));
  if (picked && phase) return { title: line, below: most ? `变化最大的是${nameOf(most)}，表里圈出来了` : figure, most };
  if (figure) return { title: figure, below: most ? `${line}，变化最大的是${nameOf(most)}，表里圈出来了` : line, most };
  return most ? { title: lineAt(most), below: `${line}，看表里圈出来的那一格`, most } : { title: line };

  function lineAt(spot: Spot) { return cornerLine(nameOf(spot), base.table[spot.corner].cells[spot.phase], now.table[spot.corner].cells[spot.phase]); }
}
