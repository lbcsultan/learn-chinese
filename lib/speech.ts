"use client";

import { loadLite } from "./lite";
import { parseSyllable, toNumbered } from "./pinyin";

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
// 녹음마다 음량이 최대 14dB까지 달라서(작게 녹음된 단어가 뭉개져 들림), 재생할 때 파일마다 음량을 맞춘다.
// HTMLAudioElement → 게인 → 리미터 → 스피커. 느리게 재생해도 음높이(성조)는 그대로 둔다.
const TARGET_DB = -12; // 말소리 구간의 평균 크기 목표
let ctx: AudioContext | null = null;
let limiter: DynamicsCompressorNode | null = null;
const gainCache = new Map<string, Promise<number>>();

function audioCtx(): AudioContext | null {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  if (!ctx) {
    ctx = new AudioContext();
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -3;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.08;
    limiter.connect(ctx.destination);
  }
  return ctx;
}

/** 파일을 풀어서 말소리 구간(큰 쪽 30%의 20ms 구간) 평균 크기를 재고, 목표에 맞출 배율을 구한다 */
function gainFor(url: string): Promise<number> {
  let p = gainCache.get(url);
  if (!p) {
    const c = audioCtx();
    p = !c
      ? Promise.resolve(1)
      : fetch(url)
          .then((r) => r.arrayBuffer())
          .then((b) => c.decodeAudioData(b))
          .then((buf) => {
            const d = buf.getChannelData(0);
            const fr = Math.floor(buf.sampleRate * 0.02);
            const rms: number[] = [];
            let peak = 0;
            for (let i = 0; i + fr <= d.length; i += fr) {
              let sum = 0;
              for (let j = i; j < i + fr; j++) {
                sum += d[j] * d[j];
                peak = Math.max(peak, Math.abs(d[j]));
              }
              rms.push(Math.sqrt(sum / fr));
            }
            rms.sort((a, b) => b - a);
            const top = rms.slice(0, Math.max(1, Math.ceil(rms.length * 0.3)));
            const loudDb = 20 * Math.log10(top.reduce((a, b) => a + b, 0) / top.length || 1e-4);
            const peakDb = 20 * Math.log10(peak || 1e-4);
            // 리미터가 6dB 넘게 눌러야 할 만큼은 키우지 않는다
            const db = Math.max(-6, Math.min(TARGET_DB - loudDb, 12, -peakDb + 6));
            return 10 ** (db / 20);
          })
          .catch(() => 1);
    gainCache.set(url, p);
  }
  return p;
}

let current: HTMLAudioElement | null = null;
let playId = 0;

interface Playing {
  /** 소리가 나기 시작하면 길이(초), 실패하면 null */
  started: Promise<number | null>;
  ended: Promise<void>;
}

function playUrl(url: string, rate: number, volume = 1): Playing {
  current?.pause();
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  const my = ++playId;
  const a = new Audio();
  a.preservesPitch = true;
  current = a;
  let endedResolve: () => void = () => {};
  const ended = new Promise<void>((r) => (endedResolve = r));
  a.addEventListener("ended", () => endedResolve(), { once: true });
  a.addEventListener("pause", () => endedResolve(), { once: true });
  const started = (async () => {
    const c = audioCtx();
    const g = await Promise.race([gainFor(url), new Promise<number>((r) => setTimeout(() => r(1), 400))]);
    if (my !== playId) return null; // 그사이 다른 소리를 눌렀다
    a.src = url;
    a.playbackRate = rate;
    if (c && limiter) {
      if (c.state === "suspended") await c.resume();
      const gain = c.createGain();
      gain.gain.value = g * volume;
      c.createMediaElementSource(a).connect(gain).connect(limiter);
    } else {
      a.volume = Math.min(1, volume);
    }
    return new Promise<number | null>((resolve) => {
      a.addEventListener("playing", () => resolve(Number.isFinite(a.duration) ? a.duration / rate : 0.8 / rate), { once: true });
      a.addEventListener("error", () => { resolve(null); endedResolve(); }, { once: true });
      a.play().catch(() => { resolve(null); endedResolve(); });
    });
  })();
  return { started, ended };
}

/**
 * 설정의 말하기 속도(0.5~1.2, 기본 0.7)는 합성 음성 기준이다.
 * 녹음은 0.8을 1배로 맞춘다 (기본 0.7이면 녹음은 약 0.88배로 조금 느리게).
 */
const recRate = (rate: number) => Math.min(1.2, Math.max(0.5, rate / 0.8));

const sylKey = (pinyin: string, tone: number) => {
  // 儿化 음절(huār)은 r을 뺀 음절 녹음으로 읽는다
  return parseSyllable(pinyin).plain.replace("ü", "v") + String(tone);
};

/**
 * 단어를 음절 녹음으로 한 음절씩 또박또박 읽는다 (실제 읽는 성조로).
 * 경성은 1성 녹음을 작고 빠르게 붙인다. 녹음이 없는 음절이 있으면 false.
 */
export async function speakSyllables(py: string[], tones: number[], rate = 0.7): Promise<boolean> {
  await loadAudioIndex();
  const parts = py
    .map((p, i) => ({ p, t: tones[i] ?? 0 }))
    .filter(({ p }) => p !== "r")
    .map(({ p, t }) => ({ key: sylKey(p, t || 1), neutral: t === 0 }));
  if (!parts.length || parts.some((x) => !index?.s.has(x.key))) return false;
  const my = playId + 1;
  const r = recRate(rate);
  for (const [i, x] of parts.entries()) {
    if (i > 0 && playId !== my + i - 1) return true; // 다른 소리로 끊김
    const h = playUrl(`/audio/s/${x.key}.mp3`, x.neutral ? r * 1.5 : r, x.neutral ? 0.55 : 1);
    const d = await h.started;
    if (d === null) return i > 0;
    // 음절 녹음 끝의 여운은 건너뛰고 다음 음절으로
    if (i < parts.length - 1) await Promise.race([h.ended, new Promise((res) => setTimeout(res, d * 650))]);
  }
  return true;
}

/** 글자나 단어를 읽는다. 사람 녹음 → (단어) 음절 녹음 이어 읽기 → 합성 음성 순서. 돌려주는 값은 소리 길이(초, 대략). */
export async function speak(text: string, rate = 0.7): Promise<number> {
  await loadAudioIndex();
  const url = recordingUrl(text);
  if (url) {
    const d = await playUrl(url, recRate(rate)).started;
    if (d !== null) return d;
  }
  if ([...text].length > 1) {
    const w = (await loadLite()).wordMap.get(text);
    if (w && (await speakSyllables(w.py, w.spoken, rate))) return w.py.length * 0.7;
  }
  return tts(text, rate);
}

/** 음절 하나를 정해진 성조로 읽는다 (예: "mā" 또는 "ma", 1). 녹음이 없으면 null. */
export async function playSyllable(pinyin: string, tone?: number, rate = 1): Promise<number | null> {
  await loadAudioIndex();
  const key = tone === undefined ? toNumbered(pinyin) : sylKey(pinyin, tone);
  if (!index?.s.has(key)) return null;
  return playUrl(`/audio/s/${key}.mp3`, rate).started;
}

export function syllableHasRecording(pinyin: string, tone: number): boolean {
  return !!index?.s.has(sylKey(pinyin, tone));
}
