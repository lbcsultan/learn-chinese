"use client";

import { useState } from "react";
import { QuizRunner } from "@/components/QuizRunner";
import { useLite } from "@/lib/lite";
import { charQuestion, shuffle, type Question } from "@/lib/quiz";
import { useSettings } from "@/components/settings";

/** 헷갈리는 간체자 → 정자 고르기 퀴즈 */
export function TrickyQuiz({ keys }: { keys: string[] }) {
  const data = useLite();
  const { settings } = useSettings();
  const [qs, setQs] = useState<Question[] | null>(null);
  const [result, setResult] = useState<string | null>(null);

  if (!data) return null;
  if (qs) {
    return (
      <div className="rounded-2xl border border-line bg-paper p-4">
        <QuizRunner
          questions={qs}
          onDone={(r) => {
            setQs(null);
            setResult(`${r.correct} / ${r.total} 정답`);
          }}
        />
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => {
          const pool = data.chars;
          const picked = shuffle(keys).slice(0, 10);
          const list = picked
            .map((k) => data.charMap.get(k.slice(2)))
            .map((c) => (c ? charQuestion(c, pool, "char-to-hanja", settings.hangulStyle) : null))
            .filter((q): q is Question => !!q);
          setResult(null);
          setQs(list);
        }}
        className="rounded-xl bg-accent px-5 py-3 font-bold text-white"
      >
        정자 맞히기 퀴즈 10문제
      </button>
      {result && <span className="text-ink-2">지난 결과: {result}</span>}
    </div>
  );
}
