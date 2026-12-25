import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Sec, Step } from "../../kit/Prose.tsx";
import { Final, Inside, Shift, Six, Steps, Tooth } from "./figures.tsx";

const { m, d, V, Eq, R, P, Figure, Experiment } = kit("gearbox");

/** 每个实验背后正在跑的代码 */
const SHIFT = codeOf("learn/chapters/gearbox/model.ts", "evenRpm"), STEPS = codeOf("learn/chapters/gearbox/model.ts", "pick", "spread", "sprint"), FINAL = codeOf("learn/chapters/gearbox/model.ts", "pull", "run", "lostBy");

export default function Gearbox() {
  return (
    <>
      <p className="lead"><P id="power" />得出一句话：同一个车速，推得多狠只看功率。可是发动机只在一小段转速里才有最大的功率，车速却要从弯里的几十一直涨到两百多。六对齿轮，怎样让它一直待在那一小段附近？</p>
      <p>还有一个玩家更关心的问题：GT7 里的“最高速度”拉来拉去，到底换来了什么？先说结果：换来的比大多数人想的少，定错了丢掉的却可能很多，而且只在一个方向上。</p>

      <Sec title="箱子里面">
        <p>功率不低于最大值九成五的，是 <V id="bandLo" />到 <V id="bandHi" />，最高的转速只有最低的 <V id="bandTimes" /> 倍。而从慢弯出来到最高车速，车速要涨到 <V id="needTimes" /> 倍。如果发动机和车轮直接连死，车速涨几倍，转速就得涨几倍，差得太远。</p>
        <Step kind="derive">所以中间要能换比例。车不打滑时，后轮每秒转 {m`\vv/\vrw`} 弧度。变速箱里第 {m`k`} 挡的一对齿轮把转速降到 {m`1/\vik`}，后面还有最后一级齿轮，所有挡共用，再降到 {m`1/\vif`}，叫<strong>终传</strong>。倒着乘回来，就是发动机的转速：</Step>
        <Eq id="lock" />
        <p>{m`\vik`} 叫<strong>齿比</strong>，这辆车从 1 挡的 <V id="first" /> 到 6 挡的 <V id="sixth" />。齿比大叫“短”，因为车速还没多高，发动机就转到头了；齿比小叫“长”。发动机最高只许转到 <V id="redline" />（每分钟），叫<strong>红线</strong>，再高就自动断油。</p>
        <Figure id="box" note="拖动车速。红的是正在用的那一对；框里是同一对，转过来正对你，再放大。小箭头是动力走的路：从发动机的轴，经过这一对，沿下面的轴到最后一级齿轮，再到后轮。大箭头是推力。转动放慢一百倍，后轮画小了。"><Inside /></Figure>
        <p>注意灰色的那五对：它们没有停下来，也没有分开，一直咬着在转。每个挡下面的那个齿轮平时空套在轴上，各转各的；挂哪个挡，就用一个带凸爪的环（图里发亮的那个）把哪个齿轮和轴锁在一起。<strong>为什么不让齿轮临时凑上去？</strong>因为两个转得不一样快的齿轮，齿尖对着齿尖，凑上去就会互相打坏。一直咬着，换挡就只剩下松开一个环、扣上另一个环。</p>
      </Sec>

      <Sec title="一条扭矩曲线，摆在六个位置">
        <Step kind="derive">把 <R eq="lock" /> 代进后轮的力矩。发动机的扭矩 {m`\vM`} 被放大 {m`\vik\vif`} 倍，路上剩 {m`\vet`} 成，再除以轮子半径，就是这个挡的推力：</Step>
        <Eq id="thrust" />
        <p>{m`\vik`} 出现了两次。外面那一次把曲线拉高，括号里那一次把曲线往左压，倍数一样。所以每个挡都是同一条扭矩曲线：<strong>高几倍，就窄几倍。</strong></p>
        <p>高乘以宽没有变，也就是推力乘以车速没有变，而这就是功率。所以挪动一个挡，曲线上功率最大的那一点总是沿着 {m`\vX\vv=\vPw`} 走。这是一条双曲线，<P id="power" />的 <R eq="power/ground" />。</p>
        <Figure id="six" note="灰线是六个挡，白线是功率一直最大时的推力。拖动红色那个挡的齿比，看它怎么走。"><Six /></Figure>
        <Checks>
          <li>每条曲线都碰到白线一次，从来不越过它：功率不可能比最大还大。</li>
          <li>碰到的地方是功率最高的 <V id="peak" />，不是曲线自己的最高点。那个最高点在扭矩最大处，它在碰到白线之前。</li>
          <li>没有哪个齿比“更有劲”。齿比决定的是<strong>在哪个车速有劲</strong>。</li>
        </Checks>
        <p>六条灰线的上边缘，就是总用最有力的挡时能得到的推力。它和白线之间的小三角，就是上次那些缺口。从 72 到 274 km/h，箱子平均送出最大功率的 <V id="mean" />，最差的一刻也有 <V id="worst" />。</p>
        <p><strong>六对齿轮已经做到了这个地步，留给调齿比的只剩百分之一点几。</strong>怎么调，都是在这一点里挪来挪去。唯一的例外是把车拦在红线上，后面会看到。</p>
      </Sec>

      <Sec title="拉到多少转再换">
        <Step kind="derive">换高一挡的那一刻，车速来不及变，转速按两个齿比之比掉下来，这个比记作 {m`\vsp`}。车速一样时，推力大就是功率大，所以哪个挡的功率大就该用哪个。换挡前后功率相等的地方，就是该换的地方，也就是上图里两条曲线相交的地方：</Step>
        <Eq id="cross" />
        <p>这两点一个在功率最高点的右边，一个在左边。所以该换挡的转速<strong>总比功率最高点高</strong>；至于比红线低多少，要看过了最高点以后功率掉得多快。功率如果一直涨到红线，就该拉到红线。</p>
        <Experiment id="shift" code={SHIFT} ask={<>2 挡加速，准备换 3 挡。发动机拉到哪里再换，整段加速最快？</>} options={["功率最高的时候", "过了功率最高点，还没到红线", "一直拉到红线"]} right={1}
          task={<>拖动转速，找到换挡前后功率一样的地方。再算出这时的车速：2 挡到红线是 <V id="tip2" />。</>}
          why={<><p>在 <V id="n23" />换，落到 <V id="a23" />，两边功率一样，车速 <V id="v23" />。换早了，新的挡还没进入好用的一段；换晚了，旧的挡已经走出去了。</p><p>上面多出来的那条曲线，把每个挡都这样算了一遍：</p>
            <table className="values"><caption>100 → 200 km/h，每个挡都拉到同一个转速才换</caption><thead><tr><th scope="col">拉到</th><th scope="col">比最好的多花</th></tr></thead><tbody>
              <tr><th scope="row">6000 转</th><td><V id="s6000" /></td></tr><tr><th scope="row">功率最高的 <V id="peak" /></th><td><V id="sPeak" /></td></tr><tr><th scope="row">7000 转</th><td><V id="s7000" /></td></tr><tr><th scope="row">红线</th><td><V id="sRed" /></td></tr>
            </tbody></table>
            <p>错在早和错在晚都要付钱。记住这几个数的大小，等一下和调齿比换来的比一比。</p></>}>
          <Shift />
        </Experiment>
        <p>六个挡算下来，最好的换挡转速在 <V id="low" />到 <V id="high" />之间，低挡高一点，高挡低一点。这取决于功率曲线过了最高点以后的形状，而那一段是推断的。有一个旁证：同级真车的换挡灯在 7030 转亮。</p>
      </Sec>

      <Sec title="一步可以迈多大">
        <p>缺口有多深，由 {m`\vsp`} 决定。先看功率曲线的顶。</p>
        <Step kind="approx">最高点是平的，斜率为零，离开它时最先出现的是平方项。齿比是乘出来的，所以离开多远用倍数的对数来量。{m`\vca`} 从功率曲线上量出来，左边平一点，右边陡一点，取中间：</Step>
        <Eq id="dip" />
        <Step kind="derive">在该换挡的地方，前后两点差 {m`\ln\vsp`}，大致各在最高点的一边，各离开一半。代入 {m`\tfrac12\ln\vsp`}：</Step>
        <Eq id="hole" />
        <Step kind="derive">这是最深的一刻。在一个挡里从左走到右，把平方项取平均，{m`\int x^2\,\mathrm dx`} 给出的正好是最深处的三分之一。</Step>
        <Checks>
          <li>{m`\vsp=1`}，两个挡一样，没有缺口。</li>
          <li>1 挡到 2 挡，{m`\vsp`} 是 <V id="step12" />，式子给 <V id="calc12" />，真的曲线是 <V id="dip12" />。5 挡到 6 挡，{m`\vsp`} 是 <V id="step56" />，式子给 <V id="calc56" />，真的是 <V id="dip56" />。</li>
          <li>平方：<strong>步子小一半，缺口浅到四分之一。</strong>所以挡位多到一定程度，再加就没有用了。</li>
        </Checks>
        <p>这辆车的步子从下往上越来越小。为什么不每步都一样？把 1 挡和 6 挡钉住，挪中间四个试试。</p>
        <Experiment id="steps" code={STEPS} ask="1 挡和 6 挡不动，中间四个怎么分，从 100 加到 250 km/h 最快？" options={["每步的倍数一样", "每步到红线的车速差一样", "低挡挤在一起，高挡拉开"]} right={1}
          task={<>1 挡到红线是 <V id="tip1" />，6 挡是 290 km/h。如果每步的车速差一样，3 挡到红线该是多少？算对以后，图会摆成这个样子，你再接着拖。</>}
          why={<><p>3 挡在 <V id="third" />；每步倍数一样的话，它只有 <V id="thirdGeo" />。倍数一样时，车速越高，一步跨得越宽，五个缺口一样深。改成车速差一样，低挡的缺口深了，高挡的浅了，总时间反而少 <V id="geoMore" />。</p><p>因为高速时加速慢，车在那里待得久，同样深的缺口在那里更费时间。再往前拖，时间几乎不再变。真车的六个齿比也落在这一带，比车速差完全一样的只慢 <V id="stockMore" />。</p><p>不过也看看大小：全程要 <V id="all250" />，差别只有零点零几秒。<strong>只要没有哪一步特别大，怎么分都差不多。</strong></p></>}>
          <Steps />
        </Experiment>
        <p>为什么恰好是“车速差一样”？也能推出来。</p>
        <Step kind="derive">少一成功率，多花多少时间？加速 {m`\mathrm d\vv`} 要的时间是质量乘 {m`\mathrm d\vv`} 除以净推力（<R eq="power/accel" />）。功率少一点点 {m`\varepsilon`}，净推力少 {m`\varepsilon\vPw/\vv`}，时间就多出一份，正比于 {m`\varepsilon\,\vv/[1-(\vv/\vvt)^3]^2`}。方括号是空气收走以后剩下的那部分功率，它越小，少掉的就越疼。</Step>
        <Step kind="derive">步子不大时 {m`\ln\vsp\approx\vdv/\vv`}，由 <R eq="hole" />，{m`\varepsilon`} 正比于 {m`(\vdv/\vv)^2`}。所以每多加 1 m/s，缺口多花的时间正比于 {m`\vdv^2\big/\big(\vv\,[1-(\vv/\vvt)^3]^2\big)`}。</Step>
        <Step kind="derive">挡位的个数是固定的，在一处放密，别处就得放稀。每 1 m/s 里摊到 {m`\rho=1/\vdv`} 个挡，多花的时间正比于 {m`1/\rho^2`}；多摊一点，省下的正比于它的导数，{m`1/\rho^3=\vdv^3`}。哪里省得多就往哪里挪，挪到处处省得一样多为止，也就是 {m`\vdv^3\big/\big(\vv\,[1-(\vv/\vvt)^3]^2\big)`} 处处相等：</Step>
        <Eq id="spacing" />
        <p>前一项随车速慢慢变大，后一项慢慢变小，从 100 到 200 km/h 两样几乎抵消，{m`\vdv`} 上下不到一成。所以<strong>一套好齿比的样子是：每个挡多跑差不多一样多的 km/h</strong>。车速差一样，倍数自然越往上越小。</p>
      </Sec>

      <Sec title="“最高速度”：整张图一起挪">
        <Step kind="define">动终传比 {m`\vif`}，六个挡一起变。实验室让它由一个数来定：默认的 6 挡转到红线时，车速正好是滑块上的“最高速度”{m`\vvs`}。在 <R eq="lock" /> 里代入红线的转速 {m`\vomr`}，解出来：</Step>
        <Eq id="final" />
        <p>由 <R eq="thrust" />，{m`\vif`} 和 {m`\vik`} 总是乘在一起。所以六条曲线一起沿着双曲线滑：定高一成，全部右移一成，矮一成。<strong>缺口换了地方，深浅和个数都没变</strong>，所以加速的时间应该几乎不动。</p>
        <table className="values"><caption>实验室的完整计算，只动“最高速度”</caption><thead><tr><th scope="col">最高速度</th><th scope="col">真的最高车速</th><th scope="col">100 → 200 km/h</th></tr></thead><tbody>
          <tr><th scope="row">220</th><td><V id="t220" /></td><td><V id="a220" /></td></tr><tr><th scope="row">250</th><td><V id="t250" /></td><td><V id="a250" /></td></tr><tr><th scope="row">290（默认）</th><td><V id="t290" /></td><td><V id="a290" /></td></tr><tr><th scope="row">340</th><td><V id="t340" /></td><td><V id="a340" /></td></tr>
        </tbody></table>
        <p>最后一列果然不动。中间一列分成两段：定得低，车撞上红线，滑块写多少就是多少；定得高，车先被空气拦住，再往上加几乎没有用。</p>
        <Checks>
          <li>最高车速什么时候最高？6 挡功率最高的那一点，正好落在空气能让车跑到的 <V id="idealTop" /> 上（<R eq="power/top" />）。这要求滑块在 <V id="ideal" />，已经到了滑块的尽头。</li>
          <li>滑块拉到 340 时，真的最高车速不是 340。名字叫“最高速度”，说的其实是齿轮，不是车。</li>
        </Checks>
        <Experiment id="final" code={FINAL} ask={<>中速弯出来，接一条 1000 m 的直道。“最高速度”定低了和定高了，哪种错更贵？</>} options={["定低了", "定高了", "一样"]} right={0}
          task={<>找到亏得不超过 0.02 秒的最低一格。找到以后看一眼：这时直道末端，发动机在多少转？和换挡实验里找到的转速比一比。</>}
          why={<><p>最低能到 <V id="low10" />，车以 <V id="end10" /> km/h 跑完，发动机在 <V id="rev10" /> 转上下，已经过了功率最高点，刚过该换挡的转速，如果有 7 挡就该换了。</p><p>两边不对称。定低了，6 挡过了红线，推力一下子变成零，后面的路全在匀速：220 要多花 <V id="lost220" />（实验室说 <V id="lab220" />），240 要 <V id="lost240" />。定高了，发动机只是离山顶远一点，山顶是平的，一直拉到 340 也只亏 <V id="lost340" />。<strong>拿不准，就往高里定。</strong></p></>}>
          <Final />
        </Experiment>
        <p>直道长短不同，末端的车速不同，答案跟着变。变的规律很简单：</p>
        <table className="values"><caption>从中速弯出来，<V id="exit" /> 起踩到底</caption><thead><tr><th scope="col">直道</th><th scope="col">末端 km/h</th><th scope="col">最低可以定到</th><th scope="col">末端 × 1.1</th></tr></thead><tbody>
          <tr><th scope="row">500 m</th><td><V id="end5" /></td><td><V id="low5" /></td><td><V id="rule5" /></td></tr><tr><th scope="row">1000 m</th><td><V id="end10" /></td><td><V id="low10" /></td><td><V id="rule10" /></td></tr><tr><th scope="row">1500 m</th><td><V id="end15" /></td><td><V id="low15" /></td><td><V id="rule15" /></td></tr>
        </tbody></table>
        <p><strong>“最高速度”定成直道末端车速的 1.1 倍</strong>，三种直道都比“最低可以”高一点或正好，亏得都在百分之几秒以内。1.1 从哪里来？那样末端的转速是红线除以 1.1，约 <V id="ruleRev" />：刚走到该换挡的地方，路就到头了，最后一段正好骑在功率最高点两侧。</p>
      </Sec>

      <Sec title="为什么做成这个样子">
        <p><strong>齿为什么这么大。</strong>先算一对齿轮之间的力。</p>
        <Step kind="derive">小齿轮接发动机，半径 {m`\vro`}，发动机的扭矩全靠咬合处的力 {m`\vFt`} 顶住：{m`\vM=\vFt\vro`}。大齿轮的半径是它的 {m`\vik`} 倍，两个半径加起来就是两轴的距离 {m`\vda`}，所以 {m`\vro=\vda/(1+\vik)`}：</Step>
        <Eq id="contact" />
        <Step kind="approx">把一个齿看成一头长在齿轮上的短悬臂，和<P id="arb" />的刀片一样弯。最坏的情况是全部的力都压在齿尖，齿根要顶住 {m`\vFt\vht`} 的力矩。应力从中间到表面按直线变大，宽 {m`\vwt`}、厚 {m`\vtt`} 的截面能给出的力矩是 {m`\vsi\vwt\vtt^2/6`}，两边相等，解出 {m`\vsi`}。齿的形状是固定的，大小由<strong>模数</strong> {m`\vmo`} 表示，也就是直径除以齿数；齿高约 {m`2.25\vmo`}，齿根厚约 {m`2\vmo`}：</Step>
        <Eq id="root" />
        <p>要齿粗，模数就要大。可小齿轮的周长就那么多，齿越粗，个数越少，少于十二个左右，齿根就会被切细。所以这里一律让小齿轮有 12 个齿，齿能多粗就多粗。</p>
        <Figure id="tooth" note="一对齿轮的大小和齿都按比例画，箭头是它们互相推的力；另一幅是放大的一个齿。一开始的两轴距离和齿宽，是实验室里那只箱子的尺寸。先换挡位，再试着把 1 挡做结实。"><Tooth /></Figure>
        <ul>
          <li><strong>1 挡最难。</strong>齿比越大，小齿轮越小，力越大，齿还越细。照实验室里那只箱子的尺寸（两轴 <V id="gap" />，齿宽 <V id="wide" />），1 挡咬合处要顶 <V id="force1" />，齿根 <V id="stress1" />；6 挡只要 <V id="stress6" />。</li>
          <li><strong>实验室里那只画小了。</strong>表面渗碳再淬火的合金钢，齿根长期受得住的最多约 <V id="steel" />（<a href="https://khkgears.net/new/gear_knowledge/gear_technical_reference/bending-strength-of-spur-and-helical-gears.html">齿轮手册</a>），那只箱子的 1 挡是它的四倍多。力真的由两对齿分担一部分，赛车的箱子也不求用很多年，仍然差得远。</li>
          <li><strong>这一页开头的箱子，是照这个式子画的。</strong>两轴拉开到 110 mm、齿宽加到 36 mm，1 挡降到 <V id="better" />，正好到上限跟前。这还不等于受得住：手册要再留至少两成的余量，而我们没有算过载，也没有算相邻的齿会分担一点。它只说明大小对了，实验室里那只差着四倍。别的挡也让齿根受同样大的应力，齿就可以窄得多，所以六对齿轮从 1 挡到 6 挡一个比一个薄。</li>
          <li><strong>箱子多大，由扭矩定，不由功率定。</strong>式子里只有 {m`\vM`}，没有转速。功率一样，转得越快的发动机扭矩越小，箱子就能做得越轻。</li>
          <li><strong>为什么用钢，还要渗碳。</strong>同一份手册里，一样渗了碳，普通碳钢受得住的不到合金钢的一半。换弱一倍的材料，由上面的式子，齿就要宽一倍。渗碳让表面硬，耐磨；芯部留着韧性，换挡时一撞不会崩。</li>
        </ul>
        <p><strong>为什么是六个挡。</strong>挡越多，步子越小，缺口越浅，可每换一次挡，真车都要断一下动力。实验室没有算这一笔，我们自己估。</p>
        <Step kind="approx">动力断开 {m`\vta`} 秒，车就白白滑 {m`\vta`} 秒。另外，发动机自己转着也有动能 {m`\tfrac12\vJe\vom^2`}，换挡时它要从 {m`\vomA`} 掉到 {m`\vomB`}，假设差的这一份全在箱子里磨成热，下一个挡里又要用功率重新转上去：</Step>
        <Eq id="toll" />
        <p>赛车的换挡大约 <a href="https://luxe.outlookindia.com/tech-auto/auto/sequential-gearboxes-explained-why-theyre-essential-in-modern-racing">30 到 50 毫秒</a>，这里取 {m`\vta`} 是 0.05 秒；{m`\vJe`} 没有找到这台发动机的数，假设 0.15 kg·m²。2 挡换 3 挡，一次约 <V id="toll" />。1 挡和 6 挡不动，中间按车速差一样分：</p>
        <table className="values"><caption>75 → 250 km/h，和六个挡比，差几秒</caption><thead><tr><th scope="col">几个挡</th><th scope="col">换挡不花时间</th><th scope="col">算上停顿和惯量</th></tr></thead><tbody>
          <tr><th scope="row">3 个</th><td><V id="g3" /></td><td><V id="r3" /></td></tr><tr><th scope="row">4 个</th><td><V id="g4" /></td><td><V id="r4" /></td></tr><tr><th scope="row">5 个</th><td><V id="g5" /></td><td><V id="r5" /></td></tr><tr><th scope="row">8 个</th><td><V id="g8" /></td><td><V id="r8" /></td></tr><tr><th scope="row">12 个</th><td><V id="g12" /></td><td><V id="r12" /></td></tr>
        </tbody></table>
        <p>三个太少，缺口太深；十二个太多，时间全花在换挡上。五到七个几乎一样，正好以六个最快，这一点要当成巧合：停顿换成 0.1 秒，最快的就是五个。何况每多一对齿轮，箱子就更长、更重。可靠的是前半句：<strong>步子小到一成多以后，再加挡就不值了</strong>。</p>
      </Sec>

      <Sec title="和手感对不上的地方">
        <p>很多人觉得“最高速度”定低，车明显更冲。实验室却说时间没变。两边可能都没错。</p>
        <p>同样挂着 2 挡、车速 90 km/h，定在 340 时加速是 <V id="feelLong" />，定在 220 时是 <V id="feelShort" />。这一下推背是真的。可是这个车速下，长的那套本来就不该挂 2 挡；换回 1 挡，加速是 <V id="feelBack" />，差不多追平了。<strong>看同一个挡，短的赢；看同一个车速，谁也没赢。</strong>计时看的是后一种。</p>
        <p>那么算上真车换挡的损失，结论会变吗？</p>
        <table className="values"><caption>100 → 200 km/h，这一章的小模型加上停顿和发动机的惯量</caption><thead><tr><th scope="col">最高速度</th><th scope="col">要几秒</th></tr></thead><tbody>
          <tr><th scope="row">220</th><td><V id="real220" /></td></tr><tr><th scope="row">250</th><td><V id="real250" /></td></tr><tr><th scope="row">290</th><td><V id="real290" /></td></tr><tr><th scope="row">340</th><td><V id="real340" /></td></tr>
        </tbody></table>
        <p>每一行都慢了，默认的慢 <V id="tollAll" />，其中停顿占 <V id="tollPause" />。所以实验室的加速时间整体偏快。但各行之间还是只差百分之几秒，也没有“越低越快”的规律：这一段里都要换三四次挡，谁碰巧多换一次，谁就多付一份。</p>
        <p>惯量还可以换一种说法：挂着某个挡，车就像重了 {m`\vJe(\vik\vif/\vrw)^2`} 公斤，1 挡 <V id="heavy1" />，6 挡 <V id="heavy6" />。它最多吃掉 1 挡的一小部分力气，而 1 挡的力气本来就用不完。</p>
        <p>游戏里换挡停多久、有没有算惯量，GT7 没有公布，我们也没有在游戏里量过。如果你在同一段直道上计时，发现定低了真的更快，而且差得比上面大，那就是游戏里还有我们没算到的东西。</p>
        <p><strong>1 挡是另一回事。</strong><P id="power" />算过，直着开，<V id="power/edge0" /> 以下是后轮在限制，发动机给多了也接不住。所以 1 挡的齿比不是在挑功率，只要让推力刚好顶到后轮的 <V id="power/hook" /> 附近就够。实验室里从 50 加到 100 km/h：</p>
        <table className="values"><thead><tr><th scope="col">1 挡齿比</th><th scope="col">50 → 100 km/h</th></tr></thead><tbody>
          <tr><th scope="row">2.60，最长</th><td><V id="first26" /></td></tr><tr><th scope="row">2.90</th><td><V id="first29" /></td></tr><tr><th scope="row">3.15，默认</th><td><V id="first315" /></td></tr><tr><th scope="row">3.70，最短</th><td><V id="first37" /></td></tr>
        </tbody></table>
        <p>太长，推力够不着后轮的上限；太短，早早就要换 2 挡。50 km/h 时默认的 1 挡已经让发动机转到 <V id="from50" />。再慢，比如原地起步，发动机会被拖到转不动，要靠<strong>离合器</strong>，一片能打滑的摩擦片，把它和车轮隔开。实验室假设发动机至少有 2000 转，只影响大约 27 km/h 以下，所以起步的好坏不要用它来比。</p>
      </Sec>

      <Sec title="坐进 GT7 里怎么用">
        <p>先开几圈，在最长的直道末端、踩刹车之前看一眼转速表和车速。</p>
        <ul>
          <li><strong>最高挡，指针贴着红线，车速不涨了</strong>：定低了。这是变速箱最贵的错，马上调高。</li>
          <li><strong>最高挡，在 7000 转上下，刚要到该换挡的地方</strong>：正好，不用动。</li>
          <li><strong>最高挡还没挂上，或者挂上了还没过功率最高点</strong>：定高了。代价只有百分之一两秒，可以调低一点，不急。</li>
          <li><strong>一步到位</strong>：最高速度 = 最长直道的末端车速 × 1.1。前面有车挡风，或者直道下坡，末端会更快，再留十来 km/h。</li>
          <li><strong>先练换挡，再调齿比</strong>：拉到红线才换，比 7000 转换多花的时间，比“最高速度”从头拉到尾能换来的加速多好几倍。</li>
        </ul>
        <p><strong>什么时候值得单独动一个挡。</strong>先定“最高速度”，再动单个的挡。值得动的只有这几种：</p>
        <ul>
          <li>出慢弯时 1 挡一给油就打滑：1 挡调长，也就是数字调小。代价是更慢的弯里没劲。</li>
          <li>最常见的那个弯，出弯的车速正好在换挡的地方：把那一挡挪长一点，出弯时不用马上换。省下的是一次停顿，不是推力。</li>
          <li>直道末端刚换上高一挡就要刹车：把低一挡挪长一点，少换一次。</li>
        </ul>
        <p>每次挪完，看看相邻的步子是不是忽然变得很大。一步大一倍，缺口深到四倍。</p>
        <p><strong>和游戏不一样的地方。</strong>GT7 的“最高速度（自动设定）”会把六个挡的齿比都重写一遍；这里它只改终传，各挡之间的步子不变。照这个说法，在游戏里要先动它，再动单个的挡，否则单独调好的会被盖掉。游戏重写以后步子是否还均匀，要自己看一眼数字：每个挡到红线的车速，是不是差得差不多。真的比赛没有这么自由，齿比要事先登记；2024 年 <a href="https://www.fia.com/sites/default/files/2024_lmgt3_wmsc_2023.10.19_published_2023.10.19.pdf">LMGT3 的规则</a>第 8.3 条只给勒芒单独留了一套，那里的直道最长。</p>
      </Sec>

      <Sec title="带走一条规则">
        <p>一辆没见过的车，看两个数就够：末端车速，和末端的转速。</p>
        {d`\text{${"最高速度"}} \approx \text{${"末端车速"}}\times\frac{\text{${"红线"}}}{\text{${"该换挡的转速"}}}`}
        <p>这辆车的后一项是 1.1。换一台发动机，先找它换挡前后功率一样的转速：功率一直涨到红线的，这一项只比一多一点点，末端就该快贴着红线；功率早早就平了的，比如装了限制器，转速高低都一样，定高一点更不会错。</p>
        <p>直道的故事到这里就讲完了。把它们排起来，踩到底以后，每一刻只有一样东西说了算：</p>
        <ol>
          <li><strong>慢的时候，是后轮。</strong>1 挡再短也没用，要等方向回正。</li>
          <li><strong>过了分界，是功率。</strong>变速箱的活，是把它几乎全部送到地面，而它本来就做得到九成八。</li>
          <li><strong>快到头了，是空气。</strong></li>
          <li><strong>只有一种情况，是变速箱自己：</strong>末端顶到了红线。</li>
        </ol>
        <p>所以直道慢，先看转速表。没有顶到红线，就别在变速箱里找时间，去看出弯的车速、功率和阻力。</p>
        <p>没有算的：换低挡时发动机把后轮往回拖，进弯前降得太早可能让后轮先锁，<P id="brake" />提过一点；半路松油再踩的过程；齿轮发热。</p>
        <Aside title="哪些数是假设的，错了会怎样">
          <ul>
            <li>六个齿比来自一套登记过的真车齿比，290 是假设的。换一个默认值，六条曲线一起挪，上面的结论不变。</li>
            <li>过了功率最高点以后掉得多快，是推断的。掉得慢一些，换挡转速就更靠近红线，1.1 也会变小；方向不变。</li>
            <li>停顿 0.05 秒、惯量 0.15 都是假设。它们翻倍，换挡更贵，六个挡会变成五个最好，“定低更贵”只会更明显。</li>
            <li>发动机到地面剩九成，对每个挡都一样，是假设。真的箱子每个挡略有不同。</li>
          </ul>
        </Aside>
      </Sec>
    </>
  );
}
