import Image from 'next/image'
import type { Category } from '@/lib/config'
import CategoryTag from './CategoryTag'

type Props = {
  title: string
  url: string // 한글 원문
  enUrl?: string | null // 영문판 (있을 때만 EN 버튼)
  enTitle?: string | null // 영문판 제목 (EN 모드에서 표시)
  image: string | null // 이미 프록시 경로로 변환된 주소
  tag?: Category // 한 게시물 안에 뉴스·칼럼이 섞일 때만 카드마다 표시
  first?: boolean // 맨 위 게시물: 우선순위 높임
}

// 모든 화면에서 가로형(왼쪽 사진 + 오른쪽 제목). PC 에서는 사진만 조금 키운다.
// 제목 링크를 카드 전체로 늘려 카드 어디를 눌러도 원문으로 간다.
// KO 모드: 한글 제목 → 한글 원문. EN 모드(html[data-lang=en]): 영문판이 있으면 영문 제목 → 영문 글,
// 없으면 한글 제목 그대로 + 'Korean only'.
export default function ArticleCard({ title, url, enUrl, enTitle, image, tag, first }: Props) {
  const pill = 'relative z-10 rounded px-1.5 py-0.5 text-[11px] font-bold leading-none'
  const stretched = 'outline-none after:absolute after:inset-0 group-hover:underline decoration-point underline-offset-2'
  return (
    <div className="group relative flex items-center gap-3 sm:gap-4 p-2 sm:p-2.5 h-full rounded-lg border border-navy/10 bg-white shadow-[0_1px_3px_rgba(13,13,77,0.06)] overflow-hidden transition-colors hover:border-point has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-point">
      <div className="relative aspect-video w-28 sm:w-40 shrink-0 overflow-hidden rounded bg-navy/5">
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 640px) 160px, 112px"
            className="object-cover"
            loading="eager" // 상단 게시물은 첫 화면에 보이므로 지연 로딩하지 않음
            fetchPriority={first ? 'high' : 'auto'}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-navy text-[11px] font-semibold tracking-wide text-white/70">
            DEFENSE TODAY
          </div>
        )}
      </div>
      <div className="min-w-0">
        {tag && <CategoryTag category={tag} className="mb-1" />}
        <h3 className="text-[15px] sm:text-base leading-[1.35] font-semibold text-navy line-clamp-3">
          <a href={url} target="_blank" rel="noopener noreferrer" lang="ko" className={`${stretched} ${enUrl ? 'en:hidden' : ''}`}>
            {title}
          </a>
          {enUrl && (
            <a href={enUrl} target="_blank" rel="noopener noreferrer" lang="en" className={`${stretched} hidden en:inline`}>
              {enTitle || title}
            </a>
          )}
        </h3>
        <div className="mt-1.5 flex items-center gap-1.5">
          <a href={url} target="_blank" rel="noopener noreferrer" className={`${pill} border border-navy/25 text-navy hover:bg-navy/5`}>
            한글
          </a>
          {enUrl ? (
            <a
              href={enUrl}
              target="_blank"
              rel="noopener noreferrer"
              lang="en"
              aria-label={`English version: ${enTitle || title}`}
              className={`${pill} bg-navy text-white hover:bg-navy/85`}
            >
              EN
            </a>
          ) : (
            <span lang="en" className="hidden en:inline text-[11px] font-medium text-body-dark">
              Korean only
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
