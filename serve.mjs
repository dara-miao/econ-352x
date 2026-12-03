import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'dist')
const port = Number(process.env.PORT || 43123)
const host = process.env.HOST || '0.0.0.0'

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.md': 'text/markdown; charset=utf-8',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
}

if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.error('dist/index.html is missing. Run npm run build first.')
  process.exit(1)
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost')
  let pathname = decodeURIComponent(url.pathname)
  if (pathname.endsWith('/')) pathname += 'index.html'
  const file = path.normalize(path.join(root, pathname))
  if (!file.startsWith(root)) {
    res.writeHead(403)
    res.end('forbidden')
    return
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      if (!path.extname(pathname)) {
        const html = fs.readFileSync(path.join(root, 'index.html'))
        res.writeHead(200, { 'content-type': types['.html'] })
        res.end(html)
        return
      }
      res.writeHead(404)
      res.end('not found')
      return
    }
    const ext = path.extname(file).toLowerCase()
    res.writeHead(200, {
      'content-type': types[ext] || 'application/octet-stream',
      'cache-control': 'no-cache',
    })
    res.end(data)
  })
})

server.listen(port, host, () => {
  console.log(`ECON 352X study site  http://127.0.0.1:${port}`)
})
