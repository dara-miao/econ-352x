import { useEffect, useState } from 'react'

export type Route =
  | { name: 'home' }
  | { name: 'roadmap'; item?: string }
  | { name: 'notes' }
  | { name: 'note'; id: string; section?: string }
  | { name: 'formulas'; id?: string }
  | { name: 'exam' }
  | { name: 'library' }
  | { name: 'search'; q: string }
  | { name: 'doc'; docId: string; page: number }

export function parseHash(hash: string): Route {
  const raw = (hash || '#/').replace(/^#/, '')
  const bare = raw.match(/^([A-Za-z][A-Za-z0-9-]*)\/p(\d+)$/)
  if (bare) return { name: 'doc', docId: bare[1].toLowerCase(), page: Number(bare[2]) }
  const path = raw.startsWith('/') ? raw : `/${raw}`
  const [pathname, query = ''] = path.split('?')
  const parts = pathname.split('/').filter(Boolean)
  const params = new URLSearchParams(query)
  const head = parts[0]
  if (!head) return { name: 'home' }
  if (head === 'roadmap') return { name: 'roadmap', item: parts[1] }
  if (head === 'notes' && parts[1]) return { name: 'note', id: parts[1], section: parts[2] }
  if (head === 'notes') return { name: 'notes' }
  if (head === 'formulas') return { name: 'formulas', id: parts[1] }
  if (head === 'exam') return { name: 'exam' }
  if (head === 'library') return { name: 'library' }
  if (head === 'search') {
    const q = parts[1] ? decodeURIComponent(parts.slice(1).join('/')) : params.get('q') || ''
    return { name: 'search', q }
  }
  if (head === 'doc' && parts[1]) return { name: 'doc', docId: parts[1], page: Number(parts[2] || 1) }
  return { name: 'home' }
}

export function useHash() {
  const [hash, setHash] = useState(() => window.location.hash || '#/')
  useEffect(() => {
    const onChange = () => setHash(window.location.hash || '#/')
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

export function go(hash: string) {
  const next = hash.startsWith('#') ? hash : `#${hash}`
  if (window.location.hash === next) {
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    return
  }
  window.location.hash = next
}
