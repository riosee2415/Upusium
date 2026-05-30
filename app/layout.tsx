import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import InteractiveBackdrop from "./_components/InteractiveBackdrop";

const pretendard = localFont({
  src: "./fonts/PretendardVariable.woff2",
  variable: "--font-pretendard",
  display: "swap",
  weight: "45 920",
});

export const metadata: Metadata = {
  title: "Upusium · 다음 시대를 여는 테이블",
  description:
    "AI·AX 시대를 함께 이끌 사람들이 격식 없이 마주 앉는 비공개 테이블. 주기적으로 열리는 Upusium의 참여 신청.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${pretendard.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-bg text-fg antialiased">
        <div className="intro" aria-hidden="true">
          <div className="intro-inner">
            <span className="intro-word">Upusium</span>
            <div className="intro-line" />
          </div>
        </div>
        <InteractiveBackdrop />
        {children}
      </body>
    </html>
  );
}
