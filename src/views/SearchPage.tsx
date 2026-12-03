import { useMemo } from 'react'
import { QueryField } from '../components'
import { searchCourse, snippet } from '../lib/search'

const suggestions = ['money multiplier', 'velocity', 'deficit', 'Taylor', 'Social Security', 'exchange rate']

function Highlight({ text, terms }: { text: string; terms: string[] }) {
  const keys = terms.map((term) => term.toLowerCase()).filter((term) => term.length > 1)
  if (!keys.length) return <>{text}</>
  const pattern = new RegExp(`(${keys.map(escapeReg).join('|')})`, 'ig')
  const parts = text.split(pattern)
  return (
    <>
      {parts.map((part, index) =>
        keys.includes(part.toLowerCase()) ? (
          <mark key={index}>{part}</mark>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  )
}

function escapeReg(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function SearchPage({ query }: { query: string }) {
  const hits = useMemo(() => searchCourse(query), [query])
  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-semibold tracking-[0.14em] text-gold uppercase">Full text</p>
        <h1 className="font-serif text-4xl">Search</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted">
          Notes are indexed by section. Slide and problem-set pages are indexed when those files are in the build.
          A hit opens that section or that page.
        </p>
      </header>
      <QueryField initial={query} />
      {!query && (
        <div className="flex flex-wrap gap-2">
          {suggestions.map((item) => (
            <a key={item} href={`#/search/${encodeURIComponent(item)}`} className="rounded-full border border-line bg-card px-3 py-1 text-sm">
              {item}
            </a>
          ))}
        </div>
      )}
      {query && (
        <p className="text-sm text-muted">
          {hits.length} hit{hits.length === 1 ? '' : 's'} for “{query}”
        </p>
      )}
      <ul className="space-y-3">
        {hits.map((hit) => (
          <li key={hit.id}>
            <a href={hit.href} className="block rounded-2xl border border-line bg-card p-4 hover:border-cardinal">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-semibold">{hit.docTitle}</h2>
                <span className="text-xs tracking-wide text-muted uppercase">
                  {hit.kind}
                  {hit.page ? ` · page ${hit.page}` : ''}
                </span>
              </div>
              <p className="text-sm text-gold">{hit.title}</p>
              <p className="mt-2 text-sm leading-relaxed">
                <Highlight text={snippet(hit.text, hit.terms)} terms={hit.terms} />
              </p>
            </a>
          </li>
        ))}
      </ul>
      {query && hits.length === 0 && (
        <p className="rounded-xl border border-dashed border-line px-4 py-6 text-sm text-muted">
          Nothing matched. Try a shorter word from the notes, such as multiplier or deficit.
        </p>
      )}
    </div>
  )
}
