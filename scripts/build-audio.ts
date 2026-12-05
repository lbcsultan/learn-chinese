/**
 * 사람이 녹음한 발음 파일을 public/audio 로 복사하고 색인(public/data/audio.json)을 만든다.
 *
 * 원천: audio-cmn (https://github.com/hugolpz/audio-cmn, CC BY-SA)
 *   - 64k/syllabs/cmn-ma1.mp3 : 음절 1,707개 (성조별, 녹음 Chen Wang)
 *   - 64k/hsk/cmn-学生.mp3    : HSK 단어·글자 약 8,600개 (녹음 Yue Tan, SWAC)
 *
 * 먼저 내려받기 (약 130MB, raw/ 는 git에 넣지 않음):
 *   git clone --depth 1 --filter=blob:none --sparse https://github.com/hugolpz/audio-cmn.git raw/audio-cmn
 *   git -C raw/audio-cmn sparse-checkout set 64k/syllabs 64k/hsk
 * 그다음:
 *   node scripts/build-audio.ts
 */
import fs from "node:fs";
import path from "node:path";
import { parseSyllable } from "../lib/pinyin.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "raw", "audio-cmn", "64k");
const OUT = path.join(ROOT, "public", "audio");

if (!fs.existsSync(SRC)) {
  console.error("raw/audio-cmn 이 없습니다. 파일 위쪽 주석의 git clone 명령을 먼저 실행하세요.");
  process.exit(1);
}

const chars: { s: string; py: string; tone: number }[] = JSON.parse(fs.readFileSync(path.join(ROOT, "public/data/chars-lite.json"), "utf8"));
const words: { s: string }[] = JSON.parse(fs.readFileSync(path.join(ROOT, "public/data/words-lite.json"), "utf8"));

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(
  path.join(OUT, "README.txt"),
  [
    "Pronunciation recordings / 발음 녹음",
    "",
    "Source: audio-cmn  https://github.com/hugolpz/audio-cmn",
    "License: CC BY-SA (https://creativecommons.org/licenses/by-sa/4.0/)",
    "- s/  : syllable recordings by Chen Wang (audio-cmn \"syllabs\", 64k)",
    "- w/  : word and character recordings by Yue Tan (SWAC / Shtooka, audio-cmn \"hsk\", 64k)",
    "Compression and file naming by Hugo Lopez (audio-cmn). Files renamed for this app",
    "by scripts/build-audio.ts; audio content is unchanged.",
    "",
  ].join("\n"),
);
fs.mkdirSync(path.join(OUT, "s"), { recursive: true });
fs.mkdirSync(path.join(OUT, "w"), { recursive: true });

// 1) 음절: 표준 음절만 (밑줄로 시작하는 비표준 음절은 제외), 성조 1~4
const syllables: string[] = [];
for (const f of fs.readdirSync(path.join(SRC, "syllabs"))) {
  const m = /^cmn-([a-z]+[1-4])\.mp3$/.exec(f);
  if (!m) continue;
  fs.copyFileSync(path.join(SRC, "syllabs", f), path.join(OUT, "s", `${m[1]}.mp3`));
  syllables.push(m[1]);
}
const sylSet = new Set(syllables);

// 2) 단어·글자 녹음
const hsk = new Set(
  fs
    .readdirSync(path.join(SRC, "hsk"))
    .filter((f) => f.startsWith("cmn-") && f.endsWith(".mp3"))
    .map((f) => f.slice(4, -4)),
);
const wordRec: string[] = [];
const copyWord = (s: string) => {
  if (!hsk.has(s) || wordRec.includes(s)) return false;
  fs.copyFileSync(path.join(SRC, "hsk", `cmn-${s}.mp3`), path.join(OUT, "w", `${s}.mp3`));
  wordRec.push(s);
  return true;
};

// 글자: 성조가 있으면 음절 녹음(성조가 가장 또렷함), 경성이면 글자 녹음
const charRec: Record<string, string> = {};
for (const c of chars) {
  const syl = parseSyllable(c.py);
  const key = syl.plain.replace("ü", "v") + syl.tone;
  if (syl.tone !== 0 && !syl.erhua && sylSet.has(key)) charRec[c.s] = key;
  else if (copyWord(c.s)) charRec[c.s] = "";
}
for (const w of words) if ([...w.s].length > 1) copyWord(w.s);

fs.writeFileSync(path.join(ROOT, "public/data/audio.json"), JSON.stringify({ s: syllables, c: charRec, w: wordRec }));
const charBySyl = Object.values(charRec).filter(Boolean).length;
console.log(`음절 ${syllables.length}개, 글자 ${Object.keys(charRec).length}/${chars.length} (음절 녹음 ${charBySyl}), 단어 ${wordRec.length}/${words.length}`);
