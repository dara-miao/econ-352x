import { Box } from '../components'
import { course, noteHref, slideHref } from '../lib/course'
import { useProgress } from '../lib/progress'
import type { SourceRef } from '../types'

function Sources({ sources, slide }: { sources: SourceRef[]; slide?: { docId: string; page: number; label: string } }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {sources.map((source) => (
        <a key={source.label} href={noteHref(source.noteId, source.section)} className="text-xs font-semibold text-moss hover:underline">
          {source.label}
        </a>
      ))}
      {slide && (
        <a href={slideHref(slide.docId, slide.page)} className="text-xs font-semibold text-cardinal hover:underline">
          {slide.label}
        </a>
      )}
    </div>
  )
}

export function Formulas({ focus }: { focus?: string }) {
  const { checked, toggle } = useProgress()
  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold tracking-[0.14em] text-gold uppercase">One sheet, handwritten</p>
        <h1 className="font-serif text-4xl">Formulas from the notes</h1>
        <p className="mt-2 max-w-3xl text-muted">
          Every expression below is copied from a slide or a lecture note, and each one links to that page.
          The written announcement allows one two-sided self-written formula sheet. Check an item once it is on your sheet.
        </p>
      </header>
      <div className="grid gap-3">
        {course.formulas.map((formula) => (
          <article id={formula.id} key={formula.id} className="rounded-2xl border border-line bg-card p-4">
            <div className="flex gap-3">
              <Box
                checked={checked(`formula:${formula.id}`)}
                onChange={() => toggle(`formula:${formula.id}`)}
                label={`On my sheet: ${formula.name}`}
              />
              <div>
                <h2 className="font-semibold">{formula.name}</h2>
                <p className="formula mt-1 text-2xl text-cardinal">{formula.expression}</p>
                <p className="mt-2 text-sm leading-relaxed">{formula.meaning}</p>
                <Sources sources={formula.sources} slide={formula.slide} />
              </div>
            </div>
            {focus === formula.id && <span className="sr-only">Selected</span>}
          </article>
        ))}
      </div>
      {course.unsettledFormulas.length > 0 && <section className="space-y-3">
        <h2 className="font-serif text-3xl">Asked for, and not written down</h2>
        <p className="max-w-3xl text-sm text-muted">
          She assigned these. The recording and the slides that are in this build do not state the expression.
        </p>
        {course.unsettledFormulas.map((item) => (
          <article id={item.id} key={item.id} className="rounded-2xl border border-dashed border-gold bg-flag/40 p-4">
            <h3 className="font-serif text-xl">{item.name}</h3>
            <p className="mt-2 text-sm">{item.ask}</p>
            <p className="mt-2 text-sm text-muted">{item.why}</p>
            <Sources sources={item.sources} slide={item.slide} />
          </article>
        ))}
      </section>}
    </div>
  )
}
