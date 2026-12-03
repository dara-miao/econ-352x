import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(root, 'dist')
const bootDir = path.join(root, 'boot')
const outDir = path.join(root, 'site-encrypted')

const ITERATIONS = 600_000
const VERIFY_TEXT = 'econ352-unlock-ok'
const NEEDLES = [
  Buffer.from('%PDF-'),
  Buffer.from('assets/index-BXDIRuAw.js'),
  Buffer.from('Final exam desk'),
  Buffer.from('Fatemeh'),
  Buffer.from('money multiplier'),
  Buffer.from('personal study site'),
]

function readPassword() {
  const file = process.env.SITE_PASSWORD_FILE
  if (file) {
    let data = fs.readFileSync(file)
    while (data.length && (data[data.length - 1] === 0x0a || data[data.length - 1] === 0x0d)) {
      data = data.subarray(0, -1)
    }
    if (!data.length) {
      console.error('Password file is empty.')
      process.exit(1)
    }
    return data.toString('utf8')
  }
  const fromEnv = process.env.SITE_PASSWORD
  if (!fromEnv) {
    console.error('Set SITE_PASSWORD_FILE or SITE_PASSWORD.')
    process.exit(1)
  }
  return fromEnv
}

function walk(dir) {
  const files = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...walk(full))
    else if (entry.isFile()) files.push(full)
  }
  return files
}

function encrypt(key, plain) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  const ciphertext = Buffer.concat([cipher.update(plain), cipher.final()])
  const tag = cipher.getAuthTag()
  return Buffer.concat([iv, ciphertext, tag])
}

function containsNeedle(file, needle) {
  const data = fs.readFileSync(file)
  return data.includes(needle)
}

async function assertWebCryptoAgrees(password, salt, key) {
  const material = await crypto.subtle.importKey('raw', Buffer.from(password, 'utf8'), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    material,
    256,
  )
  const derived = Buffer.from(bits)
  if (!derived.equals(key)) throw new Error('PBKDF2 mismatch between Node and WebCrypto')
  const sample = fs.readFileSync(path.join(outDir, 'vault', 'index.html'))
  const aes = await crypto.subtle.importKey('raw', key, 'AES-GCM', false, ['decrypt'])
  const plain = Buffer.from(
    await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: sample.subarray(0, 12) },
      aes,
      sample.subarray(12),
    ),
  )
  if (!plain.includes('<div id="root">')) throw new Error('Encrypted index did not round-trip')
  const pdfName = walk(path.join(outDir, 'materials', 'pdf')).find((file) => file.endsWith('.pdf'))
  const pdf = fs.readFileSync(pdfName)
  const pdfPlain = Buffer.from(
    await crypto.subtle.decrypt({ name: 'AES-GCM', iv: pdf.subarray(0, 12) }, aes, pdf.subarray(12)),
  )
  if (!pdfPlain.subarray(0, 5).equals(Buffer.from('%PDF-'))) throw new Error('Encrypted PDF did not round-trip')
}

function buildOnce(password) {
  fs.rmSync(outDir, { recursive: true, force: true })
  fs.mkdirSync(outDir, { recursive: true })
  const salt = crypto.randomBytes(16)
  const key = crypto.pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha256')
  let count = 0
  for (const file of walk(distDir)) {
    const rel = path.relative(distDir, file)
    if (rel === '.nojekyll') continue
    const destRel = rel === 'index.html' ? path.join('vault', 'index.html') : rel
    const dest = path.join(outDir, destRel)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(dest, encrypt(key, fs.readFileSync(file)))
    count += 1
  }
  const vault = path.join(outDir, 'vault')
  fs.mkdirSync(vault, { recursive: true })
  fs.writeFileSync(path.join(vault, 'verify.bin'), encrypt(key, Buffer.from(VERIFY_TEXT, 'utf8')))
  for (const name of ['index.html', 'unlock.js', 'sw.js']) {
    fs.copyFileSync(path.join(bootDir, name), path.join(outDir, name))
  }
  fs.writeFileSync(
    path.join(outDir, 'crypto.json'),
    JSON.stringify(
      {
        v: 1,
        kdf: 'PBKDF2',
        hash: 'SHA-256',
        iterations: ITERATIONS,
        salt: salt.toString('base64'),
        cipher: 'AES-GCM',
      },
      null,
      2,
    ) + '\n',
  )
  fs.writeFileSync(path.join(outDir, '.nojekyll'), '')
  return { key, salt, count }
}

const CLEARTEXT = new Set(['index.html', 'unlock.js', 'sw.js', 'crypto.json', '.nojekyll'])

function outputHas(needle, { ciphertextOnly = false } = {}) {
  for (const file of walk(outDir)) {
    const rel = path.relative(outDir, file)
    if (ciphertextOnly && CLEARTEXT.has(rel)) continue
    if (containsNeedle(file, needle)) return file
  }
  return null
}

const password = readPassword()
const passwordFold = Buffer.from(password, 'utf8').toString('utf8').toLowerCase()
for (const name of ['index.html', 'unlock.js', 'sw.js']) {
  const text = fs.readFileSync(path.join(bootDir, name)).toString('utf8').toLowerCase()
  if (text.includes(passwordFold)) {
    console.error('The lock-page source contains the password. Reword the lock page without printing it.')
    process.exit(2)
  }
}
let built = null
for (let attempt = 1; attempt <= 8; attempt += 1) {
  built = buildOnce(password)
  const hit = outputHas(Buffer.from(password, 'utf8'), { ciphertextOnly: true })
  if (!hit) break
  if (attempt === 8) {
    console.error('Stopped after repeated salt rolls.')
    process.exit(1)
  }
  built = null
}
if (!built) process.exit(1)

for (const needle of NEEDLES) {
  const hit = outputHas(needle)
  if (hit) {
    console.error(`Plaintext marker remained in the encrypted output: ${path.relative(root, hit)}`)
    process.exit(1)
  }
}

await assertWebCryptoAgrees(password, built.salt, built.key)
console.log(`Encrypted ${built.count} files with PBKDF2-SHA256 (${ITERATIONS} iterations) and AES-GCM.`)
console.log('WebCrypto round-trip ok. Plaintext markers are absent from site-encrypted/.')
