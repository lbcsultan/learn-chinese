import Link from "next/link";
import { InstallGuide } from "@/components/Pwa";
import { Dashboard } from "./Dashboard";

export default function Home() {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-line bg-card p-6 md:p-8">
        <p className="text-sm text-accent">한국인을 위한 간체자·단어 학습</p>
        <h1 className="mt-1 text-3xl font-bold leading-snug md:text-4xl">
          아는 한자로, 간체자를 더 빨리.
        </h1>
        <p className="mt-3 max-w-2xl text-ink-2">
          자주 쓰는 간체자 2,500자와 단어를 한국식 한자(정자)·훈음과 이어서 배워요. 발음은 한글로 먼저, 성조는 색으로 보여 주고,
          익숙해지면 병음으로 넘어가요.
        </p>
        <div className="mt-6 flex flex-wrap items-end gap-6">
          <Example s="学生" t="學生" ko="쉐" ko2="성" t1={2} t2={1} py="xuéshēng" mean="학생" />
          <Example s="中国" t="中國" ko="쭝" ko2="꿔" t1={1} t2={2} py="Zhōngguó" mean="중국" />
          <Example s="银行" t="銀行" ko="인" ko2="항" t1={2} t2={2} py="yínháng" mean="은행" />
        </div>
      </section>

      <InstallGuide compact />

      <Dashboard />

      <section className="grid gap-3 md:grid-cols-3">
        <Tile href="/guide" title="기초 가이드" desc="병음, 성조, 간체자의 원리부터 차근차근" />
        <Tile href="/tones" title="성조 훈련" desc="소리를 듣고 성조 색 맞히기" />
        <Tile href="/tricky" title="헷갈리는 간체자" desc="后·发·面처럼 정자로 짐작하기 어려운 글자" />
        <Tile href="/collections/china-only" title="낯선 상용자" desc="你·吗·找처럼 한국에선 안 쓰는 중국어 상용자" />
        <Tile href="/collections/sound" title="소리를 적는 한자" desc="吗·呢·吧, 咖啡, 氧처럼 소리를 나타내는 글자" />
        <Tile href="/guide/simplified" title="간체자 만드는 방법" desc="부수 간화부터 동음 대체까지 9가지" />
      </section>
    </div>
  );
}

function Example({ s, t, ko, ko2, t1, t2, py, mean }: { s: string; t: string; ko: string; ko2: string; t1: number; t2: number; py: string; mean: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-paper px-4 py-3">
      <span className="hanzi text-4xl" lang="zh-CN">{s}</span>
      <div className="leading-tight">
        <p className="text-xl font-bold">
          <span className={`tone-${t1}`}>{ko}</span>
          <span className={`tone-${t2} ${t2 === 0 ? "text-base font-normal" : ""}`}>{ko2}</span>
        </p>
        <p className="text-xs text-ink-3">{py}</p>
        <p className="text-sm">
          <span className="hanja" lang="ko">{t}</span> {mean}
        </p>
      </div>
    </div>
  );
}

function Tile({ href, title, desc }: { href: string; title: string; desc: string }) {
  return (
    <Link href={href} className="rounded-2xl border border-line bg-card p-5 hover:border-ink-3">
      <p className="font-bold">{title} →</p>
      <p className="text-sm text-ink-2">{desc}</p>
    </Link>
  );
}
