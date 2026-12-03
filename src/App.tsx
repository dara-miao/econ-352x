import { useEffect } from 'react'
import { Shell } from './components'
import { parseHash, useHash } from './lib/router'
import { DocView } from './views/DocView'
import { ExamPage } from './views/ExamPage'
import { Formulas } from './views/Formulas'
import { Home } from './views/Home'
import { Library } from './views/Library'
import { NotePage, NotesIndex } from './views/Notes'
import { Roadmap } from './views/Roadmap'
import { SearchPage } from './views/SearchPage'

export default function App() {
  const hash = useHash()
  const route = parseHash(hash)

  useEffect(() => {
    const current = parseHash(hash)
    const focus =
      current.name === 'roadmap'
        ? current.item
        : current.name === 'note'
          ? current.section
          : current.name === 'formulas'
            ? current.id
            : undefined
    if (!focus) {
      window.scrollTo({ top: 0 })
      return
    }
    document.getElementById(focus)?.scrollIntoView({ block: 'start' })
  }, [hash])

  let body = <Home />
  if (route.name === 'roadmap') body = <Roadmap focus={route.item} />
  else if (route.name === 'notes') body = <NotesIndex />
  else if (route.name === 'note') body = <NotePage id={route.id} section={route.section} />
  else if (route.name === 'formulas') body = <Formulas focus={route.id} />
  else if (route.name === 'exam') body = <ExamPage />
  else if (route.name === 'library') body = <Library />
  else if (route.name === 'search') body = <SearchPage query={route.q} />
  else if (route.name === 'doc') body = <DocView docId={route.docId} page={route.page} />

  return <Shell route={route}>{body}</Shell>
}
