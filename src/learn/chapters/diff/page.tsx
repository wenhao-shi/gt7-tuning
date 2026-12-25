import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Aside, Checks, Sec, Step } from "../../kit/Prose.tsx";
import { CAUSE } from "../../model/gap.ts";
import { Apart, Gears, Hold, Inside, Paths, Where, Yaw } from "./figures.tsx";

const { m, d, q, V, Eq, R, P, Figure, Experiment } = kit("diff");

/** 每个实验背后正在跑的代码 */
const WELD = codeOf("learn/chapters/diff/axle.ts", "gap", "welded"), CLUTCH = codeOf("learn/chapters/diff/model.ts", "holdOf");

export default function Diff() {
  return (
    <>
      <p className="lead"><P id="tyre" />让两个后轮各推一半，结果亏得最多的是压得轻的内侧轮。那让外侧多推一点呢？<strong>推力在左右之间怎么分，到底由什么决定？</strong></p>
      <p>最省事的办法是不去分：把两个后轮焊在一根轴上，发动机转这根轴。卡丁车就是这样。汽车却在两个后轮中间放了一组齿轮，让它们可以转得不一样快；赛车又在齿轮旁边塞进一叠离合片，再把它们拦住一部分。为什么非放开不可，又为什么不全放开？</p>

      <Sec title="先说清楚省掉了什么">
        <ul>
          <li>只有后轮推车，车已经稳稳地在弯里。四个轮子各压多重，照<P id="arb" />的算法；一共要推多少，照 <R eq="tyre/push" />。</li>
          <li>两个后轮的侧偏角一样大，车轮半径也一样大。</li>
          <li>齿轮和轴承不损失力。</li>
        </ul>
      </Sec>

      <Sec title="同一个弯，两条路不一样长">
        <p>先焊死，看会出什么事。车中间走的圆半径是 {m`\vR`}，内侧后轮走的是 {m`\vR-\vT/2`}，外侧是 {m`\vR+\vT/2`}。两个轮子一起转，每一刻送出的胎面一样多，要走的路却不一样长。对不上的那一截，只能靠刷毛歪过去。</p>
        <Figure id="paths" note={<>{m`\vR`} 从弯心量到两轮中间，{m`\vT`} 是两轮相隔多远。焊在一起时，两个轮子转得一样快，刷毛歪的方向相反，地面给的力也相反。</>}><Paths /></Figure>
        <Step kind="derive">按<P id="tyre" />的定义，每送出 1 m 胎面，轮子只前进 {m`1-\vsx`} 米。两个轮子每秒都送出 {m`\vom\vrw`} 米，各自前进 {m`\vv(1\mp\vT/2\vR)`} 米：</Step>
        {d`\vsxi = 1-\frac{\vv}{\vom\vrw}\left(1-\frac{\vT}{2\vR}\right),\qquad \vsxo = 1-\frac{\vv}{\vom\vrw}\left(1+\frac{\vT}{2\vR}\right)`}
        <Step kind="approx">两式相减。{m`\vv/(\vom\vrw)`} 和 {m`1`} 只差车轮打滑的几个百分点，当作 {m`1`}：</Step>
        <Eq id="turn" />
        <p>慢弯 20 m 差 <V id="slip20" />，中速弯 55 m 差 <V id="slip55" />，快弯 130 m 只差 <V id="slip130" />。看着都小，可是轮子只要比路面快一成就整块打滑了。<strong>弯越急，焊死的轴越要自己跟自己较劲。</strong></p>
      </Sec>

      <Sec title="放开：一个小齿轮的平衡">
        <p>要让两个轮子转得不一样快，又都推得到，可以在两根半轴的齿轮中间夹一个小齿轮，发动机不推半轴，去推这个小齿轮的轴。</p>
        <Figure id="gears" note="正对着小齿轮的轴看。壳体带着它往上走，两边的齿是两根半轴的。"><Gears /></Figure>
        <Step kind="derive">小齿轮很轻，受的力矩必须抵消，不然它立刻越转越快。两边的齿离它的轴一样远，所以两边顶回来的力一样大，两根半轴得到的扭矩也就一样大。转速是另一回事：小齿轮自己转起来，一边慢多少，另一边就快多少：</Step>
        <Eq id="equal" />
        <Checks>
          <li>功率：{m`\vMi\vomi+\vMo\vomo = \vMd\vom`}，送进来多少，出去多少。</li>
          <li>直着走时三个转速相等，小齿轮不转。</li>
        </Checks>
        <p>这叫<strong>开放式差速器</strong>，<P id="tyre" />“各推一半”就是它。路长不一样的问题没有了，代价也写在式子里：<strong>两边永远一样多，所以总数由弱的一边说了算。</strong>内侧后轮压得轻，它只抓得住多少，外侧也只能推多少。它一旦离地，外侧压得再重也推不动车。</p>
      </Sec>

      <Sec title="焊死：谁推得更多">
        <p>平分有代价，焊死呢？打滑差多少已经知道，还要知道打滑换来多少力。</p>
        <Step kind="define"><P id="tyre" />假设刷毛往前后歪和往旁边歪一样硬，那么要错开 tan 8°，也就是一成四，才整块打滑。实验室用的却是一成，参考的是赛车轮胎的公开数据。这里跟实验室走：刷毛往前后更硬，刚度 {m`\vkx`} 是 {m`\vk`} 的 {m`${q("stiffer")}`} 倍。真的轮胎大致也是这样，因为胎体往旁边弯比往前后弯容易。摩擦圆不变，变的只是推到同样的力要滑多少。</Step>
        <Step kind="approx">两个方向的力各和自己的错开成正比，{m`\vsy`} 就是 {m`\tan\valr`}，两边一样。所以每个轮子的 {m`\vFx/\vFy`} 等于 {m`\vkx\vsx/(\vk\tan\valr)`}。用 <R eq="turn" /> 相减：</Step>
        <Eq id="gap" />
        <Step kind="derive">右边全是已知的数。再加上 {m`\vFxi+\vFxo=\vP`}，两个方程，两个未知数，解出来相减：</Step>
        <Eq id="apart" />
        <Checks>
          <li>弯无限缓，第一项消失，{m`\vFxi/\vFyi = \vFxo/\vFyo`}：各按自己的抓地出力，压得重的外侧推得多。</li>
          <li>一点油门都不给，第二项消失，内侧往前推，外侧往后拖，一样大，正是<R fig="paths" />。</li>
          <li>单位：两项都是力乘上没有单位的数。</li>
        </Checks>
        <p>两项在打架。第一项让内侧多推，弯越急越大；第二项让外侧多推，油门越深越大。谁赢？</p>
        <Experiment id="apart" code={WELD} ask="焊死的后轴，匀速过中速弯。外侧后轮压得重得多，哪一侧推得更多？" options={["内侧", "外侧", "一样多"]} right={0}
          task={<>把车停在半径 55 m、横向 1.2 g。用图下的读数，算出内侧比外侧多推多少牛。</>}
          why={<><p>路不一样长给内侧添了 <V id="path" />，压得不一样重只还给外侧 <V id="weight" />，差 <V id="need" />。外侧抓地多得多，也推不过内侧。</p><p>往右拖，合起来的线一路往下：越快，要推的越多，侧偏角也越大，第一项变小，第二项变大。再把半径加到 130 m 以上，线在极限前穿过零，<strong>外侧反过来推得更多</strong>。半径减到 20 m，匀速时永远翻不过来。</p></>}>
          <Apart />
        </Experiment>
        <Aside title="一成还是一成四，会差多少">
          <p>假如前后左右一样硬，{m`\vkx=\vk`}，第一项小三成左右。翻过来的界线会移到更急的弯，每个方向的说法都不变。一成是假设，没有这条轮胎的实测。</p>
        </Aside>
      </Sec>

      <Sec title="车头怎么感觉到它">
        <Step kind="derive">左右推得不一样，就有一个力矩 {m`\vPd\vT/2`}，内侧推得多时把车头往弯外拧。车没有越转越快，两根轴的侧向力就得把它顶住。它们相隔 {m`\vL`}，一根多出多少，另一根就少出多少：</Step>
        <Eq id="yaw" />
        <Figure id="yaw" note={<>车向左拐，白色是两个后轮的推力，灰色是两根轴的侧向力。推力差每多 1 N，前轴就多担 T/2L，也就是 <V id="lever" /> N。</>}><Yaw /></Figure>
        <p>所以差速器先改的是<strong>前轴</strong>的负担：内侧推得多，车头更推；外侧推得多，车头更灵，后轴更累。</p>
        <p>松开油门，发动机往回拖，{m`\vP`} 是负的。弯里外侧轮的侧向力比内侧大，<R eq="apart" /> 的第二项就变成正的，和第一项同一个方向：<strong>内侧被拖得少，外侧被拖得多，车头往弯外拧。</strong>松油门时锁得越紧，车尾越稳。</p>
        <p>现在可以回答开头那个问题了：让外侧多推，后轴划算吗？不加速时，按抓地去分，两个后轮的侧向力能省回 <V id="saved" />，可是推力差把车头往弯里拧，后轴要多出 <V id="owed" />。<strong>不划算。</strong>要一边拐弯一边加速半个 g，内侧轮已经推到了自己的圆边，侧向力塌得很快，这时能省 <V id="savedHard" />，只多出 <V id="owedHard" />，才换得回来。</p>
      </Sec>

      <Sec title="一半一半：离合片和坡道">
        <p>急弯里要放开，大脚油门时要锁住。拆开看它怎么自己分清楚。</p>
        <Inside note={{ gears: "坐在壳体上看，向车头方向。红色是差速用的齿轮，外面半圈深色的是壳体，朝着我们的一半切掉了。", plates: "红色的片跟着壳体，灰色的片跟着半轴。间隙画大了。", ramp: "红色是压盘。白色箭头是十字轴挤坡道的力，和坡道把压盘往外推的力。", coast: "同一对压盘，换了一面坡道受力。坡更平，往外推得更狠。" }}>{{
          gears: <p><strong>先只有齿轮。</strong>四个小齿轮套在一个十字轴上，两边各咬着一根半轴。看法兰上的白线：一边相对壳体往前转，另一边就往后转同样多。这就是 <R eq="equal" />。</p>,
          plates: <><p><strong>套上离合片。</strong>一片的外缘卡在壳体上，下一片的内缘卡在半轴上，交替排开。半轴相对壳体一转，每一对面都在擦。慢的一侧被壳体往前带，快的一侧被往后拖，扭矩就从快的轮子搬到慢的轮子。</p>
            <p>为什么要这么多片？壳体就这么粗，片大不了。但是压紧它们的是同一个力 {m`\vFc`}，从第一片一直传到最后一片，每个面都用上一次。一侧有 {m`\vfc`} 个面，就扛得住 {m`\vmc\vfc\vFc\vrm`} 的扭矩。面的大小不在式子里，它只管磨损和散热。</p></>,
          ramp: <><p><strong>谁来压紧？油门自己。</strong>发动机转的是壳体，壳体带着两个压盘，压盘朝里开着 V 形口，十字轴的四个头卡在口里。送进来的扭矩 {m`\vMd`} 全要从这些斜面上过，斜面就把压盘往两边撑开。</p>
            <p>十字轴受的力是 {m`\vMd/\vrp`}，两个压盘各担一半。斜面和转动的方向夹角 {m`\vep`}，力垂直于斜面，所以往外撑的一份是 {m`\vFc = \vMd/(2\vrp\tan\vep)`}。</p></>,
          coast: <p><strong>松开油门，</strong>轮子反过来带发动机，十字轴压向口的另一面。这一面可以削成别的角度，所以 GT7 里才有加速和减速两个灵敏度，可以分开调。</p>,
        }}</Inside>
        <Step kind="derive">两侧离合片一边往前带，一边往后拖，左右一共差出两份：{m`2\vmc\vfc\vrm\vFc`}。把 {m`\vFc`} 代进去，它和送进来的扭矩成正比，比例是</Step>
        <Eq id="ramp" />
        <Step kind="derive">再加一组弹簧，不给油也压着，这一份叫预紧 {m`\vMz`}。扭矩除以车轮半径 {m`\vrw`}，就是轮子处的力：</Step>
        <Eq id="hold" />
        <p>离合片只会拦，不会推。焊死需要的 {m`\vPd`} 比它扛得住的小，两个轮子就锁在一起；大了，它就打滑，差多少停在扛得住的最大值。{m`\vbe`} 为零就是开放式，无限大就是焊死。</p>
        <Checks>
          <li>坡越平，{m`\tan\vep`} 越小，锁得越紧。保时捷 911 GT3 Cup 给油一面 52°，松油门一面 30°，松油门时锁得更紧，和这辆车方向一样。</li>
          <li>面数加倍，作用加倍。法拉利 296 GT3 的手册说，换成 8 个摩擦面，作用是 4 个的两倍。</li>
          <li>照图里的尺寸，给油一面取 45°，{m`\vbe`} 要到 <V id="beta" />，摩擦系数得是 <V id="rub" /> 左右，泡在油里的钢片正是这个大小。松油门一面则要削到 <V id="coastSlope" />。尺寸是假设的，只用来看说得通不通。</li>
        </Checks>
        <Experiment id="hold" code={CLUTCH} ask="还是中速弯，匀速，从慢开到快。原始设定的离合片什么时候锁住？" options={["慢的时候锁着，快了才打滑", "慢的时候打滑，快到极限才锁住", "一直锁着"]} right={1}
          task={<>横向 1.2 g 时要扛多少，你在<R fig="apart" />里已经算过。初始扭矩不动，加速灵敏度调到几级，这时正好锁住？先算，填对以后它会摆到图上。</>}
          why={<><p>白线往下，红线往上。慢的时候几乎不用推车，坡道没有力气，离合片只好打滑；越接近极限，要推的越多，坡道压得越紧，要扛的反而变小。调到 <V id="steps" />，交点就从极限跟前移到 1.2 g。</p><p>这正是坡道的好处：<strong>掉头和进车位时松，大脚出弯时紧，不用人去管。</strong>初始扭矩做不到这一点，它把红线整条抬高，慢的时候也一样紧。</p></>}>
          <Hold />
        </Experiment>
        <Aside title="这些数从哪里来">
          <p>GT7 只给级数。这里假设初始扭矩是预紧，每级 10 N·m；加速和减速灵敏度是两面坡道的 {m`\vbe`}，每级 <V id="perStep" />，照保时捷 911 GT3 R 手册上给油 45%、松油门 65% 推断。预紧没有实测依据。发动机往回拖的力也是假设的。</p>
          <p>如果真实的 {m`\vbe`} 更小，锁住的地方就更靠近极限，同一级滑块的作用更弱。方向由 <R eq="apart" /> 决定，不变。</p>
        </Aside>
      </Sec>

      <Sec title="放回整车">
        <p>现在把它装进<P id="tyre" />的小模型。每问一根轴撑不撑得住，都先算焊死要多少、离合片扛得住多少，取小的，再用 <R eq="yaw" /> 改两根轴的负担，用 <R eq="tyre/side" /> 改两个后轮剩下的抓地。</p>
        <Step kind="approx">问前轴时还有一条约定：后轮的侧偏角最多算到整块打滑的七成。前轴撑不撑得住，不该指望后轮快要滑走来帮忙。实验室也这么约定。不守它，快弯里的车会显得更偏转向过度。</Step>
        <Figure id="where" note="只有推车和差速器两件事打开。线是小模型，点是实验室的引擎。"><Where /></Figure>
        <p>离合片在急弯里让车更推，在快弯里让车尾更活。20 m 的弯，平衡变 <V id="by20" /> 点；130 m 的弯，变 <V id="by130" /> 点；这里的界线在 <V id="over" />。中速弯的平衡现在是 <V id="small55" />。</p>
        <p>界线会移。车上别的几件事打开以后，后轮推得更多，界线落在 40 m 到 90 m 之间，看先后。<strong>但不管怎么排，20 m 的弯总是更推，130 m 的弯总是更甩。</strong></p>
        <p>别的事也都算上，在实验室的每一格单独关掉“{CAUSE.diff}”，变成开放式。负的是转向过度：</p>
        <table className="values"><thead><tr><th scope="col">差速器</th><th scope="col">20 m</th><th scope="col">55 m</th><th scope="col">130 m</th></tr></thead><tbody>
          <tr><th scope="row">入弯，开放式</th><td><V id="entryOpen20" /></td><td><V id="entryOpen55" /></td><td><V id="entryOpen130" /></td></tr>
          <tr><th scope="row">入弯，原始</th><td><V id="entryNow20" /></td><td><V id="entryNow55" /></td><td><V id="entryNow130" /></td></tr>
          <tr><th scope="row">弯中，开放式</th><td><V id="midOpen20" /></td><td><V id="midOpen55" /></td><td><V id="midOpen130" /></td></tr>
          <tr><th scope="row">弯中，原始</th><td><V id="midNow20" /></td><td><V id="midNow55" /></td><td><V id="midNow130" /></td></tr>
          <tr><th scope="row">出弯，开放式</th><td><V id="exitOpen20" /></td><td><V id="exitOpen55" /></td><td><V id="exitOpen130" /></td></tr>
          <tr><th scope="row">出弯，原始</th><td><V id="exitNow20" /></td><td><V id="exitNow55" /></td><td><V id="exitNow130" /></td></tr>
        </tbody></table>
        <p>入弯松着油门，三格都往转向不足走，因为两项同向。弯中看弯的缓急。出弯给着油，三格都更偏转向过度，连慢弯也是：推力大，第二项赢了。</p>
        <p>出弯那三格容易误会。平衡只是两根轴的比，更负不等于后轴变差。分开看中速弯，两根轴各在横向几个 g 用满：</p>
        <table className="values"><thead><tr><th scope="col">差速器</th><th scope="col">前轴</th><th scope="col">后轴</th></tr></thead><tbody>
          <tr><th scope="row">匀速，开放式</th><td><V id="f0" /></td><td><V id="r0" /></td></tr>
          <tr><th scope="row">匀速，原始</th><td><V id="f0s" /></td><td><V id="r0s" /></td></tr>
          <tr><th scope="row">加速 0.5 g，开放式</th><td><V id="f5" /></td><td><V id="r5" /></td></tr>
          <tr><th scope="row">加速 0.5 g，原始</th><td><V id="f5s" /></td><td><V id="r5s" /></td></tr>
        </tbody></table>
        <p>给着油，两根轴都变好，只是前轴好得更多。<strong>离合片没有把车尾弄得更滑，它让车头肯转了。</strong>先到头的仍是后轴，所以车还是会甩，只是甩之前能更快。</p>
      </Sec>

      <Sec title="坐进 GT7 里怎么用">
        <ul>
          <li><strong>松油门、刚打方向时车尾要甩：减速灵敏度加大。</strong>离合片把两个后轮拴在一起，阻碍车头转进去。代价是入弯更推。慢弯入弯那一格，减到最小是 <V id="brakeLow" />，原始 <V id="brakeNow" />，加到最大 <V id="brakeHigh" />。再往上几乎没用，因为已经锁住了。</li>
          <li><strong>给油时内侧后轮空转、使不上劲：加速灵敏度加大。</strong>推力搬到压得重的外侧。代价是慢弯弯中更推。中速弯和快弯出弯，过了三十级左右就不再变，也是因为已经锁住了。</li>
          <li><strong>慢弯给一点油就推头：加速灵敏度减小。</strong>慢弯弯中能从 <V id="midNow20" /> 回到 <V id="accelMidLow" />。代价是大脚出弯时内侧轮更容易空转。</li>
          <li><strong>出弯甩尾：加速灵敏度减小，车会听话，但不会更快。</strong><P id="tyre" />说先动它，因为它不碰入弯。中速弯出弯能从 <V id="exitNow55" /> 回到 <V id="accelLow" />。可是和上一张表反过来看，它靠的是把车头变钝，后轮几乎没有多抓住一点。要后轮真的多出余量，得收油门，或者把后轮压重。</li>
          <li><strong>初始扭矩只留给慢弯。</strong>油门和发动机都不使劲时，只有它在拦。加大，车尾更稳，慢弯更推：入弯从 <V id="initLow" /> 到 <V id="initHigh" />。弯一快，锁住要扛的变小，坡道自己又压得更紧，它的作用就小得多。</li>
          <li><strong>没见过的车，看两样东西。</strong>轮距和弯半径的比，决定锁住以后两个后轮互相较多大的劲：车宽、弯急，先往松调。发动机推力和内侧后轮抓地的比，决定要不要锁：马力大、内侧轮压得轻，再往紧调。</li>
        </ul>
        <p>GT7 没有公布一级是多少扭矩，三个名字对应预紧和两面坡道，也是照字面推断的，没有在游戏里量过。想验证，找一个掉头弯：减速灵敏度从最小调到最大，松着油门进去，车头应当越来越不肯转。如果相反，就是对应错了。</p>
      </Sec>

      <Sec title="带走一条规则">
        <p><strong>先问毛病出在松油门还是给油，再问弯急还是缓。</strong>两面坡道各管一半：松油门时只有减速那一面在压，给油时只有加速那一面。弯越急，两个后轮的路差得越多，锁住以后拦得越凶。防倾杆在这几格里往同一边推，差速器却可以只动其中一格，所以挑滑块以前，先这样把毛病分开。</p>
        <p><strong>还欠着的</strong>有这几样：</p>
        <ul>
          <li>锁住和打滑之间怎么切换，没有算。真车在切换的一瞬间，两个后轮的力会突然重分，车尾会跳一下。</li>
          <li>用满以后的事也没有算。开放式的内侧轮先自己空转，外侧还抓着；锁死的两个轮子一起滑，甩得更突然。平衡表上看不出这个差别。</li>
          <li>外侧轮胎压得扁，滚一圈走得短一点，会让第一项再大一些。</li>
        </ul>
      </Sec>
    </>
  );
}
