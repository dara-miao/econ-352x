import { Box, MaterialsBanner, ProgressLine } from '../components'
import { course, docById, noteHref, slideHref } from '../lib/course'
import { useProgress } from '../lib/progress'
import type { ItemLink } from '../types'

function LinkRow({ link }: { link: ItemLink }) {
  if (link.kind === 'note') {
    return (
      <a href={noteHref(link.noteId, link.section)} className="rounded-full bg-paper px-2.5 py-1 text-xs font-semibold text-moss hover:underline">
        {link.label}
      </a>
    )
  }
  const doc = docById(link.docId)
  const missing = !doc?.present
  return (
    <a href={slideHref(link.docId, link.page)} className="rounded-full bg-paper px-2.5 py-1 text-xs font-semibold text-cardinal hover:underline">
      {link.label}
      {missing ? ' · file not in build' : link.page ? ` · p. ${link.page}` : ''}
    </a>
  )
}

export function Roadmap({ focus }: { focus?: string }) {
  const { checked, toggle } = useProgress()
  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold tracking-[0.14em] text-gold uppercase">Learning order</p>
        <h1 className="font-serif text-4xl">Roadmap for December 15</h1>
        <p className="mt-2 max-w-3xl text-muted">
          Prerequisites come first. The spoken study list from December 1 is the backbone, merged with what she flagged
          on December 3. Topics 1–7 stay at the bottom.
        </p>
        <div className="mt-4 max-w-xl">
          <ProgressLine />
        </div>
      </header>
      <MaterialsBanner />
      {course.units.map((unit, index) => (
        <section key={unit.id} className="space-y-3">
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-2xl text-cardinal">{unit.onFinal ? index + 1 : '—'}</span>
            <div>
              <p className="text-xs font-semibold tracking-wide text-gold uppercase">{unit.kicker}</p>
              <h2 className="font-serif text-3xl">{unit.title}</h2>
            </div>
          </div>
          <p className="max-w-3xl text-sm text-muted">{unit.summary}</p>
          <ol className="space-y-3">
            {unit.items.map((item) => {
              const on = checked(item.id)
              return (
                <li id={item.id} key={item.id} className={focus === item.id ? 'rounded-2xl ring-2 ring-cardinal/40' : ''}>
                  <article className="rounded-2xl border border-line bg-card p-4">
                    <div className="flex gap-3">
                      <Box checked={on} onChange={() => toggle(item.id)} label={`Mark “${item.title}” done`} />
                      <div className="min-w-0">
                        <h3 className="font-serif text-xl">{item.title}</h3>
                        {item.flag && (
                          <p className="mt-1 text-sm font-semibold text-cardinal">{item.flag}</p>
                        )}
                        <p className="mt-2 text-sm leading-relaxed text-ink">{item.detail}</p>
                        {item.unsettled && (
                          <p className="mt-2 text-sm text-gold">Not settled from the slides. Nothing was guessed.</p>
                        )}
                        <div className="mt-3 flex flex-wrap gap-2">
                          {item.links.map((link) => (
                            <LinkRow key={`${link.kind}-${link.label}`} link={link} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </article>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </div>
  )
}
