import { Markdown, Priority } from '../components'
import { course, formatDate, noteById } from '../lib/course'
import { useState } from 'react'

export function NotesIndex() {
  const [filter, setFilter] = useState<'all' | 'exam' | 'low'>('all')
  const notes = course.notes.filter((note) => (filter === 'all' ? true : note.priority === filter))
  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold tracking-[0.14em] text-gold uppercase">Lecture notes</p>
        <h1 className="font-serif text-4xl">Class notes, in order</h1>
        <p className="mt-2 max-w-3xl text-muted">
          Sorted by the date line at the top of each note. Group presentations, the China practice run, and the office-hour
          conversation stay in the set and are marked lower priority.
        </p>
      </header>
      <div className="flex gap-2 text-sm">
        {(
          [
            ['all', 'All'],
            ['exam', 'On the final'],
            ['low', 'Lower priority'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={filter === id ? 'rounded-full bg-ink px-3 py-1 text-paper' : 'rounded-full border border-line px-3 py-1'}
          >
            {label}
          </button>
        ))}
      </div>
      <ol className="space-y-3">
        {notes.map((note) => (
          <li key={note.id}>
            <a href={`#/notes/${note.id}`} className="block rounded-2xl border border-line bg-card p-4 hover:border-cardinal">
              <div className="flex flex-wrap items-center gap-2">
                <Priority value={note.priority} />
                <span className="text-sm text-muted">{formatDate(note.date)}</span>
              </div>
              <h2 className="mt-2 font-serif text-2xl">{note.title}</h2>
              <p className="mt-1 text-sm text-muted">{note.priorityLabel}</p>
            </a>
          </li>
        ))}
      </ol>
      {course.missingNotes.length > 0 && (
        <section className="rounded-2xl border border-dashed border-line p-4">
          <h2 className="font-serif text-2xl">Notes named for this course that were not recovered</h2>
          <ul className="mt-2 space-y-1 text-sm text-muted">
            {course.missingNotes.map((note) => (
              <li key={note.id}>
                {note.title} <span className="text-ink/70">({note.filename})</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

export function NotePage({ id, section }: { id: string; section?: string }) {
  const note = noteById(id)
  if (!note) {
    return (
      <p className="text-muted">
        No note with that id. <a href="#/notes" className="text-cardinal">Back to the list.</a>
      </p>
    )
  }
  return (
    <article className="grid gap-8 lg:grid-cols-[16rem_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <a href="#/notes" className="text-sm font-semibold text-cardinal">All notes</a>
        <p className="mt-3 text-sm text-muted">{formatDate(note.date)}</p>
        <div className="mt-2">
          <Priority value={note.priority} />
        </div>
        <p className="mt-3 text-sm text-muted">{note.priorityLabel}</p>
        <ol className="mt-4 space-y-1 text-sm">
          {note.sections.map((part) => (
            <li key={part.id}>
              <a
                href={`#/notes/${note.id}/${part.id}`}
                className={section === part.id ? 'font-semibold text-cardinal' : 'text-ink hover:text-cardinal'}
              >
                {part.heading}
              </a>
            </li>
          ))}
        </ol>
        <a href={note.download} download className="mt-4 inline-block text-sm font-semibold text-moss">
          Download markdown
        </a>
      </aside>
      <div className="space-y-8">
        {note.sections.map((part) => (
          <section key={part.id} id={part.id} className={section === part.id ? 'rounded-xl ring-2 ring-cardinal/30' : ''}>
            {part.id !== 'overview' && <h2 className="mb-2 font-serif text-2xl">{part.heading}</h2>}
            <Markdown text={part.markdown} />
          </section>
        ))}
      </div>
    </article>
  )
}
