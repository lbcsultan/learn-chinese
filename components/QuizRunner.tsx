"use client";

import { useState } from "react";
import type { Question } from "@/lib/quiz";
import { recordAnswer, autoStage, useProgress } from "@/lib/progress";
import { speak } from "@/lib/speech";
import { Pron } from "./Pron";
import { useSettings } from "./settings";

interface Props {
  questions: Question[];
  onDone: (result: { correct: number; total: number; wrongKeys: string[] }) => void;
  /** 문제를 풀 때 정답 피드백에 보여 줄 추가 정보 */
  explain?: (q: Question) => React.ReactNode;
}

export function QuizRunner({ questions, onDone, explain }: Props) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [wrongKeys, setWrongKeys] = useState<string[]>([]);
  const { settings } = useSettings();
  const progress = useProgress();
  const q = questions[i];

  if (!q) return null;
  const done = picked !== null;
  const isRight = picked === q.answer;
  // 발음 보기: 한글 단계에서는 한글만, 익숙해지면 병음만 (눌러 보기 단계는 퀴즈에서 병음만)
  const st = settings.stage === "auto" ? autoStage(progress.items[q.key]) : settings.stage;
  const pronStage = st >= 3 ? 4 : st;

  const pick = (id: string) => {
    if (done) return;
    setPicked(id);
    const ok = id === q.answer;
    recordAnswer(q.key, ok);
    if (ok) setCorrect((c) => c + 1);
    else setWrongKeys((w) => [...w, q.key]);
    speak(q.speakText, settings.speechRate);
  };

  const next = () => {
    if (i + 1 >= questions.length) onDone({ correct: correct, total: questions.length, wrongKeys });
    else {
      setPicked(null);
      setI(i + 1);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="flex items-center gap-3 text-sm text-ink-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
          <div className="h-full bg-accent transition-all" style={{ width: `${((i + (done ? 1 : 0)) / questions.length) * 100}%` }} />
        </div>
        {i + 1} / {questions.length}
      </div>

      <div className="rounded-2xl border border-line bg-card p-6 text-center">
        {q.promptSub && <p className="mb-2 text-sm text-ink-2">{q.promptSub}</p>}
        {q.promptKind === "hanzi" ? (
          <div className="hanzi text-7xl" lang="zh-CN">{q.prompt}</div>
        ) : (
          <div className="text-2xl font-semibold">{q.prompt}</div>
        )}
        {q.kind === "char-to-hun" && <p className="mt-2 text-sm text-ink-2">한국식 훈음은?</p>}
        {q.kind === "word-to-meaning" && <p className="mt-2 text-sm text-ink-2">뜻은?</p>}
        {(q.kind === "hun-to-char" || q.kind === "meaning-to-word") && <p className="mt-2 text-sm text-ink-2">알맞은 간체자는?</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {q.choices.map((c) => {
          const state = !done ? "" : c.id === q.answer ? "border-tone-2 bg-tone-2/10" : c.id === picked ? "border-tone-1 bg-tone-1/10" : "opacity-50";
          return (
            <button
              key={c.id}
              onClick={() => pick(c.id)}
              className={`flex min-h-20 items-center justify-center rounded-xl border-2 border-line bg-card p-3 text-lg transition ${!done ? "hover:border-ink-3 active:scale-[0.98]" : ""} ${state}`}
            >
              {c.py && c.tones ? (
                <Pron py={c.py} tones={c.tones} size="lg" forceStage={pronStage} />
              ) : c.hanzi ? (
                <span className="hanzi text-4xl" lang="zh-CN">{c.label}</span>
              ) : c.hanja ? (
                <span className="hanja text-4xl" lang="ko">{c.label}</span>
              ) : (
                <span>{c.label}</span>
              )}
            </button>
          );
        })}
      </div>

      {done && (
        <div className={`rounded-xl p-4 ${isRight ? "bg-tone-2/10" : "bg-tone-1/10"}`}>
          <p className="font-bold">{isRight ? "정답이에요!" : "아쉬워요. 정답을 확인해 보세요."}</p>
          {explain?.(q)}
          <button onClick={next} autoFocus className="mt-3 w-full rounded-xl bg-ink py-3 text-paper">
            {i + 1 >= questions.length ? "결과 보기" : "다음 문제"}
          </button>
        </div>
      )}
    </div>
  );
}
