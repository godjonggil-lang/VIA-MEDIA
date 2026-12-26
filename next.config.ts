import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // 크기별 변환을 끈다: 수집 봇이 모든 크기를 받아가 Vercel 변환 한도(30일 5,000회)를 대부분 썼음
    unoptimized: true,
    // 기사 이미지는 전부 /api/image 프록시를 거친다 (src 쿼리는 프록시가 허용 도메인으로 검사)
    localPatterns: [{ pathname: '/api/image' }],
    remotePatterns: [],
  },
}

export default nextConfig
