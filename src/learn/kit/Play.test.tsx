import { describe, expect, test } from "bun:test";
import { useContext } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { drawAt } from "../testing.tsx";
import { At } from "./Beside.tsx";
import { A } from "./draw.tsx";
import { Holds } from "./Holds.tsx";
import { advance, InTime, Play, Says } from "./Play.tsx";

describe("会放的画面", () => {
  test("放慢几倍就慢几倍；放到头停一会儿再从头来，一直重复的直接接上", () => {
    let s = { t: 0, wait: 0 }; for (let i = 0; i < 60; i++) s = advance(s, 1 / 60, 1, 5, 0.9); expect(s.t).toBeCloseTo(0.2, 9);
    expect(advance({ t: 0.99, wait: 0 }, 0.1, 1, 1, 0.9)).toEqual({ t: 1, wait: 0.9 }); expect(advance({ t: 1, wait: 0.9 }, 0.5, 1, 1, 0.9)).toEqual({ t: 1, wait: 0.4 }); expect(advance({ t: 1, wait: 0.4 }, 0.5, 1, 1, 0.9)).toEqual({ t: 0, wait: 0 });
    const round = advance({ t: 0.99, wait: 0 }, 0.1, 1, 1, 0); expect(round.t).toBeCloseTo(0.09, 9); expect(round.wait).toBe(0);
  });
  /** 时间和读到第几屏，两个数同时都读得到 */
  const Both = () => { const at = useContext(At); return <svg><InTime><A as="circle" cx={(t: number) => t * 100} cy={() => at.t} /><text><Says>{(t) => `过了 ${t.toFixed(1)}`}</Says></text></InTime></svg>; };
  test("还没开始放的时候，停在最能说明问题的那一刻；图和字读的是同一个钟；每一屏可以各停各的", () => {
    const at = (step: number) => drawAt(<Play name="松手以后" length={1} rest={(i) => (i ? 0.7 : 0.3)} slow={(i) => (i ? 5 : 1)}><Both /></Play>, step);
    expect(at(0)).toContain('cx="30"'); expect(at(0)).toContain("过了 0.3"); expect(at(0)).toContain("和真的一样快"); expect(at(1)).toContain('cx="70"'); expect(at(1)).toContain('cy="1"'); expect(at(1)).toContain(">5</data> 倍");
  });
  test("有播放键，有能用键盘拖的时间；不放的那几屏收起来", () => {
    const at = (step: number) => drawAt(<Play name="松手以后" length={1} rest={0} steps={[1]}><i /></Play>, step);
    expect(at(1)).toContain('aria-label="播放"'); expect(at(1)).toContain('aria-label="松手以后的时间"'); expect(at(1)).not.toContain("data-off"); expect(at(0)).toContain('data-off="true"');
  });
});
test("几个条件：成立还是不成立，写成字，也用实心和空心分开", () => {
  const s = renderToStaticMarkup(<Holds label="现在" items={[{ name: "不离地", ok: true, now: "0 ms" }, { name: "够稳", ok: false, now: "31%" }]} />);
  expect(s).toContain('data-ok="true"'); expect(s).toContain("<i>成立</i><span>不离地</span><output>0 ms</output>"); expect(s).toContain("<i>不成立</i><span>够稳</span><output>31%</output>"); expect(s).not.toMatch(/class="marks"|完成|做到/);
});
