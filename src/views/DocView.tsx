import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Markdown } from '../components'
import { assetUrl, docById, itemsCiting } from '../lib/course'
import { go } from '../lib/router'

export function DocView({ docId, page }: { docId: string; page: number }) {
  const doc = docById(docId)
  if (!doc) {
    return <p className="text-muted">No document with id “{docId}”.</p>
  }
  const related = itemsCiting(doc.id)
  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-gold uppercase">{doc.kind}</p>
          <h1 className="font-serif text-3xl">{doc.title}</h1>
          <p className="text-sm text-muted">{doc.filename}</p>
        </div>
        <div className="flex gap-3 text-sm">
          {doc.download && (
            <a href={doc.download} download className="font-semibold text-moss">
              Download original
            </a>
          )}
          {doc.pdf && doc.pdf !== doc.download && (
            <a href={doc.pdf} download className="font-semibold text-moss">
              Download PDF
            </a>
          )}
        </div>
      </header>
      {doc.markdown ? (
        <article className="rounded-2xl border border-line bg-card p-5">
          <Markdown text={doc.markdown} />
        </article>
      ) : doc.present && doc.pdf ? (
        <PdfFrame file={doc.pdf} page={page} pageCount={doc.pageCount} docId={doc.id} />
      ) : (
        <div className="rounded-2xl border border-dashed border-gold bg-flag/40 p-5">
          <p className="font-serif text-2xl">Page {page} is not available.</p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed">
            {doc.filename} was not in the workspace when this site was built, so the page cannot be opened.
            The link still points at page {page}. Add the file and rebuild to fill this viewer.
          </p>
        </div>
      )}
      {related.length > 0 && (
        <section>
          <h2 className="font-serif text-xl">Roadmap items that point here</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {related.map((item) => (
              <li key={item.id}>
                <a href={`#/roadmap/${item.id}`} className="font-semibold text-cardinal hover:underline">
                  {item.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function PdfFrame({ file, page, pageCount, docId }: { file: string; page: number; pageCount: number; docId: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [width, setWidth] = useState(900)
  const safePage = Math.min(Math.max(1, page || 1), Math.max(pageCount, 1))

  useEffect(() => {
    const node = canvasRef.current?.parentElement
    if (!node) return
    const apply = () => setWidth(node.clientWidth)
    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let cancelled = false
    const canvas = canvasRef.current
    if (!canvas) return
    setError(null)
    ;(async () => {
      const pdfjs = await import('pdfjs-dist')
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.mjs', window.location.href).href
      const task = pdfjs.getDocument({ url: assetUrl(file) })
      const pdf = await task.promise
      if (cancelled) return
      const pdfPage = await pdf.getPage(safePage)
      const base = pdfPage.getViewport({ scale: 1 })
      const scale = Math.min(Math.max((width - 8) / base.width, 0.6), 2)
      const viewport = pdfPage.getViewport({ scale })
      const context = canvas.getContext('2d')
      if (!context) return
      canvas.width = viewport.width
      canvas.height = viewport.height
      await pdfPage.render({ canvas, viewport }).promise
    })().catch((reason: unknown) => {
      if (!cancelled) setError(reason instanceof Error ? reason.message : 'Could not render this page.')
    })
    return () => {
      cancelled = true
    }
  }, [file, safePage, width])

  function move(next: number) {
    const target = Math.min(Math.max(1, next), pageCount)
    go(`#${docId}/p${target}`)
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => move(safePage - 1)} className="rounded-full border border-line bg-card p-2" aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <form
          className="flex items-center gap-2 text-sm"
          onSubmit={(event) => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            move(Number(data.get('page')))
          }}
        >
          <label htmlFor="page">Page</label>
          <input
            id="page"
            name="page"
            key={safePage}
            defaultValue={safePage}
            inputMode="numeric"
            className="w-16 rounded-lg border border-line bg-card px-2 py-1"
          />
          <span className="text-muted">of {pageCount}</span>
        </form>
        <button type="button" onClick={() => move(safePage + 1)} className="rounded-full border border-line bg-card p-2" aria-label="Next page">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      {error && <p className="text-sm text-cardinal">{error}</p>}
      <div className="overflow-auto rounded-2xl border border-line bg-white">
        <canvas ref={canvasRef} className="mx-auto max-w-full" />
      </div>
    </div>
  )
}
