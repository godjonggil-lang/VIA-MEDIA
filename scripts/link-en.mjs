// 영문 블로그 글을 한글 기사에 연결 (카드에 EN 버튼이 생긴다):
//   npm run en -- <영문 블로그 주소> ...
//   npm run en -- 11197=<영문 블로그 주소>      # 한글 기사 번호를 직접 지정
// 기사 번호를 생략하면 영문 글 본문에 있는 디펜스투데이 원문 링크(idxno)로 짝을 찾는다.
// 빈 주소로 연결을 지우려면: npm run en -- 11197=
import { createHash } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://via-media-ten.vercel.app'
const EN_HOSTS = (process.env.NEXT_PUBLIC_EN_HOSTS ?? 'defensetoday0922.blogspot.com').split(',').map((d) => d.trim().toLowerCase())
const KO_ARTICLE = (idx) => `https://www.defensetoday.kr/news/articleView.html?idxno=${idx}`

const args = process.argv.slice(2)
if (args.length === 0) {
  console.error('사용법: npm run en -- <영문 블로그 주소> [...]  또는  <한글기사번호>=<영문 블로그 주소>')
  process.exit(1)
}

const okEn = (u) => {
  try {
    const url = new URL(u)
    return /^https?:$/.test(url.protocol) && EN_HOSTS.includes(url.hostname.toLowerCase())
  } catch {
    return false
  }
}

async function findIdx(enUrl) {
  const html = await (await fetch(enUrl, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) })).text()
  const ids = [...new Set([...html.matchAll(/defensetoday\.kr\/news\/articleView\.html\?idxno=(\d+)/g)].map((m) => m[1]))]
  const decode = (s) =>
    s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim()
  const og = /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)/i.exec(html)?.[1]
  const title = decode(og || (/<title>([^<]*)/.exec(html)?.[1] ?? ''))
  return { ids, title }
}

const key = process.env.SUPABASE_SERVICE_ROLE_KEY
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, key, { auth: { persistSession: false } })
const dates = new Set()

for (const arg of args) {
  let [idx, enUrl] = arg.includes('=') && /^\d+=/.test(arg) ? [arg.split('=')[0], arg.slice(arg.indexOf('=') + 1)] : [null, arg]
  if (enUrl && !okEn(enUrl)) {
    console.log(`✗ 허용되지 않은 영문 주소: ${enUrl}`)
    continue
  }
  let enTitle = null
  if (enUrl) {
    const { ids, title } = await findIdx(enUrl)
    enTitle = title || null
    if (!idx) {
      if (ids.length !== 1) {
        console.log(`✗ 원문 기사 번호를 하나로 정할 수 없습니다 (${ids.join(', ') || '없음'}): ${enUrl}\n  → 11197=<주소> 처럼 직접 지정해 주세요`)
        continue
      }
      idx = ids[0]
    }
    console.log(`영문: ${title}`)
  }
  const { data: rows, error } = await db
    .from('post_items')
    .update({ en_url: enUrl || null, en_title: enUrl ? enTitle : null })
    .eq('url', KO_ARTICLE(idx))
    .select('title, posts(post_date)')
  if (error) {
    console.log(`✗ 저장 실패 (${idx}): ${error.message}`)
    continue
  }
  if (!rows?.length) {
    console.log(`✗ 홈페이지에 올라간 한글 기사 ${idx} 가 없습니다. 먼저 한글 기사를 올려 주세요.`)
    continue
  }
  for (const r of rows) {
    dates.add(r.posts.post_date)
    console.log(`✓ ${enUrl ? '연결' : '연결 해제'}: [${idx}] ${r.title}`)
  }
}

if (dates.size) {
  const token = createHash('sha256').update(`cardnews-revalidate:${key}`).digest('hex')
  const rv = await fetch(`${SITE}/api/revalidate`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ dates: [...dates] }),
  }).catch((e) => ({ status: e.message }))
  console.log('페이지 갱신:', rv.status)
}
