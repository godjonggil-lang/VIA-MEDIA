import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // 크기별 변환을 끈다: 수집 봇이 모든 크기를 받아가 Vercel 변환 한도(30일 5,000회)를 대부분 썼음
    unoptimized: true,
    // unoptimized 여도 Vercel 의 /_next/image 는 계속 변환하므로, 허용 목록을 비워 예전 주소도 막는다
    localPatterns: [],
    remotePatterns: [],
  },
}

export default nextConfig
