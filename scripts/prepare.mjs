import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import MiniSearch from 'minisearch'
import { documents, missingNotes } from '../content/documents.js'
import { exam } from '../content/exam.js'
import { formulas, unsettledFormulas } from '../content/formulas.js'
import { noteMeta } from '../content/note-meta.js'
import { units } from '../content/roadmap.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const notesDir = path.join(root, 'content', 'notes')
const publicDir = path.join(root, 'public')
const materialsDir = path.join(publicDir, 'materials')
const originalsDir = path.join(materialsDir, 'originals')
const pdfDir = path.join(materialsDir, 'pdf')
const notesOutDir = path.join(materialsDir, 'notes')
const outFile = path.join(root, 'src', 'generated', 'course.json')
const workerSrc = path.join(root, 'node_modules', 'pdfjs-dist', 'build', 'pdf.worker.min.mjs')
const workerDest = path.join(publicDir, 'pdf.worker.min.mjs')

const uploadDirs = ['/agent/uploads', path.join(root, 'incoming')]

function ensure(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return []
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkFiles(full))
    else if (entry.isFile()) out.push(full)
  }
  return out
}

function findUploads() {
  const byName = new Map()
  for (const dir of uploadDirs) {
    for (const file of walkFiles(dir)) {
      byName.set(path.basename(file), file)
    }
  }
  return byName
}

function stripGranola(text) {
  return text
    .split('\n')
    .filter((line) => !/notes\.granola\.ai/i.test(line.trim()))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function parseNote(filename, raw) {
  const text = stripGranola(raw.replace(/^\uFEFF/, ''))
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  const meta = {}
  let body = text
  if (match) {
    body = match[2].trim()
    for (const line of match[1].split('\n')) {
      const kv = line.match(/^([A-Za-z]+):\s*(.*)$/)
      if (kv) meta[kv[1].toLowerCase()] = kv[2].replace(/^"|"$/g, '')
    }
  }
  const sections = []
  const chunks = body.split(/^#{2,3} /m)
  const intro = chunks[0].trim()
  if (intro) sections.push({ id: 'overview', heading: 'Overview', markdown: intro })
  for (const chunk of chunks.slice(1)) {
    const nl = chunk.indexOf('\n')
    const rawHeading = (nl === -1 ? chunk : chunk.slice(0, nl)).trim()
    const idMatch = rawHeading.match(/\{#([a-z0-9-]+)\}\s*$/)
    const heading = rawHeading.replace(/\s*\{#[a-z0-9-]+\}\s*$/, '').trim()
    const id = idMatch ? idMatch[1] : slug(heading)
    const markdown = (nl === -1 ? '' : chunk.slice(nl + 1)).trim()
    sections.push({ id, heading, markdown })
  }
  const h1 = body.match(/^#\s+(.+)$/m)
  if (!meta.title && h1) meta.title = h1[1].trim()
  if (!meta.date) {
    const parsed = parseDateLine(body)
    if (parsed) meta.date = parsed
  }
  return {
    id: meta.id || slug(filename),
    title: meta.title || filename,
    date: meta.date || '1970-01-01',
    time: meta.time || '00:00',
    filename: meta.filename || filename,
    priority: meta.priority || 'course',
    priorityLabel: meta.prioritylabel || '',
    sections,
  }
}

function parseDateLine(text) {
  const match = text.match(/\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun),?\s+(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{2,4})/)
  if (!match) return null
  const months = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 }
  const month = months[match[2].slice(0, 3).toLowerCase()]
  if (!month) return null
  let year = Number(match[3])
  if (year < 100) year += 2000
  return `${year}-${String(month).padStart(2, '0')}-${String(match[1]).padStart(2, '0')}`
}

function slug(value) {
  return value.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function pageCount(pdf) {
  const info = execFileSync('pdfinfo', [pdf], { encoding: 'utf8' })
  const found = info.match(/Pages:\s+(\d+)/)
  return found ? Number(found[1]) : 0
}

function extractPage(pdf, n) {
  return execFileSync('pdftotext', ['-layout', '-f', String(n), '-l', String(n), '-enc', 'UTF-8', pdf, '-'], {
    encoding: 'utf8',
    maxBuffer: 20_000_000,
  })
}

function ocrPage(pdf, n) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'econ352-'))
  try {
    const prefix = path.join(tmp, 'page')
    execFileSync('pdftoppm', ['-f', String(n), '-l', String(n), '-png', '-r', '140', '-singlefile', pdf, prefix], {
      stdio: 'ignore',
    })
    const png = `${prefix}.png`
    if (!fs.existsSync(png)) return ''
    return execFileSync('tesseract', [png, 'stdout', '-l', 'eng', '--psm', '6'], {
      encoding: 'utf8',
      maxBuffer: 20_000_000,
    })
  } catch (error) {
    console.warn(`OCR failed for page ${n}: ${error.message}`)
    return ''
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
}

function convertPptx(pptx, destPdf) {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'econ352-ppt-'))
  try {
    execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', outDir, pptx], {
      stdio: 'ignore',
      timeout: 180_000,
    })
    const produced = fs.readdirSync(outDir).find((name) => name.toLowerCase().endsWith('.pdf'))
    if (!produced) throw new Error(`LibreOffice produced no PDF for ${path.basename(pptx)}`)
    fs.copyFileSync(path.join(outDir, produced), destPdf)
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true })
  }
}

