import type { Metadata } from 'next'

// 운영실은 검색엔진/크롤러에 절대 노출되지 않도록 noindex 처리.
export const metadata: Metadata = {
  title: '운영실 · Upusium',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
}

export default function VoteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
