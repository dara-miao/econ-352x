import { MaterialsBanner, ProgressLine } from '../components'
import { course, flaggedItems, formatDate, noteById } from '../lib/course'
import { countdown } from '../lib/utils'
import { useEffect, useState } from 'react'

export function Home() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])
  const left = countdown(now)
  const hints = flaggedItems()
  const latest = course.notes[course.notes.length - 1]
  const finalNote = noteById('final-class')

  return (
    <div className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr] lg:items-end">
        <div>
          <p className="text-sm font-semibold tracking-[0.16em] text-gold uppercase">
            USC Marshall · ECON 352X · Fall 2026
          </p>
          <h1 className="mt-2 font-serif text-4xl leading-tight text-ink sm:text-5xl">
            Final exam desk
          </h1>
          <p className="mt-3 max-w-xl text-lg text-muted">
            Prof. Fatemeh Ibrahimi Nazarian. Tuesday, December 15, 2026, 11:00 a.m. to 1:00 p.m. Closed book.
            One formula sheet. Calculator allowed.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-card p-4">
          {left.past ? (
            <p className="font-serif text-2xl">The exam window has started.</p>
          ) : (
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                ['Days', left.days],
                ['Hours', left.hours],
                ['Min', left.minutes],
                ['Sec', left.seconds],
              ].map(([label, value]) => (
                <div key={String(label)}>
                  <div className="font-serif text-3xl text-cardinal">{value}</div>
                  <div className="text-xs tracking-wide text-muted uppercase">{label}</div>
                </div>
              ))}
            </div>
          )}
          <p className="mt-3 text-sm text-muted">About 30–35% of the grade, from the December 3 class.</p>
        </div>
      </section>

      <MaterialsBanner />

      <section className="rounded-2xl border border-cardinal/30 bg-card p-5 shadow-[0_16px_40px_rgba(143,29,29,0.05)]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-cardinal uppercase">Thursday, December 3</p>
            <h2 className="font-serif text-3xl">Professor’s final-class hints</h2>
          </div>
          {finalNote && (
            <a href="#/notes/final-class" className="text-sm font-semibold text-cardinal underline-offset-2 hover:underline">
              Read the full note
            </a>
          )}
        </div>
        <p className="mt-2 max-w-3xl text-sm text-muted">
          These are the items she flagged out loud. Each one is tagged on the roadmap. Where the recording was unclear,
          the formulas page says so instead of filling in a guess.
        </p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {hints.map((item) => (
            <li key={item.id}>
              <a href={`#/roadmap/${item.id}`} className="block rounded-xl border border-line bg-paper px-3 py-2 hover:border-cardinal">
                <span className="font-semibold">{item.title}</span>
                {item.flag && <span className="mt-1 block text-sm text-muted">{item.flag}</span>}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <a href="#/roadmap" className="rounded-2xl border border-line bg-card p-4 hover:border-cardinal">
          <h2 className="font-serif text-2xl">Roadmap</h2>
          <p className="mt-2 text-sm text-muted">
            Business cycles and AD–AS first, then money, the Fed, the multiplier, policy, fiscal, and foreign exchange.
          </p>
          <div className="mt-4">
            <ProgressLine />
          </div>
        </a>
        <a href="#/formulas" className="rounded-2xl border border-line bg-card p-4 hover:border-cardinal">
          <h2 className="font-serif text-2xl">Formula sheet</h2>
          <p className="mt-2 text-sm text-muted">
            MV = PY, the multiplier in both forms, the four deficits, and the relations the notes actually wrote down.
            Check off what you have copied.
          </p>
        </a>
        <a href="#/exam" className="rounded-2xl border border-line bg-card p-4 hover:border-cardinal">
          <h2 className="font-serif text-2xl">Exam rules</h2>
          <p className="mt-2 text-sm text-muted">
            No makeups. About two hours. The article credit is marked “verify with the professor,” not as a settled rule.
          </p>
        </a>
      </section>

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-serif text-2xl">Lecture notes</h2>
          <a href="#/notes" className="text-sm font-semibold text-cardinal">
            All notes
          </a>
        </div>
        <div className="grid gap-2">
          {course.notes.slice().reverse().slice(0, 4).map((note) => (
            <a key={note.id} href={`#/notes/${note.id}`} className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-line bg-card px-4 py-3 hover:border-cardinal">
              <span className="font-semibold">{note.title}</span>
              <span className="text-sm text-muted">{formatDate(note.date)}</span>
            </a>
          ))}
        </div>
        {latest && <p className="mt-2 text-xs text-muted">Newest recovered note: {formatDate(latest.date)}.</p>}
      </section>
    </div>
  )
}
