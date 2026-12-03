import { course, formatDate } from '../lib/course'

const groups = [
  ['final', 'On the final'],
  ['background', 'Background, not the focus'],
  ['assignment', 'Problem sets and the project'],
  ['admin', 'Syllabus, announcements, PAL'],
] as const

export function Library() {
  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold tracking-[0.14em] text-gold uppercase">Every file</p>
        <h1 className="font-serif text-4xl">Library</h1>
        <p className="mt-2 max-w-3xl text-muted">
          {course.documentsPresent} of {course.documentsExpected} uploaded course files are in this build, plus{' '}
          {course.notes.length} recovered lecture notes. Originals stay downloadable. Slide decks open in the viewer.
        </p>
      </header>
      {groups.map(([group, label]) => {
        const docs = course.documents.filter((doc) => doc.group === group)
        return (
          <section key={group}>
            <h2 className="font-serif text-2xl">{label}</h2>
            <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
              {docs.map((doc) => (
                <li key={doc.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <a href={`#${doc.id}/p1`} className="font-semibold hover:text-cardinal">{doc.title}</a>
                    <p className="text-xs text-muted">{doc.filename}</p>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className={doc.present ? 'text-moss' : 'text-cardinal'}>
                      {doc.present ? `${doc.pageCount} page${doc.pageCount === 1 ? '' : 's'}` : 'Not in this build'}
                    </span>
                    {doc.download && (
                      <a href={doc.download} download className="font-semibold text-moss">
                        Download
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      <section>
        <h2 className="font-serif text-2xl">Lecture notes</h2>
        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
          {course.notes.map((note) => (
            <li key={note.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <a href={`#/notes/${note.id}`} className="font-semibold hover:text-cardinal">{note.title}</a>
                <p className="text-xs text-muted">{formatDate(note.date)} · {note.filename}</p>
              </div>
              <a href={note.download} download className="text-sm font-semibold text-moss">Download</a>
            </li>
          ))}
          {course.missingNotes.map((note) => (
            <li key={note.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-muted">
              <div>
                <p className="font-semibold text-ink">{note.title}</p>
                <p className="text-xs">{note.filename}</p>
              </div>
              <span className="text-sm text-cardinal">Not recovered</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
