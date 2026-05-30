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
  title: "Upusium",
  description:
    "저녁을 함께 나누는 사적인 식탁. 주기적 저녁 모임 Upusium 신청·추첨.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${pretendard.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-bg text-fg antialiased">
        <InteractiveBackdrop />
        {children}
      </body>
    </html>
  );
}
