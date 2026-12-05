"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import type { HangulStyle } from "@/lib/pinyin";

/**
 * 발음 표시 단계
 * 1: 한글만  2: 한글 + 병음  3: 병음 (한글은 눌러서 보기)  4: 병음만
 * "auto": 글자별 숙련도에 따라 자동
 */
export type PronStage = 1 | 2 | 3 | 4;

export interface Settings {
  stage: PronStage | "auto";
  hangulStyle: HangulStyle;
  palette: "default" | "colorblind";
  toneMarks: boolean; // 색과 함께 성조 기호(‾ ↗ ⌄ ↘) 표시
  speechRate: number;
}

const DEFAULTS: Settings = {
  stage: "auto",
  hangulStyle: "learner",
  palette: "default",
  toneMarks: false,
  speechRate: 0.7,
};

const KEY = "lc.settings.v1";
const listeners = new Set<() => void>();
let cache: Settings | null = null;
let cacheRaw: string | null = null;

function read(): Settings {
  if (typeof window === "undefined") return DEFAULTS;
  const raw = window.localStorage.getItem(KEY);
  if (raw === cacheRaw && cache) return cache;
  cacheRaw = raw;
  try {
    const saved = raw ? JSON.parse(raw) : {};
    // 예전 기본값(0.8)이 저장된 경우 새 기본값(0.7)으로 (rv: 저장 형식 버전)
    if (!saved.rv && saved.speechRate === 0.8) saved.speechRate = DEFAULTS.speechRate;
    cache = { ...DEFAULTS, ...saved };
  } catch {
    cache = DEFAULTS;
  }
  return cache!;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

const Ctx = createContext<{ settings: Settings; update: (p: Partial<Settings>) => void }>({
  settings: DEFAULTS,
  update: () => {},
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const settings = useSyncExternalStore(subscribe, read, () => DEFAULTS);
  const update = useCallback((p: Partial<Settings>) => {
    window.localStorage.setItem(KEY, JSON.stringify({ ...read(), ...p, rv: 2 }));
    listeners.forEach((l) => l());
  }, []);

  useEffect(() => {
    document.documentElement.dataset.palette = settings.palette;
  }, [settings.palette]);

  return <Ctx.Provider value={{ settings, update }}>{children}</Ctx.Provider>;
}

export const useSettings = () => useContext(Ctx);