function loadNotes(uploads) {
  const uploaded = []
  for (const [name, file] of uploads) {
    if (!name.endsWith('.md')) continue
    if (name === 'announcements.md' || name === 'announcements_5f16.md') continue
    const note = parseNote(name, fs.readFileSync(file, 'utf8'))
    const meta = noteMeta[name] || {}
    Object.assign(note, meta, { filename: name, fromUpload: true })
    uploaded.push(note)
  }
  const fromDisk = []
  if (!uploaded.length && fs.existsSync(notesDir)) {
    for (const file of fs.readdirSync(notesDir).filter((name) => name.endsWith('.md'))) {
      fromDisk.push(parseNote(file, fs.readFileSync(path.join(notesDir, file), 'utf8')))
    }
  }
  const notes = (uploaded.length ? uploaded : fromDisk).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
  fs.rmSync(notesOutDir, { recursive: true, force: true })
  ensure(notesOutDir)
  for (const note of notes) {
    const rebuilt = rebuildMarkdown(note)
    fs.writeFileSync(path.join(notesOutDir, note.filename), rebuilt)
    note.download = `materials/notes/${note.filename}`
  }
  return notes
}

function rebuildMarkdown(note) {
  const lines = [
    `# ${note.title}`,
    '',
    `Date: ${note.date}`,
    '',
  ]
  for (const section of note.sections) {
    if (section.id === 'overview') {
      lines.push(section.markdown.replace(/^# .+\n+/, ''))
      continue
    }
    lines.push('', `## ${section.heading}`, '', section.markdown)
  }
  return `${stripGranola(lines.join('\n'))}\n`
}

function indexDocument(doc, uploads) {
  const source = uploads.get(doc.filename)
  const record = {
    ...doc,
    present: Boolean(source),
    download: null,
    pdf: null,
    pageCount: 0,
    pages: [],
    markdown: null,
  }
  if (!source) return record
  ensure(originalsDir)
  const originalDest = path.join(originalsDir, doc.filename)
  fs.copyFileSync(source, originalDest)
  record.download = `materials/originals/${doc.filename}`
  const ext = path.extname(doc.filename).toLowerCase()
  if (ext === '.md') {
    record.markdown = stripGranola(fs.readFileSync(source, 'utf8'))
    record.pageCount = 1
    record.pages = [{ page: 1, text: record.markdown, ocr: false }]
    return record
  }
  ensure(pdfDir)
  const pdfName = `${doc.id}.pdf`
  const pdfPath = path.join(pdfDir, pdfName)
  if (ext === '.pptx') convertPptx(source, pdfPath)
  else fs.copyFileSync(source, pdfPath)
  record.pdf = `materials/pdf/${pdfName}`
  const extracted = extractPages(pdfPath)
  record.pageCount = extracted.length || pageCount(pdfPath)
  extracted.forEach((text, index) => {
    let pageText = text
    let ocr = false
    if (pageText.replace(/\s/g, '').length < 20) {
      const recognized = ocrPage(pdfPath, index + 1)
      if (recognized.replace(/\s/g, '').length > pageText.replace(/\s/g, '').length) {
        pageText = recognized
        ocr = true
      }
    }
    record.pages.push({ page: index + 1, text: pageText.trim(), ocr })
  })
  console.log(`  ${doc.id}: ${record.pages.length} pages`)
  return record
}

function extractPages(pdf) {
  const text = execFileSync('pdftotext', ['-layout', '-enc', 'UTF-8', pdf, '-'], {
    encoding: 'utf8',
    maxBuffer: 40_000_000,
  })
  const parts = text.split('\f')
  if (parts.length && !parts[parts.length - 1].trim()) parts.pop()
  return parts
}

function validate(notes, docs) {
  const noteIds = new Map(notes.map((note) => [note.id, new Set(note.sections.map((section) => section.id))]))
  const docIds = new Set(docs.map((doc) => doc.id))
  const problems = []
  for (const unit of units) {
    for (const item of unit.items) {
      for (const link of item.links) {
        if (link.kind === 'note') {
          const sections = noteIds.get(link.noteId)
          if (!sections) problems.push(`missing note ${link.noteId} from ${item.id}`)
          else if (!sections.has(link.section)) problems.push(`missing section ${link.noteId}#${link.section} from ${item.id}`)
        }
        if (link.kind === 'slide' && !docIds.has(link.docId)) problems.push(`missing doc ${link.docId} from ${item.id}`)
      }
    }
  }
  for (const formula of [...formulas, ...unsettledFormulas]) {
    for (const source of formula.sources) {
      const sections = noteIds.get(source.noteId)
      if (!sections || !sections.has(source.section)) problems.push(`formula ${formula.id} -> ${source.noteId}#${source.section}`)
    }
  }
  if (problems.length) {
    console.error(problems.join('\n'))
    throw new Error(`${problems.length} roadmap links do not match the notes`)
  }
}

function buildSearch(notes, docs) {
  const searchDocs = []
  for (const note of notes) {
    for (const section of note.sections) {
      const text = section.markdown.replace(/[#>*_`]/g, ' ').replace(/\s+/g, ' ').trim()
      searchDocs.push({
        id: `note:${note.id}:${section.id}`,
        title: section.heading,
        docTitle: note.title,
        docId: note.id,
        page: null,
        kind: 'note',
        href: `#/notes/${note.id}/${section.id}`,
        text,
      })
    }
  }
  for (const doc of docs) {
    for (const page of doc.pages) {
      if (!page.text) continue
      searchDocs.push({
        id: `doc:${doc.id}:${page.page}`,
        title: `Page ${page.page}`,
        docTitle: doc.title,
        docId: doc.id,
        page: page.page,
        kind: doc.kind,
        href: `#${doc.id}/p${page.page}`,
        text: page.text.replace(/\s+/g, ' ').trim(),
      })
    }
  }
  for (const formula of formulas) {
    searchDocs.push({
      id: `formula:${formula.id}`,
      title: formula.name,
      docTitle: 'Formulas',
      docId: 'formulas',
      page: null,
      kind: 'formula',
      href: `#/formulas/${formula.id}`,
      text: `${formula.expression} ${formula.meaning}`,
    })
  }
  for (const item of unsettledFormulas) {
    searchDocs.push({
      id: `formula:${item.id}`,
      title: item.name,
      docTitle: 'Formulas',
      docId: 'formulas',
      page: null,
      kind: 'formula',
      href: `#/formulas/${item.id}`,
      text: `${item.ask} ${item.why}`,
    })
  }
  for (const unit of units) {
    for (const item of unit.items) {
      searchDocs.push({
        id: `roadmap:${item.id}`,
        title: item.title,
        docTitle: unit.title,
        docId: unit.id,
        page: null,
        kind: 'roadmap',
        href: `#/roadmap/${item.id}`,
        text: `${item.detail} ${item.flag || ''}`,
      })
    }
  }
  const mini = new MiniSearch({
    fields: ['title', 'text', 'docTitle'],
    storeFields: ['title', 'docTitle', 'docId', 'page', 'kind', 'href', 'text'],
  })
  mini.addAll(searchDocs)
  return mini.toJSON()
}

ensure(path.dirname(outFile))
ensure(publicDir)
if (fs.existsSync(workerSrc)) fs.copyFileSync(workerSrc, workerDest)

const uploads = findUploads()
console.log(`Uploads found: ${uploads.size}`)
fs.rmSync(materialsDir, { recursive: true, force: true })
const notes = loadNotes(uploads)
const indexed = documents.map((doc) => indexDocument(doc, uploads))
const announcement = indexed.find((doc) => doc.id === 'announcements')
validate(notes, indexed)

const present = indexed.filter((doc) => doc.present).length
const course = {
  builtAt: new Date().toISOString(),
  uploadsFound: uploads.size,
  documentsPresent: present,
  documentsExpected: indexed.length,
  notes,
  missingNotes,
  documents: indexed.map(({ pages, markdown, ...doc }) => ({
    ...doc,
    textPages: pages.map((page) => ({ page: page.page, text: page.text, ocr: page.ocr })),
    markdown: markdown || null,
  })),
  units,
  formulas,
  unsettledFormulas,
  exam,
  announcementMarkdown: announcement?.markdown || null,
  searchIndex: buildSearch(notes, indexed),
}

fs.writeFileSync(outFile, JSON.stringify(course))
const missing = indexed.filter((doc) => !doc.present).map((doc) => doc.filename)
console.log(`Notes: ${notes.length}. Documents present: ${present}/${indexed.length}.`)
if (missing.length) console.log(`Missing files:\n${missing.map((name) => `  ${name}`).join('\n')}`)
console.log(`Wrote ${outFile} (${(fs.statSync(outFile).size / 1_000_000).toFixed(2)} MB)`)
