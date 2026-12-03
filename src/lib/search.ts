import MiniSearch, { type AsPlainObject } from 'minisearch'
import { course } from './course'

export type Hit = {
  id: string
  title: string
  docTitle: string
  docId: string
  page: number | null
  kind: string
  href: string
  text: string
  score: number
  terms: string[]
}

const engine = MiniSearch.loadJS(course.searchIndex as unknown as AsPlainObject, {
  fields: ['title', 'text', 'docTitle'],
  storeFields: ['title', 'docTitle', 'docId', 'page', 'kind', 'href', 'text'],
})

export function searchCourse(query: string): Hit[] {
  const q = query.trim()
  if (q.length < 2) return []
  const results = engine.search(q, {
    prefix: true,
    combineWith: 'AND',
    fuzzy: q.length > 4 ? 0.2 : 0,
    boost: { title: 2.4, docTitle: 1.4 },
  })
  return results.slice(0, 40).map((result) => ({
    id: String(result.id),
    title: String(result.title ?? ''),
    docTitle: String(result.docTitle ?? ''),
    docId: String(result.docId ?? ''),
    page: typeof result.page === 'number' ? result.page : null,
    kind: String(result.kind ?? ''),
    href: String(result.href ?? '#'),
    text: String(result.text ?? ''),
    score: result.score,
    terms: result.terms,
  }))
}

export function snippet(text: string, terms: string[], radius = 90) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return ''
  const lower = clean.toLowerCase()
  let at = -1
  for (const term of terms) {
    const found = lower.indexOf(term.toLowerCase())
    if (found >= 0 && (at < 0 || found < at)) at = found
  }
  if (at < 0) return clean.slice(0, radius * 2)
  const start = Math.max(0, at - radius)
  const end = Math.min(clean.length, at + radius)
  return `${start > 0 ? '…' : ''}${clean.slice(start, end)}${end < clean.length ? '…' : ''}`
}
