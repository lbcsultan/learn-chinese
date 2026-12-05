"use client";

import { toNumbered } from "./pinyin";

/**
 * 중국어 소리 내기.
 * 1순위: 사람이 녹음한 파일 (public/audio, scripts/build-audio.ts 로 생성)
 *   - 한 글자: 그 글자 대표 발음의 음절 녹음 (성조가 가장 또렷함)
 *   - 단어: 단어 녹음
 * 2순위: 브라우저 음성 합성 (녹음이 없을 때). 합성 음성은 한 글자의 성조가 평평하게 들리는 일이 많다.
 */

interface AudioIndex {
  s: Set<string>; // 음절 "ma1"
  c: Record<string, string>; // 글자 → 음절 키, "" 이면 글자 녹음
  w: Set<string>; // 단어 녹음
}

const EMPTY: AudioIndex = { s: new Set(), c: {}, w: new Set() };
let index: AudioIndex | null = null;
let indexPromise: Promise<AudioIndex> | null = null;

export function loadAudioIndex(): Promise<AudioIndex> {
  if (index) return Promise.resolve(index);
  indexPromise ??= fetch("/data/audio.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => (index = j ? { s: new Set(j.s), c: j.c, w: new Set(j.w) } : EMPTY))
    .catch(() => (index = EMPTY));
  return indexPromise;
}

if (typeof window !== "undefined") void loadAudioIndex();

/** 녹음 파일이 있는지 (색인을 아직 못 읽었으면 false) */
export function hasRecording(text: string): boolean {
  if (!index) return false;
  return [...text].length === 1 ? text in index.c : index.w.has(text);
}

function recordingUrl(text: string): string | null {
  if (!index) return null;
  if ([...text].length === 1) {
    const k = index.c[text];
    if (k === undefined) return null;
    return k ? `/audio/s/${k}.mp3` : `/audio/w/${encodeURIComponent(text)}.mp3`;
  }
  return index.w.has(text) ? `/audio/w/${encodeURIComponent(text)}.mp3` : null;
}

// ---- 브라우저 음성 합성 ----
let voice: SpeechSynthesisVoice | null | undefined;

function pickVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const zh = voices.filter((v) => /^zh[-_](CN|Hans)/i.test(v.lang) || v.lang === "zh");
  return zh.find((v) => /natural|neural|online/i.test(v.name)) ?? zh[0] ?? null;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    voice = pickVoice();
  };
}

function tts(text: string, rate: number): number {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return 0;
  if (!voice) voice = pickVoice();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "zh-CN";
  u.rate = rate;
  if (voice) u.voice = voice;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
  return (0.45 * [...text].length) / rate; // 대략적인 길이(초)
}

// ---- 녹음 재생 ----
let current: HTMLAudioElement | null = null;

/** 재생을 시작하고, 시작되면 소리 길이(초)를 돌려준다. 실패하면 null. */
function playUrl(url: string, rate: number): Promise<number | null> {
  current?.pause();
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  const a = new Audio(url);
  a.preservesPitch = true; // 느리게 해도 음높이(성조)는 그대로
  a.playbackRate = rate;
  current = a;
  return new Promise((resolve) => {
    a.addEventListener("playing", () => resolve(Number.isFinite(a.duration) ? a.duration / rate : 0.8 / rate), { once: true });
    a.addEventListener("error", () => resolve(null), { once: true });
    a.play().catch(() => resolve(null));
  });
}

/**
 * 설정의 말하기 속도(0.5~1.2, 기본 0.8)는 합성 음성 기준이다.
 * 녹음은 보통 속도로 또박또박 읽은 것이라 기본값 0.8을 1배로 맞춘다.
 */
const recRate = (rate: number) => Math.min(1.2, Math.max(0.5, rate / 0.8));

/** 글자나 단어를 읽는다. 돌려주는 값은 소리 길이(초, 대략). */
export async function speak(text: string, rate = 0.8): Promise<number> {
  await loadAudioIndex();
  const url = recordingUrl(text);
  if (url) {
    const d = await playUrl(url, recRate(rate));
    if (d !== null) return d;
  }
  return tts(text, rate);
}

/** 음절 하나를 정해진 성조로 읽는다 (예: "mā" 또는 "ma", 1). 녹음이 없으면 null. */
export async function playSyllable(pinyin: string, tone?: number, rate = 1): Promise<number | null> {
  await loadAudioIndex();
  const numbered = toNumbered(pinyin);
  const key = tone === undefined ? numbered : numbered.replace(/\d$/, String(tone));
  if (!index?.s.has(key)) return null;
  return playUrl(`/audio/s/${key}.mp3`, rate);
}

export function syllableHasRecording(pinyin: string, tone: number): boolean {
  return !!index?.s.has(toNumbered(pinyin).replace(/\d$/, String(tone)));
}
