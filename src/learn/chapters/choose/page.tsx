import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Sec, Step } from "../../kit/Prose.tsx";
import { Given, Pair, Plane, Price, Stranger, Trust, Where } from "./figures.tsx";

const { m, q, V, Eq, R, P, Figure, Experiment } = kit("choose");

/** 每个实验背后正在跑的代码 */
const WHERE = codeOf("learn/chapters/choose/lap.ts", "lap", "sprint"), PAIR = codeOf("learn/chapters/choose/model.ts", "change", "pair", "solution"), STRANGER = codeOf("learn/chapters/choose/model.ts", "carOf", "saved");

export default function Choose() {
  return (
    <>
      <p className="lead">弯里推头。可能是前防倾杆太硬，可能是后下压力太多，也可能只是你的方向打得太急。滑块有几十个，先动哪一个？</p>
      <p>前面每一页拆开一个零件，这一页把它们装回去用。一共问三句：<strong>一圈的时间藏在哪里，那里是哪根轴先用满，哪个滑块只帮那根轴。</strong>问完以后，会给你另一辆车和一条没见过的赛道。</p>

      <Sec title="先问时间在哪里">
        <Step kind="define">一圈的时间，是把每一小段路除以那里的车速，再加起来：</Step>
        <Eq id="lap" />
        <Step kind="derive">先看弯里。由 <R eq="whole/turn" />，弯里最快 {m`\vv = \sqrt{\vn\vg\vR}`}。路的长度不变，所以 {m`\vt`} 正比于 {m`\vn^{-1/2}`}。两边取对数再求微分：</Step>
        <Eq id="corner" />
        <p>抓地多 1%，弯里的时间少半个 1%。所以要紧的不是哪个弯最难开，是哪个弯跑得最久。</p>
        <Step kind="derive">再看直道。同一辆车上两次直道，第二次出弯快了 {m`\delta\vv`}。设出弯时方向已经回正，油门踩到底，这时能加多快只看车速，所以两次走的是同一条加速曲线，第二次只是从稍后面的一点开始，跳过了开头 {m`\delta\vv/\va`} 秒。跳过的那截路长 {m`\vvo\,\delta\vv/\va`}，要在末端补上，那时的车速是 {m`\vvp`}。省下的减去补上的：</Step>
        <Eq id="carry" />
        <Checks>
          <li>单位：{m`\mathrm{(m/s)/(m/s^2) = s}`}，括号里没有单位。</li>
          <li>刹车点也会挪一点。但在那一点，加速的车速和刹车的车速正好相等，挪一点点不改变时间。</li>
          <li>式子里没有直道的长度，只有 {m`\vvp`}。直道长一倍，{m`\vvp`} 只高一些，省下的时间远不到两倍。</li>
        </Checks>
        <p>拿一条小赛道来算。它是虚构的：三种弯各两个，都转 90°，直道从 150 m 到 800 m。车一直开在极限上，跑一圈 <V id="lap" />。</p>
        <Experiment id="where" code={WHERE} ask="抓地多 1%，哪里省得最多？弯和它后面的直道一起算。" options={["800 m 直道前面的中速弯", "第二个高速弯", "两个低速弯"]} right={1}
          task={<>先算一个数。最后一个中速弯后面是 800 m 的直道：出弯时车速 <V id="v0" />，那一刻能加 <V id="a" />，刹车前最快 <V id="peak" />。出弯多快 1 km/h，这条直道省几毫秒？</>}
          why={<><p>手算 <V id="hand" />，完整计算 <V id="full" />。</p><p>常听说“长直道前面的弯最要紧”。它后面的直道确实省得最多，有 <V id="after6" />，弯里又省 <V id="corner6" />，合起来 <V id="medium6" />。可是高速弯跑得久，合起来是 <V id="fast5" />，还更多。低速弯只有 <V id="slow1" />。</p><p>换一样东西再看：功率多 1%，一圈省 <V id="powerAll" />；阻力少 1%，省 <V id="dragAll" />；抓地多 1%，省 <V id="gripAll" />。<strong>这辆车在这条赛道上，瓶颈是抓地。</strong>直道更长，或者车更没力气，次序会变，所以每条赛道都要重新问。</p></>}>
          <Where />
        </Experiment>
      </Sec>

      <Sec title="那里是哪根轴先用满">
        <p>“抓地多 1%”说得太笼统。车有两根轴，调校通常只帮其中一根。</p>
        <Step kind="derive">两根轴拐的是同一个弯，谁先用满（<R eq="whole/limit" />），整辆车就到头了。平衡是两个极限的比减一（<R eq="whole/balance" />），<P id="again" />算过它怎么变，就是两个极限各变几成，相减：</Step>
        <Eq id="first" />
        <p>第一个式子有一个折角。{m`\vB`} 是负的，{m`\vn = \vnr`}，前轴再好也没有用；{m`\vB`} 是正的，正好反过来。所以平衡的正负不只是手感，它说出<strong>哪根轴的抓地值钱</strong>。</p>
        <p>实验室的“转向特性”表有九格，每一格都有自己的正负。把刚才省下的时间也分进这九格：刹车算进下一个弯的入弯，直道上加速算进出弯。</p>
        <table className="values">
          <caption>平衡，和这一格的抓地多 1% 省几毫秒</caption>
          <thead><tr><th scope="col">参考车</th><th scope="col">入弯</th><th scope="col">弯中</th><th scope="col">出弯</th></tr></thead>
          <tbody>
            <tr><th scope="row">低速弯</th><td><V id="B0" />，<V id="w0" /></td><td><V id="B1" />，<V id="w1" /></td><td><V id="B2" />，<V id="w2" /></td></tr>
            <tr><th scope="row">中速弯</th><td><V id="B3" />，<V id="w3" /></td><td><V id="B4" />，<V id="w4" /></td><td><V id="B5" />，<V id="w5" /></td></tr>
            <tr><th scope="row">高速弯</th><td><V id="B6" />，<V id="w6" /></td><td><V id="B7" />，<V id="w7" /></td><td><V id="B8" />，<V id="w8" /></td></tr>
          </tbody>
        </table>
        <p>出弯那一列只读正负，数字对读在哪一点太敏感。把正的格子加起来，前轴的 1% 值 <V id="frontMs" />；负的加起来，后轴的 1% 值 <V id="rearMs" />。这辆车要先找后轴。</p>
        <Step kind="approx">一个改动对一圈有多大用，就可以记成一本账。{m`\vwi`} 是表里的毫秒数，{m`\vga`} 是那一格里先用满的那根轴，极限高了百分之几：</Step>
        <Eq id="book" />
        <p>每一格只读一点，所以这本账只有正负和大小的量级可信。具体的毫秒，下面都由完整计算跑一圈得到。</p>
      </Sec>

      <Sec title="治同一个毛病，三种价钱">
        <p>高速弯弯中是 <V id="B7" />，后轴先用满。把它往零拉，有三种办法。用 <R eq="first" /> 就能看出各值多少：</p>
        <ul>
          <li><strong>帮后轴。</strong>{m`\vnr`} 高 1%，平衡好一点，极限也高 1%。</li>
          <li><strong>从前轴挪给后轴。</strong>防倾杆和弹簧不产生抓地，只改载荷转移怎么分（<R eq="arb/answer" />）。平衡好一点，一半来自后轴变好，一半来自前轴变差，极限只高半个 1%。</li>
          <li><strong>削弱前轴。</strong>平衡一样好看，{m`\vnr`} 没有动，极限一点不高。</li>
        </ul>
        <Figure id="price" note="三种办法从同一点出发，平衡都往零走，极限却差很多。走过零以后，先用满的换成前轴，再帮后轴也不涨了。"><Price /></Figure>
        <table className="values">
          <caption>高速弯弯中。“每点值”是平衡每治好一点，极限高百分之几</caption>
          <thead><tr><th scope="col">办法</th><th scope="col">平衡</th><th scope="col">极限</th><th scope="col">每点值</th><th scope="col">一圈</th></tr></thead>
          <tbody>
            <tr><th scope="row">后下压力<wbr />加两成</th><td><V id="helpB" /></td><td><V id="helpN" /></td><td><V id="helpPer" /></td><td><V id="helpT" /></td></tr>
            <tr><th scope="row">前杆最硬，<wbr />后杆最软</th><td><V id="shiftB" /></td><td><V id="shiftN" /></td><td><V id="shiftPer" /></td><td><V id="shiftT" /></td></tr>
            <tr><th scope="row">前下压力<wbr />减两成</th><td><V id="weakenB" /></td><td><V id="weakenN" /></td><td><V id="weakenPer" /></td><td><V id="weakenT" /></td></tr>
          </tbody>
        </table>
        <p>式子说一、一半、零，完整计算差得不多。“挪”不到一半，因为左右压得不匀亏掉的抓地按 {m`\vD^2`} 涨（<R eq="whole/axle" />）：前轴本来就分得多，再加一份，亏得比后轴省下的多。</p>
        <p>奇怪的是最后一列：防倾杆把高速弯治好了差不多一半，一圈却没有变快。看九格表就明白了。<strong>防倾杆不挑阶段</strong>，它把九格一起往正的方向推。出弯和高速弯要的是后轴，低速弯入弯要的却是前轴，它帮了一头，就伤了另一头。只硬一档还是赚的（看下一张表），拧到头才赔光：亏掉的抓地按 {m`\vD^2`} 涨，前轴每多分一份，都比上一份亏得多，后轴每少分一份，都比上一份省得少。</p>
        <p>那么能买到时间的，就是只推该推的格子的滑块。各自单独动一次：</p>
        <table className="values">
          <thead><tr><th scope="col">只动这一样</th><th scope="col">它推哪几格</th><th scope="col">一圈</th></tr></thead>
          <tbody>
            <tr><th scope="row">前防倾杆硬一档</th><td>九格都往正</td><td><V id="barT" /></td></tr>
            <tr><th scope="row">前轴制动力<wbr /> 70% → 68%</th><td>只有入弯，往负</td><td><V id="brakeT" /></td></tr>
            <tr><th scope="row">后下压力加一成</th><td>都往正，越快越多</td><td><V id="airT" /></td></tr>
            <tr><th scope="row">加速灵敏度<wbr /> 36 → 5</th><td>弯中：低速弯往负，<wbr />高速弯往正</td><td><V id="diffT" /></td></tr>
          </tbody>
        </table>
        <p>最后一行最划算，因为它的正负会变。<P id="diff" />讲过，锁住的后轴在急弯里让车更推，在缓弯里让车尾更活（<R fig="diff/where" />）。松开它，低速弯弯中从 <V id="B1" /> 回到 <V id="diffSlow" />，高速弯从 <V id="B7" /> 回到 <V id="diffFast" />：两格的毛病相反，它各自往零拉。前轴制动力和加速灵敏度一起动，<V id="recipeT" />。把它记作<strong>参考车的答案</strong>，后面还要用。</p>
      </Sec>

      <Sec title="每个滑块是一列">
        <p>现在把“它推哪几格”写成数。</p>
        <Step kind="approx">滑块动得不多时，每一格的变化正比于动了几步，几个滑块的变化直接相加：</Step>
        <Eq id="add" />
        <p>{m`\vcij`} 排成一张表：一行是一种抱怨，一列是一个滑块。选哪种“一步”要说清楚，因为一档防倾杆和 1% 下压力没法直接比。这里取滑块全程的十分之一左右，防倾杆没有更小的，取一档。换一种步子，一列只会整个变长变短，<strong>方向不变</strong>，所以先看方向。</p>
        <p>挑两种常见的抱怨当坐标：低速弯入弯推头，高速弯弯中甩尾。每个滑块就是平面上的一个箭头。</p>
        <Figure id="plane" note="往右是低速弯入弯更推，往上是高速弯弯中更推。换着看五家，找一找哪几家的方向一样。"><Plane /></Figure>
        <p>箭头只有三种方向，每一种都有来历：</p>
        <ul>
          <li><strong>斜着走：防倾杆、弹簧。</strong>载荷怎么分只看谁硬（<R eq="arb/answer" />），和车速、和刹没刹车都没有关系，所以两种弯变得差不多。</li>
          <li><strong>几乎竖着走：下压力、车高。</strong>下压力按车速的平方涨（<R eq="air/down" />），低速弯里只有一点。车高改的是它前后怎么分（<R eq="height/share" />），所以跟它走一个方向。</li>
          <li><strong>横着走：前轴制动力、减速灵敏度。</strong>弯中既不刹车也不拖着发动机，那一格一点不动。</li>
        </ul>
        <p>“毛病随不随车速变”“出在哪个阶段”，前面几页各说过一句。现在看得出它们不是口诀，是这张图的两个坐标：答完这两句，方向就定了，方向定了，该找哪一家也就定了。同一家的前和后，箭头正好相反，调哪一头都行，再用价钱来挑。</p>
        <p>没有画的几样：加速灵敏度要分弯的急缓，上一节说过；外倾角自己有一个最好的值（<R eq="camber/best" />），调到那里就别拿它换平衡；减振器在稳稳过弯时一格也不动。</p>
      </Sec>

      <Sec title="两个抱怨，一起治">
        <p>参考车低速弯入弯 <V id="B0" />，高速弯弯中 <V id="B7" />。先定一个小目标：<strong>高速弯拉到 −2%，低速弯入弯不许更推。</strong></p>
        <p>最先想到的是两根防倾杆，前后各一个滑块，正好两个未知数。可是它们的两列是 {m`(${q("frontX")},\,${q("frontY")})`} 和 {m`(${q("barX")},\,${q("barY")})`}，几乎在同一条直线上，行列式只有 <V id="detBars" />。高速弯动几点，低速弯就跟着动几点，两根杆怎么配都躲不开。<strong>要分开治两个毛病，得找两列方向不同的滑块。</strong></p>
        <Step kind="derive">后下压力和后防倾杆就不同，行列式是 <V id="detPair" />。设它们各动 {m`\vx`}、{m`\vy`} 步，两行就是两个方程，解出来是：</Step>
        <Eq id="pair" />
        <Experiment id="pair" code={PAIR} ask="高速弯甩尾，加后下压力。想让低速弯入弯不跟着变，后防倾杆该怎么动？" options={["调硬", "调软", "不用动"]} right={0}
          given={<table className="values">
            <thead><tr><th scope="col">动一步</th><th scope="col">低速弯入弯</th><th scope="col">高速弯弯中</th></tr></thead>
            <tbody>
              <tr><th scope="row">后下压力 +10%</th><td><V id="airX" /></td><td><V id="airY" /></td></tr>
              <tr><th scope="row">后防倾杆 +1 档</th><td><V id="barX3" /></td><td><V id="barY3" /></td></tr>
              <tr><th scope="row">想要</th><td>不变</td><td><V id="want" /></td></tr>
            </tbody>
          </table>}
          task={<>按表里的两列，后下压力要加百分之几？滑块可以拿来核对，填对以后会摆到算出来的位置，再放上完整计算的那一点。</>}
          why={<><p>低速弯那一行要不变，{m`\vy = ${q("ratio")}\,\vx`}。代进高速弯那一行，每一步下压力只剩 <V id="left" /> 点，所以 {m`\vx = ${q("x")}`}，{m`\vy = ${q("y")}`}。取整，后下压力加三成，后杆硬两档。</p><p>完整计算说：低速弯入弯 <V id="pairSlow" />，高速弯 <V id="pairFast" />。后杆调硬，单看是让车尾更活，和要治的毛病正相反；放在这里，它只负责把下压力多推了低速弯的那一点拉回来。</p><p>代价在直道上，最高车速低 <V id="pairTop" />。整圈算下来<V id="pairT" />。再把前面那份参考车的答案也加上，<V id="allT" />，几乎就是两份相加。</p></>}>
          <Pair />
        </Experiment>
        <p>这次加得准，不等于每次都准。随手挑三个滑块，动的幅度一档一档放大：</p>
        <Figure id="trust" note="点在斜线上，就是照列相加和完整计算一样。先看一成以内，再放大到四成。"><Trust /></Figure>
        <p>一成以内，多半的点差不到十分之一点；到四成，差几点的也有了。因为车里藏着好几个折角，直线越不过去：先用满的轴换了一根；差速器的离合片从打滑变成锁住（<R eq="diff/hold" />）；车身碰到缓冲块；底板低过了最好的高度（<R eq="air/best" />）。前轴制动力也弯得厉害：从 70% 退到 63%，照列加是 <V id="step3add" /> 点，真的是 <V id="step3" /> 点。</p>
        <p>所以用法是：<strong>一次动全程的一成，跑一圈，再从新的地方量下一步。</strong>方向靠推理，大小靠试。</p>
      </Sec>

      <Sec title="你的手脚也是一列">
        <p>前面每一格，都是同一个车手开出来的：方向按固定的快慢打，带着刹车入弯，方向回几成就给几成油。你不会正好这样开。那么把开法也写成一列，和滑块比一比。</p>
        <table className="values">
          <caption>平衡变几点。每一行只改一件事</caption>
          <thead><tr><th scope="col">开法</th><th scope="col">低速弯</th><th scope="col">中速弯</th><th scope="col">高速弯</th></tr></thead>
          <tbody>
            <tr><th scope="row">入弯，多带 0.1 g 刹车</th><td><V id="brake0" /></td><td><V id="brake1" /></td><td><V id="brake2" /></td></tr>
            <tr><th scope="row">同上，前轴制动力 60%</th><td><V id="rear0" /></td><td><V id="rear1" /></td><td><V id="rear2" /></td></tr>
            <tr><th scope="row">入弯，方向打到底的路短两成</th><td><V id="rush0" /></td><td><V id="rush1" /></td><td><V id="rush2" /></td></tr>
            <tr><th scope="row">对照：前防倾杆硬一档</th><td><V id="bar0" /></td><td><V id="bar1" /></td><td><V id="bar2" /></td></tr>
            <tr><th scope="row">弯中，早给 0.1 g 的油</th><td><V id="gas0" /></td><td><V id="gas1" /></td><td><V id="gas2" /></td></tr>
            <tr><th scope="row">对照：前防倾杆硬一档</th><td><V id="mid0" /></td><td><V id="mid1" /></td><td><V id="mid2" /></td></tr>
          </tbody>
        </table>
        <p>设定不动，每一种手脚上的习惯，都比一档防倾杆大得多。来历也都见过：方向打得急，前轴要多出一份力让车头转起来（<R eq="ballast/turn" />）；早给油，后轮往前用掉一份，侧面就少一份（<R eq="tyre/side" />）。</p>
        <p>刹车那两行正负相反。常听说“带着刹车，车头更肯转”，这辆车却更推。两句都对：<strong>多踩一点，同时做两件事。</strong>重量搬到前轴，帮车头；又从两根轴各拿走一份侧向的力，谁分到的制动力多，谁亏得多（<R eq="brake/turning" />）。前轴拿七成，亏的盖过了帮的，推头；只拿六成，后轴那四成压在正在变轻的轴上，亏得更多，甩尾。65% 上下，两件事差不多抵消。</p>
        <p>所以习惯和滑块不是两列各加各的：滑块一动，习惯那一列连正负都会变。动过前轴制动力，自己的刹车习惯要重新试。</p>
        <p>所以<strong>低速弯入弯推头，先把方向早一点、慢一点打；弯中甩尾，先问这时候后轮在推多少。</strong>滑块改的是每一圈，手脚改的是这一个弯，而且不收钱。同一个毛病换几种开法都在，才轮到滑块。</p>
        <p>还有一笔更大的账。车手离极限还差 1%，和抓地少 1% 一样，一圈丢 <V id="gripAll" />，差不多就是刚才那一整套下压力加防倾杆。平衡离零近一点的车，多半敢开得更满。实验室的车手永远开到极限，所以这份好处它算不出来：<strong>防倾杆要是值得调，买的多半是这个，不是表上的毫秒。</strong></p>
      </Sec>

      <Sec title="换车，换赛道">
        <p>轮到你了。车是<P id="again" />末尾那辆轿跑：<V id="mass" />，头更重，重心更高，车身更窄。这次把空气也算上，它没有能调的尾翼，下压力只有参考车的四成。赛道也换了，只有四个弯，两个高速弯连在一起。车手说：<strong>到处都甩尾。</strong></p>
        <Experiment id="stranger" code={STRANGER} given={<Given />} ask="参考车的答案是前轴制动力 68%、加速灵敏度 5。照搬到这辆车上，一圈会怎样？" options={["一样快上不少", "快一点点", "反而慢了"]} right={2}
          task={<>四个滑块，让这辆车一圈至少快 0.1 秒。先看九格的正负，想好每个滑块往哪边动。第一次跑之前，照小表里的列加一加：<strong>你这一套会把高速弯入弯变成百分之几？</strong>填进去再跑，跑几次都行。</>}
          why={<><p>参考车带着它的答案跑这条赛道，<V id="recipeHome" />。轿跑照搬，<V id="recipeAway" />。</p><p>看入弯那一列。参考车是 <V id="B0" />、<V id="B3" />、<V id="B6" />，两格要前轴；轿跑是 <V id="coupeB0" />、<V id="coupeB3" />、<V id="coupeB6" />，两格要后轴。制动往后挪，在一辆车上是帮忙，在另一辆车上是添乱。加速灵敏度也不一样：轿跑的低速弯弯中也是后轴先用满，松开它只对高速弯有用，松过了头，低速弯出弯又亏回去。</p><p>再算总账，这里前轴的 1% 值 <V id="coupeFront" />，后轴的值 <V id="coupeRear" />。几乎每一格都要后轴，“不挑阶段”就不再是防倾杆的缺点，把前杆调硬，多数地方都在帮忙。前轴制动力 74%、前杆 D4、加速灵敏度 20，<V id="goodT" />，其中一半多来自制动（单独动它<V id="goodBrake" />）。</p><p>要是你先把防倾杆拧到头，会看到高速弯的平衡最好看，圈速却不是最快：低速弯已经过了零。</p><p><strong>这个答案也不一定带得走。</strong>别的假设怎么挪，它都没有变慢，只怕这一个：轮胎倒 3° 最好、多抓 3%。换成 1.5° 和 10%，轿跑低速弯入弯从 <V id="coupeB0" /> 变成 <V id="leanB0" />，刚才那一套就<V id="leanGood" />。可是把三句话重新问一遍：入弯三格现在都要前轴，那就反过来，把前轴制动力减到 66%，<V id="leanBack" />。</p></>}>
          <Stranger />
        </Experiment>
      </Sec>

      <Sec title="坐进 GT7 里怎么用">
        <ol>
          <li><strong>先跑几圈，把毛病写成三个词</strong>：哪种弯，哪个阶段，哪一头。写不出来，就还没到动滑块的时候。</li>
          <li><strong>按时间排队。</strong>跑得最久的弯、后面跟着长直道的弯先治（<R eq="corner" />、<R eq="carry" />）。</li>
          <li><strong>换一种开法再试一次。</strong>毛病没了，改开法。</li>
          <li><strong>只帮先用满的那根轴</strong>（<R eq="first" />），按下表找到那一家。</li>
          <li><strong>一次只动一个，动全程的一成</strong>（<R fig="trust" />）。跑一圈，看治好没有，也看另外几格和最高车速付了多少。加速灵敏度例外：从 36 减到 30 只<V id="diffStep" />，减到 5 <V id="diffT" />。离合片在高速弯里原来锁死了（<R eq="diff/hold" />），先减的那一截它照样锁着，要减到它打滑才看得出来，所以这一个要一次减一大截。</li>
        </ol>
        <table className="values">
          <thead><tr><th scope="col">毛病</th><th scope="col">先动</th><th scope="col">代价</th><th scope="col">讲它的</th></tr></thead>
          <tbody>
            <tr><th scope="row">只在<wbr />带着刹车时</th><td>前轴制动力，<wbr />减速灵敏度</td><td>错在后面<wbr />会掉头</td><td><P id="brake" /><br /><P id="diff" /></td></tr>
            <tr><th scope="row">越快越明显</th><td>下压力，<wbr />再看车高</td><td>直道慢</td><td><P id="air" /><br /><P id="height" /></td></tr>
            <tr><th scope="row">每种弯都有</th><td>防倾杆，弹簧</td><td>另一头变差</td><td><P id="arb" /><br /><P id="spring" /></td></tr>
            <tr><th scope="row">一给油就有</th><td>晚一点给，<wbr />再动加速灵敏度</td><td>内侧轮空转</td><td><P id="diff" /></td></tr>
            <tr><th scope="row">没到极限<wbr />就不稳</th><td>后轮束角</td><td>直道拖拽</td><td><P id="toe" /></td></tr>
            <tr><th scope="row">只在颠簸<wbr />和路肩上</th><td>减振器</td><td>慢晃和快敲，<wbr />难两全</td><td><P id="damper" /></td></tr>
            <tr><th scope="row">弯里没事，<wbr />直道慢</th><td>先看转速表，<wbr />再看下压力</td><td>弯里慢</td><td><P id="gearbox" /><br /><P id="air" /></td></tr>
          </tbody>
        </table>
      </Sec>

      <Sec title="带走一条规则">
        <p><strong>先找时间最多的那一格，看它的正负，再挑一个滑块：推得动这一格，又不去推符号相反的格子。</strong></p>
        <p>答案会随车、随赛道、随人变，参考车的那一套搬到轿跑上就错了。这三句问话不变。</p>
        <Aside title="哪些数是假设的，错了会怎样">
          <ul>
            <li>赛道、轿跑、三种弯都是虚构的。参考车的重心高、前后重量、下压力、轮胎和差速器的数，都是假设或推断的。把它们一个个挪到合理范围的两头重算，两样东西每次都站得住：三种价钱的次序；参考车把加速灵敏度减到 5 会快，最差的一种（预紧大一倍）也<V id="tightDiff" />。</li>
            <li>哪个弯最值钱、箭头的方向，只有一种假设能推翻：轮胎倒 1.5° 就最好，而且多抓 10%。那时防倾杆在高速弯弯中几乎不管用，它的箭头躺平了，“两个抱怨”那道题也就解不出来。</li>
            <li>站不住的是“现在的平衡是多少”。它能挪好几点，于是前轴制动力 68% 有时变成帮倒忙，前防倾杆硬一档有时反而慢，两个抱怨的解也从几乎不用加到加五成都有。<strong>方向多半可以带走，起点要在自己的车上试。</strong></li>
            <li>一圈的算法假设车手从不失误，换挡不花时间，左右弯一样，路面是平的。</li>
          </ul>
        </Aside>
        <p>这里没有一个数在 GT7 里核对过。要核对，挑一条有高速弯也有低速弯的赛道，后下压力加一成，看是不是高速弯变得多、低速弯变得少。如果相反，这张图在游戏里就不成立。</p>
        <p>还欠着的：轮胎磨损、升温和燃油变轻，会让平衡在一场比赛里慢慢挪。平衡好一点，车手到底敢多开几分，也没有算，那要在人身上量。</p>
        <p>这本书从一句话开始：开快了，哪一头先滑？现在可以把它问完整：<strong>哪一头先滑，滑在哪里，那里值多少时间，你愿意拿什么去换。</strong></p>
      </Sec>
    </>
  );
}
