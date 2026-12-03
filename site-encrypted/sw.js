const PASSTHROUGH = new Set([
  '',
  'index.html',
  'sw.js',
  'unlock.js',
  'crypto.json',
  '.nojekyll',
  'vault/verify.bin',
])

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
}

let cryptoKey = null
const authorized = new Set()

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('message', (event) => {
  const data = event.data || {}
  if (data.type === 'skip-waiting') {
    self.skipWaiting()
    return
  }
  if (data.type === 'forget-if-alone') {
    event.waitUntil((async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      if (windows.length <= 1) {
        cryptoKey = null
        authorized.clear()
      }
    })())
    return
  }
  if (data.type !== 'key' || !data.key) return
  const raw = new Uint8Array(data.key)
  crypto.subtle
    .importKey('raw', raw, 'AES-GCM', false, ['decrypt'])
    .then((key) => {
      cryptoKey = key
      if (event.source?.id) authorized.add(event.source.id)
      event.ports[0]?.postMessage({ ok: true })
    })
    .catch(() => {
      event.ports[0]?.postMessage({ ok: false })
    })
})

function relativePath(url) {
  const scopePath = new URL(self.registration.scope).pathname
  if (url.origin !== self.location.origin || !url.pathname.startsWith(scopePath)) return null
  let rel = url.pathname.slice(scopePath.length)
  if (rel.endsWith('/')) rel = rel.slice(0, -1)
  try {
    rel = decodeURIComponent(rel)
  } catch {
    return null
  }
  return rel
}

function contentType(rel) {
  const dot = rel.lastIndexOf('.')
  const ext = dot === -1 ? '' : rel.slice(dot).toLowerCase()
  return TYPES[ext] || 'application/octet-stream'
}

async function canDecrypt(event) {
  if (!cryptoKey) return false
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
  const open = new Set(windows.map((client) => client.id))
  if (event.clientId) open.add(event.clientId)
  for (const id of authorized) {
    if (!open.has(id)) authorized.delete(id)
  }
  if (event.clientId && cryptoKey && authorized.has(event.clientId)) return true
  if (!cryptoKey || authorized.size === 0) return false
  if (event.request.mode === 'navigate' || event.request.destination === 'document') return false
  return true
}

async function decrypted(request, rel) {
  const network = await fetch(request.url, { cache: 'no-store', credentials: 'same-origin' })
  if (!network.ok) return network
  const bytes = new Uint8Array(await network.arrayBuffer())
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: bytes.subarray(0, 12) },
    cryptoKey,
    bytes.subarray(12),
  )
  return new Response(plain, {
    status: 200,
    headers: {
      'Content-Type': contentType(rel),
      'Content-Length': String(plain.byteLength),
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const rel = relativePath(new URL(request.url))
  if (rel == null || PASSTHROUGH.has(rel)) return
  event.respondWith(
    canDecrypt(event).then((allowed) => {
      if (!allowed) return fetch(request)
      return decrypted(request, rel)
    }),
  )
})
