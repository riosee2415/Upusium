import type { MetadataRoute } from 'next'

// 운영실(/vote)과 API는 크롤링 금지. 공개 신청 페이지만 허용.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/vote', '/api/'],
    },
  }
}
