import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { RegisterServiceWorker } from "@/components/Pwa";
import { SettingsProvider } from "@/components/settings";
import "./globals.css";

export const metadata: Metadata = {
  title: "간체자 한걸음 · 한국인을 위한 간체자·단어 학습",
  description: "자주 쓰는 간체자와 단어를 한국식 한자, 한글 발음, 성조 색으로 배우는 학습 앱",
  applicationName: "간체자 한걸음",
  appleWebApp: { capable: true, title: "간체자", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#b42318",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <RegisterServiceWorker />
        <SettingsProvider>
          <Nav />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</main>
          <footer className="border-t border-line py-6 text-center text-xs text-ink-3">
            <p>
              데이터 출처: HSK 3.0 목록, Unicode Unihan, libhangul 한자 사전, wordfreq, CC-CEDICT, audio-cmn 녹음, Make Me a Hanzi ·{" "}
              <Link href="/about" className="underline">
                출처와 라이선스
              </Link>
            </p>
          </footer>
        </SettingsProvider>
      </body>
    </html>
  );
}
