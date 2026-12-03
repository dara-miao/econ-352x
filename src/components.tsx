import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { Check, Search } from 'lucide-react'
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { course, finalItems } from './lib/course'
import { useProgress } from './lib/progress'
import type { Route } from './lib/router'
import { go } from './lib/router'
import { cn } from './lib/utils'

const NAV = [
  ['#/', 'Desk'],
  ['#/roadmap', 'Roadmap'],
  ['#/notes', 'Notes'],
  ['#/formulas', 'Formulas'],
  ['#/exam', 'Exam'],
  ['#/library', 'Library'],
]

export function Shell({ route, children }: { route: Route; children: React.ReactNode }) {
  const active = route.name === 'note' ? 'notes' : route.name === 'doc' ? 'library' : route.name
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line/80 bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
          <a href="#/" className="font-serif text-xl tracking-tight text-cardinal">
            352X
          </a>
          <nav className="flex flex-1 flex-wrap gap-1 text-sm">
            {NAV.map(([href, label]) => {
              const name = href === '#/' ? 'home' : href.slice(2)
              const on = active === name
              return (
                <a
                  key={href}
                  href={href}
                  className={cn(
                    'shrink-0 rounded-full px-3 py-1',
                    on ? 'bg-ink text-paper' : 'text-muted hover:bg-white',
                  )}
                >
                  {label}
                </a>
              )
            })}
          </nav>
          <form
            className="relative w-full sm:w-56"
            onSubmit={(event) => {
              event.preventDefault()
              const data = new FormData(event.currentTarget)
              go(`#/search/${encodeURIComponent(String(data.get('q') || ''))}`)
            }}
          >
            <Search className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 text-muted" />
            <input
              name="q"
              defaultValue={route.name === 'search' ? route.q : ''}
              placeholder="Search the course"
              aria-label="Search the course"
              className="w-full rounded-full border border-line bg-card py-1.5 pr-3 pl-8 text-sm outline-none focus:border-gold"
            />
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  )
}

export function Box({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <CheckboxPrimitive.Root
      checked={checked}
      onCheckedChange={onChange}
      aria-label={label}
      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-gold bg-card data-[state=checked]:border-cardinal data-[state=checked]:bg-cardinal"
    >
      <CheckboxPrimitive.Indicator>
        <Check className="h-3.5 w-3.5 text-paper" strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export function Markdown({ text }: { text: string }) {
  return (
    <div className="prose-note text-[1.02rem] text-ink">
      <ReactMarkdown>{text}</ReactMarkdown>
    </div>
  )
}

export function Priority({ value }: { value: string }) {
  const styles =
    value === 'exam'
      ? 'bg-cardinal text-paper'
      : value === 'low'
        ? 'bg-line text-muted'
        : 'bg-flag text-gold'
  const label = value === 'exam' ? 'On the final' : value === 'low' ? 'Lower priority' : 'Course'
  return <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold tracking-wide', styles)}>{label}</span>
}

export function ProgressLine() {
  const { checks } = useProgress()
  const items = finalItems()
  const done = items.filter((item) => checks[item.id]).length
  const pct = items.length ? Math.round((done / items.length) * 100) : 0
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm text-muted">
        <span>
          {done} of {items.length} final-roadmap items checked
        </span>
        <span>{pct}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full bg-cardinal" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function MaterialsBanner() {
  if (course.documentsPresent === course.documentsExpected) return null
  return (
    <p className="rounded-xl border border-line bg-flag/70 px-4 py-3 text-sm leading-relaxed text-ink">
      {course.documentsPresent} of {course.documentsExpected} course files are in this build. The lecture notes that
      could be recovered are searchable. Slide and problem-set links open the viewer, which stays empty until those
      files are added and the site is rebuilt.
    </p>
  )
}

export function QueryField({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial)
  return (
    <form
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        go(`#/search/${encodeURIComponent(value.trim())}`)
      }}
    >
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Try velocity, multiplier, deficit, Taylor"
        aria-label="Search query"
        className="w-full rounded-xl border border-line bg-card px-3 py-2 outline-none focus:border-gold"
      />
      <button type="submit" className="rounded-xl bg-cardinal px-4 py-2 text-sm font-semibold text-paper">
        Search
      </button>
    </form>
  )
}
