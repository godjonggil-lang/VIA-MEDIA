'use client'

import { useSyncExternalStore } from 'react'

type Lang = 'ko' | 'en'

// 현재 언어는 <html data-lang> 이 기준이다. 바꾸면 CSS(en: 변형)가 제목·링크를 바꿔 보여준다.
// 선택은 이 브라우저에 기억한다 (layout.tsx 의 인라인 스크립트가 첫 화면 전에 적용).
const listeners = new Set<() => void>()
const read = (): Lang => (document.documentElement.dataset.lang === 'en' ? 'en' : 'ko')

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

function setLang(next: Lang) {
  const html = document.documentElement
  if (next === 'en') html.setAttribute('data-lang', 'en')
  else html.removeAttribute('data-lang')
  html.setAttribute('lang', next)
  try {
    localStorage.setItem('lang', next)
  } catch {
    // 저장이 막혀 있어도 이번 화면에서는 전환된다
  }
  listeners.forEach((cb) => cb())
}

export default function LangToggle() {
  const lang = useSyncExternalStore(subscribe, read, () => 'ko' as Lang)

  const btn = (l: Lang, label: string) => (
    <button
      type="button"
      onClick={() => setLang(l)}
      aria-pressed={lang === l}
      className={`px-2 py-0.5 text-xs font-bold transition-colors ${lang === l ? 'bg-news text-navy' : 'text-white/70 hover:text-white'}`}
    >
      {label}
    </button>
  )

  return (
    <div role="group" aria-label="언어 Language" className="flex shrink-0 overflow-hidden rounded border border-white/30">
      {btn('ko', 'KO')}
      {btn('en', 'EN')}
    </div>
  )
}
