import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    // 운영실은 크롤러 차단 헤더(메타와 이중 방어).
    const noindex = [
      { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
    ]
    return [
      { source: '/vote', headers: noindex },
      { source: '/vote/:path*', headers: noindex },
    ]
  },
};

export default nextConfig;
