"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "홈" },
  { href: "/study", label: "배우기" },
  { href: "/review", label: "복습" },
  { href: "/tones", label: "성조 훈련" },
  { href: "/chars", label: "글자" },
  { href: "/words", label: "단어" },
  { href: "/collections", label: "한자 모음" },
  { href: "/tricky", label: "헷갈리는 간체자" },
  { href: "/guide", label: "기초 가이드" },
  { href: "/settings", label: "설정" },
];

export function Nav() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-2">
        <Link href="/" className="flex shrink-0 items-baseline gap-1.5 font-bold">
          <span className="hanzi text-xl text-accent" lang="zh-CN">
            简
          </span>
          <span className="text-sm">간체자 한걸음</span>
        </Link>
        <nav className="-mx-1 flex gap-1 overflow-x-auto text-sm [scrollbar-width:none]">
          {ITEMS.map((it) => {
            const active = it.href === "/" ? path === "/" : path.startsWith(it.href);
            return (
              <Link
                key={it.href}
                href={it.href}
                className={`shrink-0 rounded-full px-3 py-1.5 ${active ? "bg-ink text-paper" : "text-ink-2 hover:bg-line/60"}`}
              >
                {it.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
