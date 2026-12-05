import Link from "next/link";
import { ToneCompare } from "@/components/ToneContour";
import { Check, Say, Table, Tip, ToneSwatches } from "./parts";

export interface GuidePage {
  slug: string;
  title: string;
  summary: string;
  Body: () => React.ReactNode;
}

const H = ({ children }: { children: React.ReactNode }) => <h2 className="mb-2 mt-8 text-xl font-bold">{children}</h2>;
const P = ({ children }: { children: React.ReactNode }) => <p className="my-3 leading-relaxed">{children}</p>;
const Z = ({ children }: { children: React.ReactNode }) => <span className="hanzi" lang="zh-CN">{children}</span>;
const K = ({ children }: { children: React.ReactNode }) => <span className="hanja" lang="ko">{children}</span>;

export const GUIDE: GuidePage[] = [
  {
    slug: "start",
    title: "중국어 발음의 구조",
    summary: "음절 = 성모 + 운모 + 성조. 이 앱으로 공부하는 순서",
    Body: () => (
      <>
        <P>
          중국어 글자 하나는 소리 한 덩어리(음절)로 읽어요. 그 음절은 세 부분으로 되어 있어요. 앞의 자음인 <b>성모</b>, 뒤의 모음 부분인
          <b> 운모</b>, 그리고 소리의 높낮이인 <b>성조</b>예요.
        </P>
        <Table
          head={["글자", "성모", "운모", "성조", "병음", "한글 발음"]}
          rows={[
            [<Z key="a">学</Z>, "x", "üe", "2성 (올라감)", "xué", <b key="b" className="tone-2">쉐</b>],
            [<Z key="a">中</Z>, "zh", "ong", "1성 (높고 평평)", "zhōng", <b key="b" className="tone-1">쭝</b>],
            [<Z key="a">爱</Z>, "(없음)", "ai", "4성 (뚝 떨어짐)", "ài", <b key="b" className="tone-4">아이</b>],
          ]}
        />
        <P>
          한국어에는 성조가 없어서 처음엔 낯설지만, 같은 소리라도 성조가 다르면 전혀 다른 말이 돼요. 그래서 이 앱은 성조를 항상
          <b> 색</b>으로 보여 줘요.
        </P>
        <H>이 앱으로 공부하는 순서</H>
        <ol className="my-3 list-decimal space-y-1 pl-6">
          <li>자주 쓰는 글자부터 하나씩: 간체자 → 한국식 한자(정자)와 훈음 → 중국어 발음</li>
          <li>그 글자가 들어간 자주 쓰는 단어로 바로 연결</li>
          <li>발음은 한글 + 성조 색으로 시작해서, 익숙해지면 병음으로</li>
          <li>며칠 간격으로 복습 (잊어버릴 때쯤 다시 보는 게 가장 효과적이에요)</li>
        </ol>
        <Tip>
          상위 1,000자만 알아도 일반 글의 약 90%, 2,500자면 약 98%를 읽을 수 있다고 알려져 있어요. 간판이나 메뉴는 여기에 음식·장소 단어가
          더해지면 충분해요.
        </Tip>
        <Check
          items={[
            { q: "중국어 음절의 세 부분이 아닌 것은?", choices: ["성모", "운모", "받침", "성조"], answer: 2, why: "중국어 표준어에는 한국어 같은 받침이 없고, n·ng로 끝나는 운모만 있어요." },
            { q: "같은 소리 ma도 성조가 다르면?", choices: ["뜻이 같다", "뜻이 달라진다"], answer: 1, why: "妈 mā(엄마), 马 mǎ(말), 骂 mà(욕하다)처럼 전혀 다른 말이에요." },
          ]}
        />
      </>
    ),
  },
  {
    slug: "pinyin",
    title: "병음 읽는 법",
    summary: "성모 21개, 운모, 한국인이 헷갈리는 소리",
    Body: () => (
      <>
        <P>병음(拼音)은 중국어 소리를 로마자로 적는 방법이에요. 영어처럼 읽으면 틀리는 글자가 많아서 따로 익혀야 해요.</P>
        <H>성모 (첫 자음)</H>
        <Table
          head={["병음", "한글에 가까운 소리", "예"]}
          rows={[
            ["b / p", "ㅃ(ㅂ) / ㅍ", <Say key="1" zh="八" py={["bā"]} tones={[1]} />],
            ["d / t", "ㄸ(ㄷ) / ㅌ", <Say key="1" zh="大" py={["dà"]} tones={[4]} />],
            ["g / k", "ㄲ(ㄱ) / ㅋ", <Say key="1" zh="哥" py={["gē"]} tones={[1]} />],
            ["m / f / n / l / h", "ㅁ / f(윗니로 아랫입술) / ㄴ / ㄹ / ㅎ", <Say key="1" zh="饭" py={["fàn"]} tones={[4]} />],
            ["j / q / x", "ㅉ(ㅈ) / ㅊ / ㅅ (혀를 평평하게, 입꼬리를 옆으로)", <Say key="1" zh="家" py={["jiā"]} tones={[1]} />],
            ["zh / ch / sh / r", "혀끝을 말아 올려서 ㅉ / ㅊ / ㅅ / ㄹ", <Say key="1" zh="是" py={["shì"]} tones={[4]} />],
            ["z / c / s", "혀끝을 윗니 뒤에 대고 ㅉ / ㅊ / ㅆ", <Say key="1" zh="四" py={["sì"]} tones={[4]} />],
          ]}
        />
        <Tip>
          <b>무기음과 유기음:</b> b·d·g·j·zh·z는 숨을 세게 내뱉지 않는 소리(무기음)라 한국인 귀에는 된소리(ㅃ ㄸ ㄲ ㅉ)처럼 들려요.
          p·t·k·q·ch·c는 숨을 세게 내뱉는 소리(유기음)예요. 그래서 이 앱의 학습용 한글 표기는 무기음을 된소리로 적어요.
        </Tip>
        <H>한국인이 특히 헷갈리는 소리</H>
        <ul className="my-3 list-disc space-y-2 pl-6">
          <li><b>zh / z / j</b>: 셋 다 한글로는 ㅉ 계열이지만 혀 위치가 달라요. zh는 혀를 말고, z는 혀끝을 이 뒤에, j는 혀를 평평하게.</li>
          <li><b>sh / s / x</b>: 是 shì(혀 말기), 四 sì(이 뒤), 西 xī(평평하게).</li>
          <li><b>r</b>: 영어 r과 한국어 ㄹ의 중간. 혀를 말고 &quot;르&quot;를 길게 내는 느낌이에요. <Say zh="热" py={["rè"]} tones={[4]} /></li>
          <li><b>ü</b>: 입술은 &quot;우&quot;, 혀는 &quot;이&quot;. 한글로는 &quot;위&quot;에 가까워요. <Say zh="女" py={["nǚ"]} tones={[3]} /></li>
          <li><b>e</b>: 단독으로는 &quot;어&quot;와 &quot;으&quot; 사이. <Say zh="喝" py={["hē"]} tones={[1]} /> 단, ie·üe에서는 &quot;에&quot;.</li>
          <li><b>zhi·chi·shi·ri·zi·ci·si의 i</b>: &quot;이&quot;가 아니라 &quot;으&quot;에 가까워요. <Say zh="吃" py={["chī"]} tones={[1]} /></li>
        </ul>
        <H>표기 규칙 몇 가지</H>
        <ul className="my-3 list-disc space-y-2 pl-6">
          <li>성모 없이 i·u·ü로 시작하면 y·w를 붙여 써요: i → yi, u → wu, ü → yu, ia → ya, uo → wo.</li>
          <li>j·q·x·y 뒤의 u는 사실 ü예요 (점을 생략): 去 qù = q + ü.</li>
          <li>줄여 쓰는 운모: iou → iu (六 liù), uei → ui (对 duì), uen → un (春 chūn).</li>
          <li>성조 부호는 a → o·e → i·u·ü 순서로 큰 모음 위에 붙여요.</li>
        </ul>
        <Check
          items={[
            { q: "去 qù의 u는 실제로 어떤 소리?", choices: ["우", "위(ü)"], answer: 1, why: "j·q·x 뒤의 u는 항상 ü예요." },
            { q: "是 shì의 i는?", choices: ["이", "으에 가까움"], answer: 1 },
            { q: "숨을 세게 내뱉는 소리(유기음)는?", choices: ["b", "p", "d", "g"], answer: 1 },
          ]}
        />
      </>
    ),
  },
  {
    slug: "hangul",
    title: "한글 발음 표기 보는 법",
    summary: "이 앱의 한글 발음이 뜻하는 것과 한계",
    Body: () => (
      <>
        <P>
          병음에 익숙해지기 전까지 이 앱은 중국어 발음을 한글로 먼저 보여 줘요. 글자 색이 성조예요. 예를 들어
          <Say zh="中国" py={["zhōng", "guó"]} tones={[1, 2]} ko="중국" /> 는 &quot;쭝(1성) 꿔(2성)&quot;로 읽어요.
        </P>
        <H>두 가지 표기 방식</H>
        <Table
          head={["", "학습용 (기본)", "외래어 표기법"]}
          rows={[
            ["中国", "쭝꿔", "중궈"],
            ["北京", "뻬이찡", "베이징"],
            ["大", "따", "다"],
            ["四川", "쓰촨", "쓰촨"],
          ]}
        />
        <P>
          외래어 표기법은 국립국어원이 정한 중국어 표기 규칙으로, 신문과 지도에서 보는 표기예요. 학습용은 여기서 무기음(b·d·g·j·zh)만
          된소리로 바꿔 실제 소리에 더 가깝게 했어요. <Link href="/settings" className="underline">설정</Link>에서 바꿀 수 있어요.
        </P>
        <H>한글 표기의 한계</H>
        <ul className="my-3 list-disc space-y-2 pl-6">
          <li>zh·z·j는 모두 ㅉ(ㅈ), sh·x는 모두 ㅅ으로 적혀서 한글만으로는 구분이 안 돼요.</li>
          <li>r, ü, e 같은 소리는 한글에 정확히 맞는 글자가 없어요.</li>
          <li>그래서 한글 발음은 <b>처음 시작할 때의 다리</b>예요. 소리를 꼭 함께 듣고, 익숙해지면 병음으로 넘어가세요.</li>
        </ul>
        <P>
          발음 표시 단계는 &quot;한글 → 한글+병음 → 병음(눌러서 한글 보기) → 병음만&quot;이에요. 자동으로 두면 글자마다 맞힌 횟수에 따라
          단계가 올라가요.
        </P>
      </>
    ),
  },
  {
    slug: "tones",
    title: "성조 4개와 경성",
    summary: "성조의 모양과 이 앱의 색 규칙",
    Body: () => (
      <>
        <P>표준 중국어에는 성조가 4개 있고, 짧고 가볍게 읽는 경성이 있어요. 이 앱에서는 성조마다 색이 정해져 있어요.</P>
        <ToneSwatches />
        <H>먼저 귀로 비교하기</H>
        <P>
          같은 소리 &quot;ma&quot;를 성조만 바꿔 읽은 녹음이에요. 버튼을 누르면 높낮이 곡선이 소리에 맞춰 그려져요. 처음에는 &quot;천천히&quot;를 켜고
          1→4성을 차례로 여러 번 들어 보세요. 다른 소리(예: shi, yi, ba)로도 글자 상세 화면에서 똑같이 비교할 수 있어요.
        </P>
        <ToneCompare pinyin="ma" title="mā 엄마 · má 삼 · mǎ 말 · mà 욕하다" />
        <Tip>
          <b>구분 요령:</b> 1성은 높게 쭉 (노래 &quot;솔&quot;을 길게), 2성은 &quot;응?&quot; 하고 되물을 때처럼 올리기, 3성은 낮게 깔기,
          4성은 &quot;야!&quot; 하고 단호하게 내리꽂기. 자기 목소리로 따라 하면서 손으로 곡선을 그리면 훨씬 빨리 익어요.
        </Tip>
        <P>
          성조 색에 정해진 국제 표준은 없어요. 이 앱은 1성과 2성이 확실히 구분되도록 빨강·초록을 썼고, 많이 쓰이는 중국어 사전 앱과 비슷한
          배치예요. 색을 구분하기 어렵다면 <Link href="/settings" className="underline">설정</Link>에서 색약 친화 팔레트나 성조 기호를 켜세요.
        </P>
        <Tip>
          <b>3성 팁:</b> 3성은 사전에서는 &quot;내려갔다 올라가는&quot; 소리지만, 실제 말 속에서는 대부분 <b>낮게 깔기만</b> 하고 끝나요.
          올라가는 부분은 문장 끝이나 단독으로 읽을 때만 나와요.
        </Tip>
        <H>단어로 연습</H>
        <P>
          <Say zh="妈妈" py={["mā", "ma"]} tones={[1, 0]} ko="엄마" />
          <Say zh="朋友" py={["péng", "you"]} tones={[2, 0]} ko="친구" />
          <Say zh="老师" py={["lǎo", "shī"]} tones={[3, 1]} ko="선생님" />
          <Say zh="电话" py={["diàn", "huà"]} tones={[4, 4]} ko="전화" />
        </P>
        <P>
          <Link href="/tones" className="font-bold underline">성조 훈련</Link>에서 듣고 맞히는 연습을 해 보세요.
        </P>
        <Check
          items={[
            { q: "위에서 아래로 뚝 떨어지는 성조는?", choices: ["1성", "2성", "3성", "4성"], answer: 3 },
            { q: "이 앱에서 2성의 기본 색은?", choices: ["빨강", "초록", "파랑", "보라"], answer: 1 },
          ]}
        />
      </>
    ),
  },
  {
    slug: "sandhi",
    title: "성조가 바뀌는 경우",
    summary: "3성 연속, 不, 一의 변조",
    Body: () => (
      <>
        <P>사전에 적힌 성조와 실제로 읽는 성조가 달라지는 규칙이 세 가지 있어요. 이 앱은 한글 발음을 <b>실제로 읽는 성조의 색</b>으로 칠해요.</P>
        <H>1. 3성 + 3성 → 2성 + 3성</H>
        <P>
          3성이 연달아 오면 앞의 것을 2성으로 읽어요. <Say zh="你好" py={["nǐ", "hǎo"]} tones={[2, 3]} ko="안녕하세요" /> 병음은 nǐ hǎo로 적지만 &quot;ní hǎo&quot;로 읽어요.
        </P>
        <H>2. 不 bù + 4성 → 2성</H>
        <P>
          <Say zh="不是" py={["bù", "shì"]} tones={[2, 4]} ko="아니다" /> 뒤가 4성이면 不는 2성(bú)이 돼요. 그 밖에는 원래대로 4성:{" "}
          <Say zh="不好" py={["bù", "hǎo"]} tones={[4, 3]} ko="좋지 않다" />
        </P>
        <H>3. 一 yī의 변조</H>
        <ul className="my-3 list-disc space-y-2 pl-6">
          <li>뒤가 4성이면 2성: <Say zh="一样" py={["yī", "yàng"]} tones={[2, 4]} ko="같다" /></li>
          <li>뒤가 1·2·3성이면 4성: <Say zh="一起" py={["yī", "qǐ"]} tones={[4, 3]} ko="함께" /></li>
          <li>숫자를 셀 때, 순서(第一), 단어 끝에서는 원래대로 1성.</li>
        </ul>
        <Check
          items={[
            { q: "你好는 실제로 어떻게 읽나?", choices: ["3성+3성", "2성+3성", "3성+2성"], answer: 1 },
            { q: "不客气(bù kèqi)의 不는?", choices: ["4성", "2성"], answer: 1, why: "뒤의 客가 4성이라 不는 2성이 돼요." },
          ]}
        />
      </>
    ),
  },
  {
    slug: "simplified",
    title: "간체자는 어떻게 만들어졌나",
    summary: "간화의 원리 6가지와 정자 대응",
    Body: () => (
      <>
        <P>
          간체자는 1950~60년대 중국에서 획이 많은 한자를 쉽게 쓰려고 정리한 글자예요. 한국에서 쓰는 한자(정자, 번체)와 같은 글자도 많고, 다른
          글자도 대부분 규칙이 있어요. 규칙을 알면 처음 보는 간체자도 정자를 짐작할 수 있어요.
        </P>
        <Table
          head={["방법", "예", "설명"]}
          rows={[
            ["부수를 간략하게", <span key="e"><Z>说</Z> ← <K>說</K>, <Z>门</Z> ← <K>門</K>, <Z>饭</Z> ← <K>飯</K></span>, "言→讠, 門→门, 食→饣, 金→钅, 糸→纟, 貝→贝, 車→车, 馬→马"],
            ["초서체를 정자로", <span key="e"><Z>书</Z> ← <K>書</K>, <Z>东</Z> ← <K>東</K>, <Z>为</Z> ← <K>爲</K></span>, "흘림체 모양을 반듯하게 쓴 것"],
            ["일부만 남기기", <span key="e"><Z>习</Z> ← <K>習</K>, <Z>飞</Z> ← <K>飛</K>, <Z>开</Z> ← <K>開</K></span>, "글자의 특징적인 부분만 남김"],
            ["소리 부분 바꾸기", <span key="e"><Z>认</Z> ← <K>認</K>, <Z>灯</Z> ← <K>燈</K>, <Z>远</Z> ← <K>遠</K></span>, "소리를 나타내는 부분을 더 쉬운 같은 소리 글자로"],
            ["여러 글자를 하나로", <span key="e"><Z>后</Z> ← <K>後</K>·<K>后</K>, <Z>发</Z> ← <K>發</K>·<K>髮</K></span>, "소리가 같은 글자들을 하나로 합침"],
            ["옛 글자·새 글자", <span key="e"><Z>从</Z> ← <K>從</K>, <Z>众</Z> ← <K>衆</K>, <Z>体</Z> ← <K>體</K></span>, "예전에 쓰던 간단한 글자를 되살리거나 새로 만듦"],
            ["又로 대신하기", <span key="e"><Z>汉</Z> ← <K>漢</K>, <Z>对</Z> ← <K>對</K>, <Z>欢</Z> ← <K>歡</K></span>, "복잡한 부분을 기호처럼 又로"],
          ]}
        />
        <Tip>
          부수 간화는 규칙이 일정해서 한 번 익히면 수백 자에 적용돼요. 예를 들어 讠(말씀 언)을 알면 说·话·语·读·谁·请이 모두 言 부수 글자라는 걸
          알 수 있어요.
        </Tip>
        <P>
          가장 까다로운 건 마지막 쪽의 &quot;소리 부분 바꾸기&quot;와 &quot;여러 글자를 하나로&quot;예요. <Link href="/tricky" className="underline">헷갈리는 간체자</Link>에서
          따로 모아 볼 수 있어요.
        </P>
        <Check
          items={[
            { q: "饭의 왼쪽 饣는 원래 어떤 부수?", choices: ["言", "食", "金"], answer: 1 },
            { q: "发는 어떤 정자를 합친 글자?", choices: ["發·髮", "後·后", "乾·幹"], answer: 0 },
          ]}
        />
      </>
    ),
  },
  {
    slug: "tricky",
    title: "정자로 짐작하기 어려운 간체자",
    summary: "합쳐진 글자는 단어 속에서 구분해요",
    Body: () => (
      <>
        <P>
          한 간체자가 여러 정자를 대신하면, 단어마다 원래 어떤 정자였는지 달라져요. 그래서 이런 글자는 <b>단어 단위</b>로 익히는 게 좋아요.
        </P>
        <Table
          head={["간체", "단어 (정자)", "뜻"]}
          rows={[
            [<Z key="a">发</Z>, <span key="b"><Z>头发</Z> <K>頭髮</K> / <Z>发展</Z> <K>發展</K></span>, "머리카락 / 발전"],
            [<Z key="a">后</Z>, <span key="b"><Z>以后</Z> <K>以後</K> / <Z>皇后</Z> <K>皇后</K></span>, "이후 / 황후"],
            [<Z key="a">面</Z>, <span key="b"><Z>面条</Z> <K>麵條</K> / <Z>见面</Z> <K>見面</K></span>, "국수 / 만나다"],
            [<Z key="a">干</Z>, <span key="b"><Z>干净</Z> <K>乾淨</K> / <Z>干部</Z> <K>幹部</K></span>, "깨끗하다 / 간부"],
            [<Z key="a">只</Z>, <span key="b"><Z>只有</Z> <K>只有</K> / <Z>一只</Z> <K>一隻</K></span>, "~해야만 / 한 마리"],
          ]}
        />
        <P>
          이 앱의 단어 화면은 단어마다 알맞은 정자를 보여 줘요. <Link href="/tricky" className="underline">헷갈리는 간체자 모음</Link>에서 정자 맞히기 퀴즈도 풀어 보세요.
        </P>
      </>
    ),
  },
  {
    slug: "korean-reading",
    title: "한국 한자음과 중국어 발음",
    summary: "학 → xué처럼 규칙적으로 대응하는 경향",
    Body: () => (
      <>
        <P>
          한국 한자음과 중국어 발음은 같은 옛 중국어에서 갈라져 나와서 규칙적으로 닮은 부분이 있어요. 완벽한 규칙은 아니지만 알아 두면
          발음을 기억하기 쉬워요.
        </P>
        <Table
          head={["경향", "예"]}
          rows={[
            ["받침 ㄱ·ㄹ·ㅂ이 있는 한자는 중국어에서 받침이 사라짐", <span key="e"><Z>学</Z> 학 → xué, <Z>日</Z> 일 → rì, <Z>十</Z> 십 → shí</span>],
            ["받침 ㅇ은 대체로 -ng", <span key="e"><Z>中</Z> 중 → zhōng, <Z>东</Z> 동 → dōng</span>],
            ["받침 ㄴ·ㅁ은 대체로 -n", <span key="e"><Z>人</Z> 인 → rén, <Z>三</Z> 삼 → sān, <Z>心</Z> 심 → xīn</span>],
            ["한국어 ㄱ·ㅎ이 j·q·x로 바뀐 경우가 많음", <span key="e"><Z>家</Z> 가 → jiā, <Z>学</Z> 학 → xué, <Z>见</Z> 견 → jiàn</span>],
          ]}
        />
        <Tip>
          받침 ㄱ·ㄹ·ㅂ 한자(옛 입성자)가 중국어에서 몇 성이 될지는 규칙이 없어요. 이런 글자는 성조 색에 특히 주의해서 외우세요.
        </Tip>
      </>
    ),
  },
  {
    slug: "words",
    title: "중국어 단어와 한국 한자어",
    summary: "같은 한자, 다른 뜻을 조심해요",
    Body: () => (
      <>
        <P>
          현대 중국어 단어는 두 글자 단어가 가장 많아요. 그리고 한국어 한자어와 같은 단어도 아주 많아서, 한국인에게 큰 장점이에요.
          <Say zh="学生" py={["xué", "shēng"]} tones={[2, 1]} ko="학생" />
          <Say zh="银行" py={["yín", "háng"]} tones={[2, 2]} ko="은행" />
        </P>
        <H>모양은 같은데 뜻이 다른 단어</H>
        <Table
          head={["중국어", "한국 한자음", "중국어 뜻"]}
          rows={[
            [<Z key="a">爱人</Z>, "애인", "배우자 (남편·아내)"],
            [<Z key="a">新闻</Z>, "신문", "뉴스 (신문은 报纸)"],
            [<Z key="a">汽车</Z>, "기차", "자동차 (기차는 火车)"],
            [<Z key="a">东西</Z>, "동서", "물건"],
            [<Z key="a">工夫</Z>, "공부", "시간, 틈"],
            [<Z key="a">点心</Z>, "점심", "간식, 딤섬"],
            [<Z key="a">先生</Z>, "선생", "~씨 (남성 존칭), 남편"],
          ]}
        />
        <P>
          단어 화면의 &quot;한국 한자어와 같은 단어만&quot; 필터로 아는 한자어부터 빠르게 늘려 보세요. 단, 한국 한자음은 참고일 뿐이니 뜻은
          꼭 확인하세요.
        </P>
        <Check
          items={[
            { q: "중국어 汽车의 뜻은?", choices: ["기차", "자동차"], answer: 1 },
            { q: "중국어로 '뉴스'는?", choices: ["新闻", "报纸"], answer: 0 },
          ]}
        />
      </>
    ),
  },
  {
    slug: "strokes",
    title: "획순 기본 원칙",
    summary: "위에서 아래로, 왼쪽에서 오른쪽으로",
    Body: () => (
      <>
        <P>획순을 알면 글자를 빨리 쓰고, 손글씨 간판도 알아보기 쉬워요. 대부분 아래 원칙을 따라요.</P>
        <ol className="my-3 list-decimal space-y-1 pl-6">
          <li>위에서 아래로: <Z>三</Z></li>
          <li>왼쪽에서 오른쪽으로: <Z>川</Z></li>
          <li>가로 먼저, 세로 나중: <Z>十</Z></li>
          <li>삐침(丿) 먼저, 파임(㇏) 나중: <Z>人</Z></li>
          <li>바깥 먼저, 안쪽 나중, 문 닫기는 마지막: <Z>国</Z></li>
          <li>가운데 먼저, 양쪽 나중: <Z>小</Z></li>
        </ol>
        <P>글자 화면의 획순 애니메이션과 &quot;따라 쓰기&quot;로 연습할 수 있어요. 한국 정자와 간체자의 획순이 다른 글자(必 등)도 있어요.</P>
      </>
    ),
  },
];

export const getGuide = (slug: string) => GUIDE.find((g) => g.slug === slug);
