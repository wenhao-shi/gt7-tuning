import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Step } from "../../kit/Prose.tsx";
import { Four, Cells, Twist, Whose } from "./cells.tsx";
import { Carry, Each, Loop, Where, WhereReads } from "./laps.tsx";
import { Axles, Price } from "./limits.tsx";
import { Both } from "./open.tsx";
import { Ask, Body, Copied, Habits, Other, Stranger, StrangerKnobs, StrangerReads, Trust, TrustReads } from "./other.tsx";
import { Collinear, Pair, PairKnobs, PairReads, Plane, PlaneReads, Single, SingleKnob } from "./plane.tsx";

const { m, q, V, Eq, R, P, Beside, Block, Explore } = kit("choose");

/** 每个实验背后正在跑的代码 */
const WHERE = codeOf("learn/chapters/choose/lap.ts", "lap"), ONE = codeOf("learn/chapters/choose/model.ts", "change", "column"), PAIR = codeOf("learn/chapters/choose/model.ts", "pair", "solution"), ADD = codeOf("learn/chapters/choose/model.ts", "predict", "trial"), STRANGER = codeOf("learn/chapters/choose/advice.ts", "tip");

export default function Choose() {
  return (
    <>
      <p className="lead">弯里推头。可能是前防倾杆太硬，可能是后下压力太多，也可能只是你的方向打得太急。滑块有几十个，先动哪一个？</p>
      <p>前面每一页拆开一个零件，这一页把它们装回去用。一共问三句：<strong>一圈的时间藏在哪里，那里是哪根轴先用满，哪个滑块只帮那根轴。</strong></p>

      <Beside id="loop" picture={<Loop />} notes={[
        <>赛道的俯视图，右下角那条短白线是起点。{m`\vs`} 从起点沿着路量，单位 m，往前走是正；{m`\vv`} 是车在这一小段上的车速，单位 m/s。跑完一圈花的时间是 {m`\vtl`}，单位 s。</>,
        <>{m`\vR`} 从弯心量到路中间，单位 m。{m`\vn`} 是车往弯心加速的本事，写成几个 g。{m`\vt`} 是亮着的那一段要跑多久，单位 s。名字下面是每个弯花的时间，不算直道。</>,
      ]}>
        <Block id="lap" big title="一圈的时间，是一小段一小段加起来的">
          <Step kind="define">把每一小段路除以那里的车速，再加起来：</Step>
          <Eq id="lap" />
          <p>拿一条小赛道来算。它是虚构的：三种弯各两个，都转 90°，直道从 150 m 到 800 m。入弯和弯中一直开在极限上，出弯时方向回掉几成就给几成油，跑一圈 <V id="lap" />。</p>
          <p>路是一米一步算的。切得再细，总时间会差不到 0.1 秒，后面拿来比较的差，动不到 10 毫秒。</p>
        </Block>
        <Block id="corner" title="弯里：跑得最久的弯，最值得快一点">
          <Step kind="derive">由 <R eq="whole/turn" />，弯里最快 {m`\vv = \sqrt{\vn\vg\vR}`}。路的长度不变，所以 {m`\vt`} 正比于 {m`\vn^{-1/2}`}。两边取对数再求微分：</Step>
          <Eq id="corner" />
          <p>抓地多 1%，弯里的时间少半个 1%。<strong>所以要紧的不是哪个弯最难开，是哪个弯跑得最久。</strong></p>
        </Block>
      </Beside>

      <Beside id="carry" picture={<Carry />} notes={[
        <>中速 2 后面的 800 m 直道，横轴是时间，曲线下面的面积是走过的路。{m`\vvo`} 是出弯那一刻的车速，从零量起，单位 m/s；{m`\va`} 是那一刻曲线的坡度，单位 m/s²，加速是正。{m`\delta\vv`} 是第二次快了多少，画得很大。加速时两次走在同一条线上，只画了蓝的；红点是第二次开始的地方。</>,
        <>{m`\vvp`} 是踩刹车前的最高车速，从零量起，单位 m/s。左边那块是跳过的路，右边那块是末端补上的路，面积一样大。蓝虚线是第一次，红线是第二次。</>,
      ]}>
        <Block id="skip" big title="直道：出弯快一点，等于跳过开头一截">
          <p>同一辆车上两次直道，第二次出弯快了 {m`\delta\vv`}。这时方向已经回正，油门踩到底，能加多快只看车速，所以两次走的是同一条加速曲线。</p>
          <Step kind="derive">第二次只是从稍后面的一点开始，跳过了开头 {m`\delta\vv/\va`} 秒。跳过的那截路长 {m`\vvo\,\delta\vv/\va`}。</Step>
        </Block>
        <Block id="carry" title="跳过的路，要在最快的地方补上">
          <Step kind="derive">直道一样长，少走的要在末端补上，那时的车速是 {m`\vvp`}。省下的减去补上的：</Step>
          <Eq id="carry" />
          <p>这条直道出弯时 <V id="v0" />，那一刻能加 <V id="a" />，刹车前最快 <V id="peak" />。出弯多快 1 km/h，手算省 <V id="hand" />，完整计算 <V id="full" />。</p>
          <Checks>
            <li>单位：{m`\mathrm{(m/s)/(m/s^2) = s}`}，括号里没有单位。</li>
            <li>刹车点也会挪一点。但在那一点，加速的车速和刹车的车速正好相等，挪一点点不改变时间。</li>
            <li>式子里没有直道的长度，只有 {m`\vvp`}。直道长一倍，{m`\vvp`} 只高一些，省下的时间远不到两倍。</li>
          </Checks>
        </Block>
      </Beside>

      <Explore id="where" code={WHERE} controls={null} reads={<WhereReads />} notes={<>
        <p>一条带子是一个弯连同后面的直道，越宽，那里省得越多，三个设定用同一把尺。抓地多 1% 时最宽的是高速 2，有 <V id="fast5" />，因为高速弯跑得久。</p>
        <p>整圈省 <V id="gripAll" />、<V id="powerAll" /> 和 <V id="dragAll" />。<strong>这辆车在这条赛道上，瓶颈是抓地。</strong>直道更长，或者车更没力气，次序会变，所以每条赛道都要重新问。</p>
      </>}><Where /></Explore>

      <Beside id="each" picture={<Each />} notes={[<>六次计算画在一张图上：每次只让一个弯的抓地多 1%，别处都不变，整圈省几毫秒就写在那个弯旁边。</>]}>
        <Block id="each" title="时间在哪里省下，不等于在哪里赚到">
          <p>常听说“长直道前面的弯最要紧”。800 m 的直道刚才省了 <V id="after6" />，可是只让它前面那个弯的抓地多 1%，直道上只省 <V id="exit6" />。其余的来自直道尽头：刹得更晚，进弯更快。</p>
          <p>这样一个弯一个弯地重跑，高速 2 仍然最值钱，一圈省 <V id="only5" />。中速 2 后面是 800 m，省 <V id="only6" />；中速 1 后面只有 180 m，省 <V id="only2" />；低速 1 只有 <V id="only1" />。</p>
          <p><strong>所以先看哪个弯跑得久；差不多久的，再看后面的直道长不长。</strong></p>
        </Block>
      </Beside>

      <Beside id="axles" picture={<Axles />} notes={[<>高速弯弯中。{m`\vnf`}、{m`\vnr`} 是前轴、后轴各在横向几个 g 时用满，纵轴从 1.5 g 画起。{m`\vn`} 是整辆车的极限，停在矮的那根。{m`\vB`} 从前轴量到后轴：后轴高是正，前轴先用满；后轴矮是负，后轴先用满。</>]}>
        <Block id="axle" big title="哪根轴先用满，哪根轴的抓地才值钱">
          <p>“抓地多 1%”说得太笼统。车有两根轴，调校通常只帮其中一根。</p>
          <Step kind="derive">两根轴拐的是同一个弯，谁先用满（<R eq="whole/limit" />），整辆车就到头了。平衡是两个极限的比减一（<R eq="whole/balance" />），<P id="again" />算过它怎么变，就是两个极限各变几成，相减：</Step>
          <Eq id="first" />
          <p>第一个式子有一个折角。{m`\vB`} 是负的，{m`\vn = \vnr`}，前轴再好也没有用；{m`\vB`} 是正的，正好反过来。<strong>所以平衡的正负不只是手感，它说出该帮哪根轴。</strong></p>
        </Block>
      </Beside>

      <Beside id="nine" picture={<Cells />} notes={[<>实验室的“转向特性”表。琥珀色的是先用满的那根轴；百分数是平衡，正的是前轴先用满，负的是后轴。毫秒是整辆车的抓地多 1% 时，省在这一格的时间：刹车算进下一个弯的入弯，直道上加速算进出弯。</>]}>
        <Block id="nine" title="九格各有各的正负">
          <p>同一辆车，低速弯入弯是前轴先用满，高速弯弯中却是后轴。<strong>一个滑块要是把九格往同一边推，总有几格是帮倒忙。</strong></p>
          <p>出弯那一列只读正负，数字对读在哪一点太敏感。</p>
          <p>毫秒也只说时间省在哪一格，不说是哪根轴的功劳。看低速弯出弯：后轴先用满，照理只有后轴值钱。可是只让前轴的抓地多 1%，这一格省 <V id="outF" />；只让后轴多 1%，省 <V id="outR" />。因为前轴让入弯和弯中快了，车带着这份车速出弯。</p>
        </Block>
      </Beside>

      <Beside id="whose" picture={<Whose />} notes={[
        <>每个弯两条：浅灰是只让前轴的抓地多 1%，深灰是只让后轴多 1%，数是省下的毫秒。刹车算进后一个弯。</>,
        <>亮着的两段是同一格：两个高速弯的弯中。{m`\vga`} 从这根轴原来的极限往上量，单位 %，变高是正。{m`\vwi`} 是只有这一格的极限高 1% 时，整圈少几毫秒。右边蓝虚线是原来一圈，红线是现在，两头差的那一截就是省下的时间，画得很大。</>,
      ]}>
        <Block id="whose" title="要问哪根轴值钱，就每次只让一根变好">
          <p>把整圈重跑两遍：前轴 <V id="frontMs" />，后轴 <V id="rearMs" />。<strong>这辆车在这条赛道上要先找后轴。</strong></p>
          <p>分开看弯，低速弯要前轴，<V id="slowF" /> 对 <V id="slowR" />；高速弯要后轴，<V id="fastF" /> 对 <V id="fastR" />，和入弯、弯中的正负一致。</p>
        </Block>
        <Block id="book" title="一个改动值多少，记成一本账">
          <Step kind="approx">九格各看自己先用满的那根轴，极限高了百分之几，乘上这一格的分量，再加起来。带到后面去的车速也算在分量里：</Step>
          <Eq id="book" />
          <p>{m`\vwi`} 不是上一张图里的毫秒，这里也没有一格一格去算。<strong>这本账只用来看方向：哪几格的极限高了，哪几格低了。</strong>具体的毫秒，下面都由完整计算跑一圈得到。</p>
        </Block>
      </Beside>

      <Beside id="price" picture={<Price />} notes={[
        <>高速弯弯中，两根轴各自的极限，单位 g，纵轴从 1.55 g 画起。蓝虚线是原来，红线是现在。整辆车的极限是矮的那根。</>,
        <>三条线从同一点出发，往右是平衡好起来，往上是这个弯能开得更快。前下压力从 100% 减到 60%，后下压力从 100% 加到 140%，防倾杆从 D3、D4 拧到 D6、D1。两条细虚线是照式子算的：每治好一点，极限高 1%，或者半个 1%。</>,
      ]}>
        <Block id="three" big title="治同一个毛病，三种价钱">
          <p>高速弯弯中是 <V id="B7" />，后轴先用满。把它往零拉，有三种办法。用 <R eq="first" /> 就能看出各值多少：</p>
          <ul>
            <li><strong>帮后轴。</strong>{m`\vnr`} 高 1%，平衡好一点，极限也高 1%。</li>
            <li><strong>从前轴挪给后轴。</strong>防倾杆和弹簧不产生抓地，只改载荷转移怎么分（<R eq="arb/answer" />）。后轴高了，前轴就低了。</li>
            <li><strong>削弱前轴。</strong>平衡一样好看，{m`\vnr`} 没有动，极限一点不高。</li>
          </ul>
          <p><strong>平衡好看不等于快，要看矮的那根有没有长高。</strong></p>
        </Block>
        <Block id="percent" title="平衡每治好一点，极限高多少">
          <p>完整计算里，三种办法让极限高百分之 <V id="helpPer" />、<V id="shiftPer" /> 和 <V id="weakenPer" />。走过零以后，先用满的换成前轴，再帮后轴也不涨了。</p>
          <p>“挪”为什么不到一半？守恒的是载荷：后轴少搬多少，前轴就多搬多少。亏掉的抓地按平方涨（<R eq="whole/axle" />），并不守恒。只有两头本来各搬一半，又只挪一点点，后轴省的才等于前轴赔的，极限高半个 1%。</p>
          <p>这辆车的前轴本来就搬得多：{m`\vlam`} 从 <V id="lam0" /> 走到 <V id="lam1" />，前轴赔的一路都比后轴省的多。</p>
        </Block>
      </Beside>

      <Beside id="twist" picture={<Twist />} notes={[<>前杆 D6、后杆 D1，和原来比。红条从正中量起，往右是这一格快了几毫秒，往左是慢了。</>]}>
        <Block id="twist" title="防倾杆不挑阶段，赚到的又还回去">
          <p>放到一圈里，有一件怪事。后下压力加两成，<V id="helpT" />。防倾杆拧到头，高速弯也治到了 <V id="shiftB" />，一圈却几乎没变，<V id="shiftT" />。</p>
          <p><strong>因为防倾杆把九格一起往推头那边推：高速弯赚到的，低速弯和中速弯入弯又还了回去。</strong></p>
          <p>只硬一档还赚一点，再往下拧，{m`\vD^2`} 让前轴亏得一档比一档多。</p>
        </Block>
      </Beside>

      <Beside id="pushes" picture={<Four />} notes={[<>四个滑块各自单独动一次。横着是入弯、弯中、出弯，竖着是三种弯。往右的箭头是更推头，往左是更容易甩尾，越长变得越多，点是没有动。出弯那一列变得太多，箭头只画到格子那么长。</>]}>
        <Block id="pushes" title="能买到时间的，只推该推的格子">
          <ul>
            <li>前防倾杆硬一档：九格都往推头推。一圈<V id="barT" />。</li>
            <li>前轴制动力 70% → 68%：只动入弯。一圈<V id="brakeT" />。</li>
            <li>后下压力加一成：都往推头推，越快越多。一圈<V id="airT" />。</li>
            <li>加速灵敏度 36 → 5：弯中，低速弯往甩尾，高速弯往推头；出弯都往推头；入弯几乎不动。一圈<V id="diffT" />。</li>
          </ul>
          <p>这不是滑块的名次，四样动的幅度差得远。加速灵敏度是一路减到 5 的，头一步从 36 减到 30 只<V id="diffStep" />，不如制动挪两个百分点；后下压力要是加两成，又排到它前面。换一辆车、一条赛道、一个车手，次序也会变。</p>
        </Block>
      </Beside>

      <Beside id="both" picture={<Both />} notes={[
        <>加速灵敏度从 36 减到 5。横着是弯中的平衡，正中是零。蓝虚线是原来，红线是现在。小车画的是原来，琥珀色的轴先用满。</>,
        <>低速弯出弯。横着是方向盘已经回了几成，竖着是这时候能加多快，单位 m/s²。蓝虚线和红线是后轮接得住的，白线是这一页的车手要的。</>,
      ]}>
        <Block id="both" title="有一个滑块，两头一起治">
          <p>加速灵敏度在两种弯里往相反的方向推。锁住的后轴在急弯里让车更推，在缓弯里让车尾更活（<R fig="diff/where" />）。</p>
          <p>松开它，低速弯弯中从 <V id="B1" /> 回到 <V id="diffSlow" />，高速弯从 <V id="B7" /> 回到 <V id="diffFast" />。<strong>两格的毛病正好相反，它各自往零拉。</strong></p>
          <p>前轴制动力和加速灵敏度一起动，<V id="recipeT" />。把它记作<strong>参考车的配方</strong>，后面还要用。</p>
        </Block>
        <Block id="foot" title="省下的时间来自弯中，不来自出弯">
          <p><P id="diff" />说过，松开它，出弯不会更快。这句仍然对：过弯的车速高了，车只是带着它出弯。出弯时能接住的油反而少了。方向刚开始回，原来后轮还接得住 <V id="most36" /> 的加速，松开以后只剩 <V id="most5" />，再多，后轴就先往外滑。</p>
          <p>这一页的车手碰不到这条线：方向回几成，他就给几成油，那一刻只要 <V id="asks" />。换一个轮胎能接多少就给多少的车手，仍然<V id="diffLimit" />，四个滑块的次序也不变。</p>
          <p>没有算进去的，是油给过了头、轮子真的转起来的时候。你常这样，就少松一点。</p>
        </Block>
      </Beside>

      <Explore id="single" code={ONE} controls={<SingleKnob />} reads={null} notes={<>
        <p>两把尺都是平衡，单位是百分点，往右更推头，往左更容易甩尾。{m`\vBoi`} 是动手以前，{m`\vBi`} 是现在；{m`\vxj`} 从原来的档位量起，调硬是正；{m`\vcij`} 是动一步变几点。</p>
        <Step kind="approx">动得不多时，变化正比于动了几步，几个滑块的变化直接相加：</Step>
        <Eq id="add" />
        <p>一档防倾杆和 1% 下压力没法直接比，所以一步取滑块全程的十分之一左右，防倾杆取一档。换一种步子，只会整个变长变短，<strong>方向不变</strong>。</p>
      </>}><Single /></Explore>

      <Explore id="plane" code={ONE} controls={null} reads={<PlaneReads />} notes={<>
        <p>原点是原来的车，一个箭头是一个滑块动一步。读数是横着、竖着各变几点。三种方向各有来历：</p>
        <ul>
          <li><strong>斜着：防倾杆、弹簧。</strong>载荷怎么分只看谁硬（<R eq="arb/answer" />），和车速、刹车都没有关系。</li>
          <li><strong>竖着：下压力，车高偏一些。</strong>下压力按车速的平方涨（<R eq="air/down" />），车高改的是它前后怎么分（<R eq="height/share" />）。</li>
          <li><strong>横着：前轴制动力、减速灵敏度。</strong>弯中既不刹车也不拖着发动机。</li>
        </ul>
        <p>所以先问毛病<strong>随不随车速变，出在哪个阶段</strong>，弄清楚就知道找哪一家。同一家的前和后，箭头正好相反，再用价钱来挑。</p>
        <p>没有画的：加速灵敏度要分弯的急缓；外倾角自己有一个最好的值（<R eq="camber/best" />），别拿它换平衡；减振器在稳稳过弯时一格也不动。</p>
      </>}><Plane /></Explore>

      <Beside id="cross" picture={<Collinear />} notes={[
        <>和上一张图同样的坐标，都是动一步的箭头。灰的是两个箭头撑开的平行四边形，面积就是式子里的分母。</>,
        <>原点是原来的车，圈是要去的地方：低速弯入弯不变，高速弯弯中往上。{m`\vx`} 沿着后下压力的箭头量，一步是 10%，加是正；{m`\vy`} 沿着后防倾杆的箭头量，一步是一档，调硬是正。</>,
      ]}>
        <Block id="collinear" big title="两个抱怨，要两个方向不同的滑块">
          <p>参考车低速弯入弯 <V id="B0" />，高速弯弯中 <V id="B7" />。先定一个小目标：<strong>高速弯拉到 −2%，低速弯入弯不许更推。</strong></p>
          <p>最先想到的是两根防倾杆。可是动一步，它们是 {m`(${q("frontX")},\,${q("frontY")})`} 和 {m`(${q("barX")},\,${q("barY")})`}，几乎在同一条直线上，围出的面积只有 <V id="detBars" />。高速弯动几点，低速弯就跟着动几点，怎么配都躲不开。</p>
          <p>后下压力和后防倾杆张得开，面积是 <V id="detPair" />。<strong>要分开治两个毛病，得找两列方向不同的滑块。</strong></p>
        </Block>
        <Block id="solve" title="两个箭头首尾相接，正好走到">
          <Step kind="derive">设后下压力动 {m`\vx`} 步，后防倾杆动 {m`\vy`} 步。两格就是两个方程，解出来是：</Step>
          <Eq id="pair" />
          <table className="values">
            <thead><tr><th scope="col">动一步</th><th scope="col">低速弯入弯</th><th scope="col">高速弯弯中</th></tr></thead>
            <tbody>
              <tr><th scope="row">后下压力 +10%</th><td><V id="airX" /></td><td><V id="airY" /></td></tr>
              <tr><th scope="row">后防倾杆 +1 档</th><td><V id="barX3" /></td><td><V id="barY3" /></td></tr>
              <tr><th scope="row">想要</th><td>不变</td><td><V id="want" /></td></tr>
            </tbody>
          </table>
          <p>低速弯要不变，{m`\vy = ${q("ratio")}\,\vx`}。代进高速弯，每一步下压力只剩 <V id="left" /> 点，所以 {m`\vx = ${q("x")}`}，{m`\vy = ${q("y")}`}。取整，后下压力加三成，后杆硬两档。</p>
        </Block>
      </Beside>

      <Explore id="pair" code={PAIR} controls={<PairKnobs />} reads={<PairReads />} notes={<>
        <p>箭头照列相加，白的是后下压力，灰的是后杆；红点是完整计算。滑块一格走得大，两条线比目标各放宽了一点：高速弯 0.3 点，低速弯 0.1 点。</p>
        <p>加三成，再硬两档，低速弯入弯 <V id="pairSlow" />，高速弯 <V id="pairFast" />。后杆调硬，单看是让车尾更活；放在这里，它只把低速弯多推的那一点拉回来。</p>
        <p>代价在直道上，最高车速低 <V id="pairTop" />。整圈算下来<V id="pairT" />。再加上参考车的配方，<V id="allT" />，几乎就是两份相加。</p>
      </>}><Pair /></Explore>

      <Explore id="trust" code={ADD} controls={null} reads={<TrustReads />} notes={<>
        <p>随手挑三个滑块，动三十次，每次看两格。点在斜线上，就是照列相加和完整计算一样；红的一截是差了多少。</p>
        <p>车里藏着好几个折角，直线越不过去：先用满的轴换了一根；离合片从打滑变成锁住（<R eq="diff/hold" />）；车身碰到缓冲块；底板低过了最好的高度（<R eq="air/best" />）。前轴制动力从 70% 退到 63%，照列加是 <V id="step3add" /> 点，真的是 <V id="step3" /> 点。</p>
        <p><strong>一次动全程的一成，跑一圈，再从新的地方量下一步。</strong>方向靠推理，大小靠试。</p>
      </>}><Trust /></Explore>

      <Beside id="habits" picture={<Habits />} notes={[
        <>设定不动，每次只改一种开法，三种弯的平衡各变几点。红的是手脚，灰的是一档防倾杆，用同一把尺。往右是更推头，往左是更容易甩尾。</>,
        <>同样多踩 0.1 g，只有制动力的分法不同。灰箭头是地面往后拉前轴、后轴的力各占几成。</>,
      ]}>
        <Block id="hands" big title="你的手脚，比一档防倾杆管用">
          <p>前面每一格都是同一个车手开出来的，你不会正好这样开。方向打得急，前轴要多出一份力让车头转起来（<R eq="ballast/turn" />）；早给油，后轮往前用掉一份，侧面就少一份（<R eq="tyre/side" />）。</p>
          <p>所以<strong>低速弯入弯推头，先把方向早一点、慢一点打；弯中甩尾，先问这时候后轮在推多少。</strong>手脚改的是这一个弯，而且不收钱。换几种开法毛病都在，才轮到滑块。</p>
          <p>还有一笔更大的账。车手离极限差 1%，和抓地少 1% 一样，一圈丢 <V id="shy" />，差不多就是前面那一整套下压力加防倾杆。平衡离零近一点的车，多半敢开得更满。这里的车手永远开到极限，算不出这份好处：<strong>防倾杆要是值得调，买的多半是这个。</strong></p>
        </Block>
        <Block id="brake" title="滑块一动，习惯会反过来">
          <p>常听说“带着刹车，车头更肯转”，这辆车却更推。两句都对：<strong>多踩一点，同时做两件事。</strong>重量搬到前轴，帮车头；又从两根轴各拿走一份侧向的力，谁分到的制动力多，谁亏得多（<R eq="brake/turning" />）。</p>
          <p>前轴拿七成，亏的盖过了帮的，推头。只拿六成，后轴那四成压在正在变轻的轴上，亏得更多，甩尾。65% 上下，两件事差不多抵消。</p>
          <p>所以动过前轴制动力，自己的刹车习惯要重新试。</p>
        </Block>
      </Beside>

      <Beside id="other" picture={<Other />} notes={[<>只有四个弯的赛道，两个高速弯连在一起。小跑车的抓地多 1%，每个弯连同后面的直道省几毫秒，越宽省得越多。</>]}>
        <Block id="other" big title="换一辆车，换一条赛道">
          <p>一辆虚构的后驱小跑车：轻，短，窄。车尾一片固定的大翼，和参考车的一样有力，车头的下压力却只有参考车的两成，都不能调。</p>
          <p>车手说：<strong>入弯车头不肯进，越快越推；可是低速弯里一给油，车尾又甩出去。</strong></p>
          <p>三句问话照问。时间在高速 2。只让前轴的抓地多 1%，一圈省 <V id="lightF" />；只让后轴多 1%，几乎不变，还<V id="lightR" />。因为后轮抓得越牢，锁住的差速器越拦着车头转，先用满的前轴又多一份活。</p>
          <Body />
        </Block>
      </Beside>

      <Explore id="stranger" code={STRANGER} controls={<StrangerKnobs />} reads={<StrangerReads />} notes={<>
        <p>亮着的是最值钱的弯，框住的是它的入弯和弯中。琥珀色的轴先用满；蓝虚线是原来，红线是现在，正中是零。四个滑块拖的都是前面见过的：{m`\vbe`} 是前轴的制动力占几成，{m`\vKbf`}、{m`\vKbr`} 是两根防倾杆多硬，加速灵敏度改的是离合片扛得住的 {m`\vMh`}。</p>
        <p>制动太靠后的那一套，入弯的平衡好看多了，四个弯里都快了一点，低速弯前面那条直道却慢了：直着刹车时后轴先用满，只好早一点刹。</p>
      </>}><Stranger /></Explore>

      <Beside id="copied" picture={<Copied />} notes={[
        <>两辆车都在四个弯的赛道上，都只把加速灵敏度从 36 减到 5。小车画的是减了以后，琥珀色的轴先用满。红条是高速弯弯中那一格。</>,
        <>上面三张九格是小跑车，三行是低速弯、中速弯、高速弯。往右更推头，往左更容易甩尾，点是没有动。下面一个点是一种没有实测的假设。</>,
      ]}>
        <Block id="copied" title="同一个改动，换一辆车就慢了">
          <p>参考车的配方是前轴制动力 68%、加速灵敏度 5。参考车带着它跑这条赛道，<V id="recipeHome" />。小跑车照搬，<V id="recipeAway" />。</p>
          <p><strong>慢在加速灵敏度。</strong>高速弯弯中，参考车是 <V id="B7" />，后轴先用满；小跑车是 <V id="lightB7" />，前轴先用满，因为车尾的翼越快压得越狠，车头却没有。锁住的后轴在缓弯里帮着车头转，松开它，对参考车是治病，在这里是把帮手撤走，这一格推到 <V id="looseB7" />。</p>
          <p>低速弯出弯倒是稳了，省下的不够赔。单独动它，<V id="looseAway" />。制动那一半照样管用，单独动它，<V id="backAway" />。</p>
        </Block>
        <Block id="good" title="该动的，三样都在给前轴减活">
          <p>入弯那一列 <V id="lightB0" />、<V id="lightB3" />、<V id="lightB6" />，三格都要前轴。前轴制动力减到 66%，前杆软到 D2，后杆硬到 D6，合起来<V id="goodT" />。单独动哪一样，拧到头也不到 0.15 秒。</p>
          <p>车手还抱怨车尾甩，后杆怎么敢调硬？因为在这辆车上，它几乎只推入弯。到了弯中，内侧前轮已经离地，前轴分到的载荷到了头，防倾杆改不动它（<P id="again" />末尾，轿跑的重心抬高以后也是这样）。它治不了的是高速弯弯中，还剩 <V id="goodB7" />，那要靠车头的下压力。</p>
          <p>把没有实测的十九种假设一个个换上，它每次都快，最少的一次也<V id="goodLeast" />。“照搬会慢”却不是次次都对：其中六种，松开以后高速弯几乎没有变慢，照搬反而快，只是每次都不如这一套。</p>
        </Block>
      </Beside>

      <Beside id="ask" picture={<Ask />} notes={[<>参考车，六个弯的赛道。琥珀色的轴先用满，红箭头是这一格要往哪边推：后轴先用满，就往推头那边。</>]}>
        <Block id="use" big title="坐进 GT7 里怎么用">
          <ol>
            <li><strong>先跑几圈，把毛病写成三个词</strong>：哪种弯，哪个阶段，哪一头。写不出来，就还没到动滑块的时候。</li>
            <li><strong>按时间排队。</strong>跑得最久的弯先治（<R eq="corner" />）；差不多久的，先治后面直道长的（<R eq="carry" />）。</li>
            <li><strong>换一种开法再试一次。</strong>毛病没了，改开法。</li>
            <li><strong>只帮先用满的那根轴</strong>（<R eq="first" />），按下面的表找到那一家。</li>
            <li><strong>一次只动一个，动全程的一成</strong>（<R fig="trust" />）。跑一圈，看治好没有，也看另外几格和最高车速付了多少。</li>
            <li><strong>没有反应，不等于没有用。</strong>朝同一个方向再动一成。加速灵敏度头一步很小，因为离合片在高速弯里锁死了（<R eq="diff/hold" />），减到它打滑，后面每一成才看得见。</li>
          </ol>
        </Block>
      </Beside>

      <Block id="faults" title="毛病找哪个滑块">
        <table className="values words">
          <thead><tr><th scope="col">毛病</th><th scope="col">先动</th><th scope="col">代价</th><th scope="col">讲它的</th></tr></thead>
          <tbody>
            <tr><th scope="row">只在<wbr />带着刹车时</th><td>前轴制动力，<wbr />减速灵敏度</td><td>错在后面<wbr />会掉头</td><td><P id="brake" />、<wbr /><P id="diff" /></td></tr>
            <tr><th scope="row">越快越明显</th><td>下压力，<wbr />再看车高</td><td>直道慢</td><td><P id="air" />、<wbr /><P id="height" /></td></tr>
            <tr><th scope="row">每种弯都有</th><td>防倾杆，弹簧</td><td>另一头变差</td><td><P id="arb" />、<wbr /><P id="spring" /></td></tr>
            <tr><th scope="row">一给油就有</th><td>晚一点给，<wbr />再动<wbr />加速灵敏度</td><td>内侧轮空转，<wbr />弯中也会变</td><td><P id="diff" /></td></tr>
            <tr><th scope="row">没到极限<wbr />就不稳</th><td>后轮束角，<wbr />别外束</td><td>直道拖拽</td><td><P id="toe" /></td></tr>
            <tr><th scope="row">只在颠簸<wbr />和路肩上</th><td>减振器</td><td>慢晃和快敲，<wbr />难两全</td><td><P id="damper" /></td></tr>
            <tr><th scope="row">弯里没事，<wbr />直道慢</th><td>先看转速表，<wbr />再看下压力</td><td>弯里慢</td><td><P id="gearbox" />、<wbr /><P id="air" /></td></tr>
          </tbody>
        </table>
      </Block>

      <Block id="rule" big title="带走一条规则">
        <p><strong>先找最值钱的那个弯，看它入弯和弯中是哪根轴先用满，再挑一个滑块：推得动那一格，又不去推符号相反的格子。</strong></p>
        <p>先动哪一个，会随车、随赛道、随人变；参考车的那一套搬到小跑车上，反而慢了。这三句问话不变。</p>
        <Aside title="哪些数是假设的，错了会怎样">
          <ul>
            <li>赛道、小跑车、三种弯都是虚构的。参考车的重心高、前后重量、下压力、轮胎和差速器的数，都是假设或推断的。把它们一个个挪到合理范围的两头重算，四样东西每次都站得住：第二个高速弯最值钱；低速弯要前轴，高速弯要后轴；三种价钱的次序；参考车把加速灵敏度减到 5 会快，最差的一种（预紧大一倍）也<V id="tightDiff" />。</li>
            <li>箭头的方向，只有一种假设能推翻：轮胎倒 1.5° 就最好，而且多抓 10%。那时防倾杆在高速弯弯中几乎不管用，它的箭头躺平了，“两个抱怨”也就没法分开治。</li>
            <li>站不住的是“现在的平衡是多少”。它能挪好几点，于是整圈先找哪根轴会换，前轴制动力 68% 有时变成帮倒忙，前防倾杆硬一档有时反而慢，两个抱怨的解也从几乎不用加到加五成都有。<strong>方向多半可以带走，起点要在自己的车上试。</strong></li>
            <li>一圈的算法假设车手从不失误，出弯按方向回了几成给油，换挡不花时间，左右弯一样，路面是平的。</li>
          </ul>
        </Aside>
        <p>这里没有一个数在 GT7 里核对过。要核对，挑一条有高速弯也有低速弯的赛道，后下压力加一成，看是不是高速弯变得多、低速弯变得少。如果相反，这张图在游戏里就不成立。</p>
        <p>还欠着的：轮胎磨损、升温和燃油变轻，会让平衡在一场比赛里慢慢挪。平衡好一点，车手到底敢多开几分，也没有算，那要在人身上量。</p>
        <p>这本书从一句话开始：开快了，哪一头先滑？现在可以把它问完整：<strong>哪一头先滑，滑在哪里，那里值多少时间，你愿意拿什么去换。</strong></p>
      </Block>
    </>
  );
}
