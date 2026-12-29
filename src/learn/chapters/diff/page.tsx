import { codeOf } from "../../kit/code.ts" with { type: "macro" };
import { kit } from "../../kit/kit.tsx";
import { Checks, Step } from "../../kit/Prose.tsx";
import { CAUSE } from "../../model/gap.ts";
import { Apart, ApartKnobs, ApartReads, Clamp, Ends, Gears, Hold, HoldKnobs, HoldReads, Inside, Law, Levels, Paths, Phases, Welded, Where, Yaw } from "./figures.tsx";

const { m, d, q, quote, V, Eq, R, P, Again, Beside, Block, Explore } = kit("diff");

/** 每个实验背后正在跑的代码 */
const WELD = codeOf("learn/chapters/diff/axle.ts", "welded"), CLUTCH = codeOf("learn/chapters/diff/model.ts", "holdOf");

export default function Diff() {
  return (
    <>
      <p className="lead"><P id="tyre" />让两个后轮各推一半，结果亏得最多的是压得轻的内侧轮。那让外侧多推一点呢？<strong>推力在左右之间怎么分，到底由什么决定？</strong></p>
      <p>最省事的办法是不去分：把两个后轮焊在一根轴上，发动机转这根轴。卡丁车就是这样。汽车却在两个后轮中间放了一组齿轮，让它们可以转得不一样快；赛车又在齿轮旁边塞进一叠离合片，再把它们拦住一部分。为什么非放开不可，又为什么不全放开？</p>

      <Beside id="paths" picture={<Paths />} notes={[
        <>按比例画的掉头弯，半径 5 m。{m`\vR`} 从弯心量到两轮正中，{m`\vT`} 是两轮中线相隔多远，单位都是 m。路上的短线是轮子每转满一圈的地方。</>,
        <>两个轮子各送出 1 m 胎面，还是半径 5 m 的弯。{m`\vom`} 是每秒转多少弧度，往前滚是正；{m`\vrw`} 从轮心量到地面。{m`\vsxi`}、{m`\vsxo`} 从路的尽头量到胎面的尽头，往前是正。</>,
        <>力是地面给轮胎的，往前是正，单位 N。点是毛根，跟着轮子走；另一头踩着地。毛画歪得比真的多。</>,
      ]}>
        <Block id="paths" big title="同一个弯，两条路不一样长">
          <p>先焊死，看会出什么事。车中间走的圆半径是 {m`\vR`}，内侧后轮走的是 {m`\vR-\vT/2`}，外侧是 {m`\vR+\vT/2`}。自由滚的话，转一个直角弯，内侧转 <V id="rollsIn" />，外侧要转 <V id="rollsOut" />。</p>
          <p>这一页先说好省掉了什么：</p>
          <ul>
            <li>只有后轮推车，车已经稳稳地在弯里。四个轮子各压多重，照<P id="arb" />的算法；一共要推多少，车头和车轮斜多少，照<P id="tyre" />的算法。</li>
            <li>写式子时，把两个后轮的侧偏角当作一样大。真的内侧斜得略多一点，图和数里各算各的。车轮半径也当作一样大。</li>
            <li>齿轮和轴承不损失力。</li>
          </ul>
        </Block>
        <Block id="tread" title="焊在一起，送出的胎面一样多">
          <Step kind="derive">两个轮子每秒都送出 {m`\vom\vrw`} 米胎面，却各要走 {m`\vv(1\mp\vT/2\vR)`} 米。每送出 1 m，对不上的那一截就是毛根错开的 {m`\vsxi`} 和 {m`\vsxo`}：</Step>
          {d`\vsxi = 1-\frac{\vv}{\vom\vrw}\left(1-\frac{\vT}{2\vR}\right),\qquad \vsxo = 1-\frac{\vv}{\vom\vrw}\left(1+\frac{\vT}{2\vR}\right)`}
          <Step kind="approx">两式相减。{m`\vv/(\vom\vrw)`} 和 {m`1`} 只差车轮打滑的几个百分点，当作 {m`1`}：</Step>
          <Eq id="turn" />
          <p>在这个掉头弯里，内侧送出 1 m 只走 <V id="goIn" />，外侧要走 <V id="goOut" />。</p>
        </Block>
        <Block id="couple" title="一个被往前推，一个被往后拖">
          <p>内侧送得太多，毛根落在后面，地面把它往前推。外侧送得不够，毛根跑在前面，地面把它往后拖。没有给油时，这两个力一样大，隔着 {m`\vT`}，合起来<strong>把车头往弯外拧</strong>。</p>
          <p>真的弯里差得小一些：慢弯 20 m 差 <V id="slip20" />，中速弯 55 m 差 <V id="slip55" />，快弯 130 m 只差 <V id="slip130" />。可是轮子只要比路面快一成就整块打滑了。<strong>弯越急，焊死的轴越要自己跟自己较劲。</strong></p>
        </Block>
      </Beside>

      <Beside id="gears" picture={<Gears />} notes={[
        <>{m`\vMd`}、{m`\vMi`}、{m`\vMo`} 都绕着半轴的轴线量，往前转是正，单位 {m`\mathrm{N\cdot m}`}。{m`\vMd`} 是送进壳体的一整份，{m`\vMi`} 和 {m`\vMo`} 各是一根半轴的。</>,
        <>{m`\vom`}、{m`\vomi`}、{m`\vomo`} 是壳体和两根半轴每秒转多少弧度，往前是正。箭头是这段时间里齿轮边上走过的路，弧面摊平了画。还是半径 5 m 的掉头弯。</>,
      ]}>
        <Block id="spider" big title="放开：中间夹一个小齿轮">
          <p>要让两个轮子转得不一样快，又都推得到，可以在两根半轴的齿轮中间夹一个小齿轮。发动机转的是装着它们的<strong>壳体</strong>，壳体不推半轴，去推这个小齿轮的轴。</p>
          <Step kind="derive">小齿轮很轻，受的力矩必须抵消，不然它立刻越转越快。两边的齿离它的轴一样远，所以两边顶回来的力一样大，两根半轴得到的扭矩也就一样大。</Step>
        </Block>
        <Block id="speeds" title="扭矩平分，转速随便差">
          <Step kind="derive">转速是另一回事：小齿轮自己转起来，一边慢多少，另一边就快多少：</Step>
          <Eq id="equal" />
          <Checks>
            <li>功率：{m`\vMi\vomi+\vMo\vomo = \vMd\vom`}，送进来多少，出去多少。</li>
            <li>直着走时三个转速相等，小齿轮不转。</li>
          </Checks>
          <p>这叫<strong>开放式差速器</strong>，<P id="tyre" />“各推一半”就是它。代价也写在式子里：<strong>两边永远一样多，所以总数由弱的一边说了算。</strong>内侧后轮压得轻，它只抓得住多少，外侧也只能推多少。它一旦离地，外侧压得再重也推不动车。</p>
        </Block>
      </Beside>

      <Beside id="welded" picture={<Welded />} notes={[
        <>{m`\vkx`}：每米长的胎面，往前后拉歪一米要多大的力，单位 N/m²。{m`\vk`} 是往旁边的。{m`\vell`} 是接地面的长。两个箭头用同一个比例。</>,
        <>{m`\vFyi`}、{m`\vFyo`} 朝弯心是正，{m`\vFxi`}、{m`\vFxo`} 朝前是正。{m`\valr`} 是轮子朝着的方向和它真正走的方向（往外斜的那条）差多少，画大了。这一刻快到极限，外侧的推力才看得清。</>,
        <>{m`\vPd`} 是内侧减外侧，内侧推得多是正，单位 N。画的是半径 55 m、横向 1.2 g，匀速。</>,
      ]}>
        <Block id="stiff" big title="焊死：往前比往旁边硬">
          <p>平分有代价，焊死呢？打滑差多少已经知道，还要知道打滑换来多少力。</p>
          <Step kind="define"><P id="tyre" />假设毛往前后歪和往旁边歪一样硬，那么要错开 tan 8°，也就是一成四，才整块打滑。实验室用的却是一成，参考的是赛车轮胎的公开数据。这里跟实验室走：往前后更硬，刚度 {m`\vkx`} 是 {m`\vk`} 的 {m`${q("stiffer")}`} 倍。</Step>
          <p>真的轮胎大致也是这样，因为胎体往旁边弯比往前后弯容易。摩擦圆不变，变的只是推到同样的力要滑多少。一成是假设，没有这条轮胎的实测。</p>
        </Block>
        <Block id="slant" title="内侧的力，更偏向前">
          <Again eq="turn" />
          <Step kind="approx">两个方向的力各和自己的错开成正比。往旁边错开的是 {m`\tan\valr`}，两边一样；往前后错开的，内侧比外侧多 {m`\vT/\vR`}。所以每个轮子的朝前比侧向，等于 {m`\vkx`} 乘往前的错开，除以 {m`\vk\tan\valr`}。两边相减：</Step>
          <Eq id="gap" />
          <p>内侧那根合力的箭头更陡，就是这个意思。</p>
        </Block>
        <Block id="minus" title="推力差是两段长度相减">
          <Again eq="gap" />
          <Step kind="derive">右边全是已知的数。再加上 {m`\vFxi+\vFxo=\vP`}，两个方程，两个未知数，解出来相减，{m`\vFr`} 是两个后轮的侧向力之和：</Step>
          <Eq id="apart" />
          <Checks>
            <li>弯无限缓，第一项消失：各按自己的抓地出力，压得重的外侧推得多。</li>
            <li>一点油门都不给，第二项消失，内侧往前推，外侧往后拖，一样大，正是<R fig="paths" />。</li>
            <li>单位：两项都是力乘上没有单位的数。</li>
          </Checks>
          <p>两项在打架。第一项让内侧多推，弯越急越大；第二项让外侧多推，油门越深越大。</p>
        </Block>
      </Beside>
      <Explore id="apart" code={WELD} controls={<ApartKnobs />} reads={<ApartReads />} notes={<>
        <p>中速弯里，路不一样长给内侧添了 <V id="path" />，压得不一样重只还给外侧 <V id="weight" />，差 <V id="need" />。外侧抓地多得多，也推不过内侧。</p>
        <p>越快，要推的越多，侧偏角也越大，第一项变小，第二项变大，线一路往下。半径 130 m 以上，极限前穿过零；20 m 的弯匀速时永远穿不过。</p>
        <p>假如前后左右一样硬，第一项小三成左右，界线移到更急的弯，急弯和快弯的方向都不变。</p>
      </>}><Apart /></Explore>

      <Beside id="yaw" picture={<Yaw />} notes={[
        <>横向 1.2 g，匀速，后轴焊死。{m`\vFf`}、{m`\vFr`} 是一整根轴的侧向力，朝弯心是正。下面那段尺寸是没有推力差时要出的，差的那一截画大了，{m`\vn\vWf`} 画短了。推力差每多 1 N，前轴多担 T/2L，也就是 <V id="lever" /> N。</>,
        <>横向 0.8 g，松着油门减速 0.3 g，用的是这辆车原始的离合片。朝后的箭头是被拖着。</>,
        <>推力按两个后轮各自的抓地去分。车画的是加速 0.5 g；下面四条的单位是 N。</>,
      ]}>
        <Block id="twist" big title="车头怎么感觉到它">
          <Step kind="derive">左右推得不一样，就有一个力矩 {m`\vPd\vT/2`}，内侧推得多时把车头往弯外拧。车没有越转越快，两根轴的侧向力就得把它顶住。它们相隔 {m`\vL`}，一根多出多少，另一根就少出多少。这里只写推力差这一件，外侧前轮拽车头的那一份（<R eq="tyre/tug" />）要另外加，前轴多担了，它也跟着大一点：</Step>
          <Eq id="yaw" />
          <p>所以差速器先改的是<strong>前轴</strong>的负担：内侧推得多，车头更推；外侧推得多，车头更灵，后轴更累。</p>
        </Block>
        <Block id="lift" title="松开油门，两项同一个方向">
          <p>松开油门，发动机往回拖，{m`\vP`} 是负的。弯里外侧轮的侧向力比内侧大，<R eq="apart" /> 的第二项就变成正的，和第一项同一个方向：<strong>内侧被拖得少，外侧被拖得多，车头往弯外拧。</strong></p>
          <p>所以松油门时锁得越紧，车尾越稳。</p>
        </Block>
        <Block id="worth" title="那让外侧多推，划算吗">
          <p>按抓地去分，压得重的外侧就推得多，两个后轮的侧向力能省回一些。可是推力差把车头往弯里拧，后轴要替车头多出一份。</p>
          <ul>
            <li>匀速时，省回 <V id="saved" />，多出 <V id="owed" />。<strong>不划算。</strong></li>
            <li>一边拐弯一边加速半个 g，内侧轮已经推到了自己的圆边，侧向力塌得很快。这时能省 <V id="savedHard" />，只多出 <V id="owedHard" />，才换得回来。</li>
          </ul>
          <p>所以急弯里要放开，大脚油门时要锁住。</p>
        </Block>
      </Beside>

      <Beside id="inside" picture={<Inside />} notes={[
        "坐在壳体上看，向车头方向。红色是差速用的齿轮，外面半圈深色的是壳体，朝着我们的一半切掉了。", "红色的片跟着壳体，灰色的片跟着半轴。间隙画大了。",
        "红色是压盘。白色箭头是十字轴挤坡道的力，和坡道把压盘往外推的力。", "同一对压盘，换了一面坡道受力。坡更平，往外推得更狠。",
      ]}>
        <Block id="open" big title="拆开看：先只有齿轮">
          <p>一个零件怎么自己分清急弯和大脚油门？先看齿轮。四个小齿轮套在一个<strong>十字轴</strong>上，两边各咬着一根半轴。</p>
          <p>看法兰上的白线：一边相对壳体往前转，另一边就往后转同样多。这就是 <R eq="equal" />。</p>
        </Block>
        <Block id="plates" title="套上离合片，拦住转速差">
          <p>一片的外缘卡在壳体上，下一片的内缘卡在半轴上，交替排开。半轴相对壳体一转，每一对面都在擦。</p>
          <p>慢的一侧被壳体往前带，快的一侧被往后拖，<strong>扭矩就从快的轮子搬到慢的轮子</strong>。</p>
        </Block>
        <Block id="press" title="谁来压紧？油门自己">
          <p>发动机转的是壳体，壳体带着两个<strong>压盘</strong>，压盘朝里开着 V 形口，十字轴的四个头卡在口里。送进来的扭矩全要从这些斜面上过，斜面就把压盘往两边撑开，压紧离合片。</p>
          <p>掉头时油门轻，它松；大脚出弯时，它紧。不用人去管。</p>
        </Block>
        <Block id="coast" title="松开油门，压的是另一面">
          <p>轮子反过来带发动机，十字轴压向口的另一面。这一面可以削成别的角度，所以 GT7 里才有<strong>加速</strong>和<strong>减速</strong>两个灵敏度，可以分开调。</p>
        </Block>
      </Beside>

      <Beside id="clamp" picture={<Clamp />} notes={[
        <>{m`\vep`} 从转动的方向量起，单位度，越小坡越平。{m`\vFc`} 沿着半轴，往外压是正，是压在一侧那一叠上的力，单位 N。画的是给油的一面。</>,
        <>{m`\vfc`} 数的是一侧互相擦着的面，不是片数。{m`\vrm`} 从轴线量到摩擦面的平均半径，单位 m。{m`\vmc`} 是擦着的力除以压着的力，没有单位。</>,
      ]}>
        <Block id="slope" big title="坡道把扭矩变成压紧的力">
          <Step kind="derive">十字轴受的力是 {m`\vMd/\vrp`}，两个压盘各担一半。斜面和转动的方向夹角 {m`\vep`}，力垂直于斜面，所以往外撑的一份是</Step>
          {d`\vFc = \frac{\vMd}{2\,\vrp\tan\vep}`}
          <p>坡越平，{m`\tan\vep`} 越小，撑得越狠，锁得越紧。保时捷 911 GT3 Cup 给油一面 52°，松油门一面 30°，松油门时锁得更紧，和这辆车方向一样。</p>
        </Block>
        <Block id="stack" title="同一个力，每个面都用上一次">
          <p>壳体就这么粗，片大不了。但是压紧它们的是同一个 {m`\vFc`}，从第一片一直传到最后一片。一侧有 {m`\vfc`} 个面，就扛得住 {m`\vmc\vfc\vFc\vrm`} 的扭矩。面的大小不在式子里，它只管磨损和散热。</p>
          <Step kind="derive">两侧离合片一边往前带，一边往后拖，左右一共差出两份：{m`2\vmc\vfc\vrm\vFc`}。把 {m`\vFc`} 代进去，它和送进来的扭矩成正比，比例是</Step>
          <Eq id="ramp" />
          <Checks>
            <li>面数加倍，作用加倍。法拉利 296 GT3 的手册说，换成 8 个摩擦面，作用是 4 个的两倍。</li>
            <li>照图里的尺寸，给油一面取 45°，{m`\vbe`} 要到 <V id="beta" />，摩擦系数得是 <V id="rub" /> 左右，泡在油里的钢片正是这个大小。松油门一面则要削到 <V id="coastSlope" />。尺寸是假设的，只用来看说得通不通。</li>
          </Checks>
        </Block>
      </Beside>

      <Beside id="law" picture={<Law />} notes={[
        <>{m`\vMh`} 是左右两根半轴最多能差多少扭矩，单位 {m`\mathrm{N\cdot m}`}。{m`\vMz`} 是没有扭矩送进来时的那一份。{m`\vbe`} 是送进来的每多 1，{m`\vMh`} 多几。画的是原始设定。</>,
        <>{m`\vrw`} 从轮心量到地面，单位 m。力臂多长，扭矩就除以多少。红的是离合片扛得住的，浅灰是锁住要扛的。</>,
      ]}>
        <Block id="line" big title="离合片扛得住多少扭矩">
          <p>坡道那一份跟着送进来的扭矩走。再加一组弹簧，不给油也压着，这一份叫<strong>预紧</strong> {m`\vMz`}。</p>
          <p>GT7 的三个滑块，各管图里的一样：初始扭矩把整条线抬高，加速灵敏度管给油一边有多陡，减速灵敏度管松油门的一边。</p>
          <p>GT7 只给级数。这里假设初始扭矩每级 10 N·m，没有实测依据；另外两个每级让 {m`\vbe`} 多 <V id="perStep" />，照保时捷 911 GT3 R 手册上给油 45%、松油门 65% 推断。发动机往回拖的力也是假设的。</p>
        </Block>
        <Block id="ground" title="除以车轮半径，才是地上的力">
          <Step kind="derive">锁住要扛的 {m`\vPd`} 是地上的力，离合片扛的是扭矩。先除以车轮半径 {m`\vrw`}，两样才能比：</Step>
          <Eq id="hold" />
          <p>离合片只会拦，不会推。要扛的比它扛得住的小，两个轮子就锁在一起；大了，它就打滑，差多少停在扛得住的最大值。</p>
          <p>坡道没有力气时，预紧还在拦：两个后轮仍能差 <V id="held" />。所以预紧和 {m`\vbe`} 都是零，才是开放式；只要有扭矩送进来，{m`\vbe`} 无限大就是焊死。</p>
        </Block>
      </Beside>
      <Explore id="hold" code={CLUTCH} controls={<HoldKnobs />} reads={<HoldReads />} notes={<>
        <p>越快，要推的越多，坡道压得越紧，要扛的反而变小，所以原始设定慢的时候离合片打滑，快到极限才锁住。加速灵敏度调到 <V id="steps" />，正好在 1.2 g 锁住。</p>
        <p>初始扭矩把整条线抬高，慢的时候也一样紧，坡道的好处就没有了。真实的 {m`\vbe`} 如果更小，锁住的地方就更靠近极限，再小就一直锁不住，同一级的作用也更弱；方向不变。</p>
        <p>离合片打滑，是片和片之间在滑，两个后轮转得不一样快，不是轮胎在地上滑。锁不锁得住，拿焊死的后轴去问；“内侧真的多推”是打滑以后重新解的，一共要推的略少，坡道也压得略松，所以比“现在扛得住”小一点。</p>
      </>}><Hold /></Explore>

      <Beside id="where" picture={<Where />} notes={[<>纵轴是平衡变了几个百分点，往上是往转向不足。只打开“{CAUSE.push}”“{CAUSE.slant}”和“{CAUSE.diff}”。线是小模型，点是实验室的引擎。</>, <>灰色的一段，是换一种先后，界线可能落到的地方。</>]}>
        <Block id="corner" big title="放回整车：急弯更推，快弯更肯转">
          <p>把它装进<P id="tyre" />的小模型：先算焊死要多少、离合片扛得住多少，取小的，再用 <R eq="yaw" /> 改两根轴的负担，用 <R eq="tyre/side" /> 改两个后轮剩下的抓地。</p>
          <p>20 m 的弯，平衡变 <V id="by20" /> 点，更推；130 m 的弯，变 <V id="by130" /> 点，车头更肯转。界线在 <V id="over" />。中速弯的平衡现在是 <V id="small55" />。</p>
          <p>这几个弯里，先用满的都是前轴。所以<strong>急弯锁住，前轴到头得早，会慢一点；快弯锁住，前轴到头得晚，反而快一点点。</strong></p>
        </Block>
        <Block id="border" title="界线会移，两头不变">
          <p>界线不是死的。车上别的几件事先算哪几件，它就在 40 m 到 110 m 之间移，两头的方向不变。前提是已经算上“{CAUSE.push}”：没有人推，坡道压不紧，只剩预紧在拦，那时哪个弯都更推。</p>
          <Step kind="approx">问前轴撑不撑得住时，后轮的侧偏角最多算到整块打滑的七成：不该指望后轮快要滑走来帮忙。实验室也这么约定。匀速过弯时这条用不上：前轴到头的时候，后轮还没有斜到那么多。</Step>
        </Block>
      </Beside>

      <Beside id="phases" picture={<Phases say={{
        entry: [[quote("entryOpen20"), quote("entryNow20")], [quote("entryOpen55"), quote("entryNow55")], [quote("entryOpen130"), quote("entryNow130")]],
        mid: [[quote("midOpen20"), quote("midNow20")], [quote("midOpen55"), quote("midNow55")], [quote("midOpen130"), quote("midNow130")]],
        exit: [[quote("exitOpen20"), quote("exitNow20")], [quote("exitOpen55"), quote("exitNow55")], [quote("exitOpen130"), quote("exitNow130")]],
      }} />} notes={[<>数是平衡：正的是转向不足，负的是转向过度，0 是两根轴一起用满。空心的圈是单独关掉“{CAUSE.diff}”，变成开放式；红点是装着原始的离合片。</>]}>
        <Block id="nine" title="别的事也算上：入弯更推，出弯更甩">
          <ul>
            <li><strong>入弯松着油门</strong>，三格都往转向不足走，因为两项同向。没有离合片，快弯入弯是后轴先到头。</li>
            <li><strong>弯中</strong>看弯的缓急：慢弯更推，快弯里推头变轻。</li>
            <li><strong>出弯给着油</strong>，三格都更偏转向过度，连慢弯也是：推力大，第二项赢了。</li>
          </ul>
          <p>慢弯入弯从 <V id="entryOpen20" /> 变成 <V id="entryNow20" />，动得最多。</p>
        </Block>
      </Beside>

      <Beside id="ends" picture={<Ends say={[[quote("f0"), quote("f0s")], [quote("r0"), quote("r0s")], [quote("f5"), quote("f5s")], [quote("r5"), quote("r5s")]]} />} notes={[<>中速弯，只打开“{CAUSE.push}”“{CAUSE.slant}”和“{CAUSE.diff}”。横轴是这根轴用满时横向几个 g，越靠右能开得越快。空心是开放式，红点是装上离合片。</>]}>
        <Block id="both" title="更偏转向过度，不等于后轴变差">
          <p>出弯那三格容易误会。平衡只是两根轴的比。分开看：给着油，前轴从 <V id="f5" /> g 到 <V id="f5s" /> g，后轴从 <V id="r5" /> g 到 <V id="r5s" /> g，两根轴都变好，只是前轴好得更多。</p>
          <p><strong>离合片没有把车尾弄得更滑，它让车头肯转了。</strong>先到头的仍是后轴，所以车还是会甩，只是甩之前能更快。</p>
        </Block>
      </Beside>

      <Beside id="levels" picture={<Levels />} notes={[
        <>实验室的平衡，别的设定都不动。红线是把减速灵敏度从最小拖到最大，蓝色虚线是原始的级数。灰线是作比较的别的格子。</>, <>红线是把加速灵敏度从最小拖到最大。</>, <>红线是把初始扭矩从最小拖到最大。</>,
      ]}>
        <Block id="brake" big title="减速灵敏度：松油门甩尾就加大">
          <p>离合片把两个后轮拴在一起，阻碍车头转进去。代价是入弯更推。慢弯入弯那一格，减到最小是 <V id="brakeLow" />，原始 <V id="brakeNow" />，加到最大 <V id="brakeHigh" />：原始离滑块的头已经不远，往上只剩一点。弯中和出弯不动。</p>
          <p>减小要看弯。慢弯和中速弯入弯，减到最小也还是前轴先到头；快弯入弯会变成 <V id="brakeLow130" />，换成后轴先到头，松油门就容易甩尾。</p>
        </Block>
        <Block id="accel" title="加速灵敏度：内侧轮空转加大，推头和甩尾减小">
          <ul>
            <li><strong>给油时内侧后轮空转</strong>：加大，推力搬到压得重的外侧，代价是慢弯弯中更推。中速弯和快弯出弯，过了二十级左右就不再变，因为已经锁住了。</li>
            <li><strong>慢弯给一点油就推头</strong>：减小。慢弯弯中能从 <V id="midNow20" /> 回到 <V id="accelMidLow" />，还是推头，但前轴到头得晚，能快一点。代价是大脚出弯时内侧轮更容易空转。</li>
            <li><strong>出弯甩尾</strong>：减小，中速弯出弯能从 <V id="exitNow55" /> 回到 <V id="accelLow" />。出弯会听话，但这一段几乎不会更快：它靠的是把车头变钝，后轮几乎没有多抓住一点。要后轮真的多出余量，得收油门，或者把后轮压重。</li>
          </ul>
          <p><P id="tyre" />说先动它，因为刹着车时，给油那一面坡道不受力，入弯那三格几乎不动。</p>
        </Block>
        <Block id="initial" title="初始扭矩：只留给慢弯">
          <p>油门和发动机都不使劲时，只有它在拦。加大，车尾更稳，慢弯更推：入弯从 <V id="initLow" /> 到 <V id="initHigh" />。弯一快，锁住要扛的变小，坡道自己又压得更紧，中速弯里它的作用只剩一半，快弯里几乎没有。</p>
          <p>三个名字对应预紧和两面坡道，是照字面推断的，没有在游戏里量过。想验证，找一个掉头弯：减速灵敏度从最小调到最大，松着油门进去，车头应当越来越不肯转。如果相反，就是对应错了。</p>
        </Block>
      </Beside>

      <Block id="rule" big title="带走一条规则">
        <p><strong>先问毛病出在松油门还是给油，再问弯急还是缓。</strong>两面坡道各管一半：松油门时只有减速那一面在压，给油时只有加速那一面；预紧不分阶段，一直在压。弯越急，两个后轮的路差得越多，锁住以后拦得越凶。防倾杆在这几格里往同一边推，差速器却可以只动其中一段，所以挑滑块以前，先这样把毛病分开。</p>
        <p><strong>没见过的车，看两样东西。</strong>轮距和弯半径的比，决定锁住以后两个后轮互相较多大的劲：车宽、弯急，先往松调。发动机推力和内侧后轮抓地的比，决定要不要锁：马力大、内侧轮压得轻，再往紧调。</p>
        <p><strong>还欠着的</strong>有这几样：</p>
        <ul>
          <li>锁住和打滑之间怎么切换，没有算。真车在切换的一瞬间，两个后轮的力会突然重分，车尾会跳一下。</li>
          <li>用满以后的事也没有算。开放式的内侧轮先自己空转，外侧还抓着；锁死的两个轮子一起滑，甩得更突然。平衡表上看不出这个差别。</li>
          <li>外侧轮胎压得扁，滚一圈走得短一点，会让第一项再大一些。</li>
        </ul>
      </Block>
    </>
  );
}
