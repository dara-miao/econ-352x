import { Markdown } from '../components'
import { course } from '../lib/course'

export function ExamPage() {
  const { exam } = course
  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold tracking-[0.14em] text-gold uppercase">{exam.school}</p>
        <h1 className="font-serif text-4xl">{exam.course}</h1>
        <p className="mt-2 text-lg">{exam.professor} · {exam.term}</p>
        <p className="mt-1 font-serif text-2xl text-cardinal">{exam.when}</p>
        <p className="mt-2 text-muted">{exam.weight}. Source: {exam.weightSource}.</p>
      </header>

      <section className="rounded-2xl border border-gold bg-flag/50 p-4">
        <h2 className="font-serif text-2xl">Article credit — verify with the professor</h2>
        <p className="mt-2 text-sm leading-relaxed">{exam.article.text}</p>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        {exam.brief.map((row) => (
          <article key={row.label} className="rounded-2xl border border-line bg-card p-4">
            <h2 className="font-serif text-xl">{row.label}</h2>
            <p className="mt-2 text-sm leading-relaxed">{row.detail}</p>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border border-line bg-card p-4">
        <h2 className="font-serif text-2xl">Instructor announcements</h2>
        {course.announcementMarkdown ? (
          <div className="mt-3">
            <Markdown text={course.announcementMarkdown} />
          </div>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-muted">
            announcements.md was not in the workspace, so this page cannot quote it. The logistics above combine the
            exam brief used to build the site with what December 1 and December 3 notes say. The roadmap follows the
            spoken topic list from those two classes, which is the list she told the room to study.
          </p>
        )}
      </section>
    </div>
  )
}
