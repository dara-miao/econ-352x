const STORAGE = 'econ352.key'
const VERIFY_TEXT = 'econ352-unlock-ok'

const form = document.querySelector('#unlock-form')
const input = document.querySelector('#password')
const status = document.querySelector('#status')
let busy = false

function setStatus(message, pending = false) {
  status.textContent = message
  status.classList.toggle('pending', pending)
}

function bytesToB64(bytes) {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function b64ToBytes(value) {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function loadParams() {
  const response = await fetch('./crypto.json', { cache: 'no-store' })
  if (!response.ok) throw new Error('The unlock parameters are missing.')
  const params = await response.json()
  if (!params || params.kdf !== 'PBKDF2' || params.hash !== 'SHA-256' || params.cipher !== 'AES-GCM') {
    throw new Error('The unlock parameters were refused.')
  }
  if (!Number.isInteger(params.iterations) || params.iterations < 600000 || typeof params.salt !== 'string') {
    throw new Error('The unlock parameters were refused.')
  }
  return params
}

async function deriveBits(password, params) {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: b64ToBytes(params.salt),
      iterations: params.iterations,
    },
    material,
    256,
  )
  return new Uint8Array(bits)
}

async function importAes(raw) {
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt'])
}

async function decryptBuffer(key, buffer) {
  const bytes = new Uint8Array(buffer)
  if (bytes.byteLength < 12 + 16) throw new Error('The encrypted file is incomplete.')
  return crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: bytes.subarray(0, 12) },
    key,
    bytes.subarray(12),
  )
}

async function assertCanary(key) {
  const response = await fetch('./vault/verify.bin', { cache: 'no-store' })
  if (!response.ok) throw new Error('The unlock check is missing.')
  const plain = await decryptBuffer(key, await response.arrayBuffer())
  if (new TextDecoder().decode(plain) !== VERIFY_TEXT) throw new Error('The unlock check did not match.')
}

function remember(raw) {
  sessionStorage.setItem(STORAGE, bytesToB64(raw))
}

async function controlWorker(raw) {
  const registration = await navigator.serviceWorker.register('./sw.js', {
    scope: './',
    updateViaCache: 'none',
  })
  await navigator.serviceWorker.ready
  if (registration.waiting) registration.waiting.postMessage({ type: 'skip-waiting' })
  if (!navigator.serviceWorker.controller) {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('The decrypting worker did not take control.')), 8000)
      navigator.serviceWorker.addEventListener(
        'controllerchange',
        () => {
          clearTimeout(timer)
          resolve()
        },
        { once: true },
      )
    })
  }
  await new Promise((resolve, reject) => {
    const channel = new MessageChannel()
    const timer = setTimeout(() => reject(new Error('The decrypting worker did not accept the key.')), 8000)
    channel.port1.onmessage = (event) => {
      clearTimeout(timer)
      if (event.data?.ok) resolve()
      else reject(new Error('The decrypting worker rejected the key.'))
    }
    navigator.serviceWorker.controller.postMessage({ type: 'key', key: raw }, [channel.port2])
  })
}

async function mountApp() {
  const response = await fetch('./vault/index.html', { cache: 'no-store' })
  if (!response.ok) throw new Error('The study site did not open.')
  const html = await response.text()
  if (!html.includes('<div id="root">')) throw new Error('The study site did not open.')
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  document.head.replaceWith(parsed.head)
  document.body.replaceWith(parsed.body)
  for (const script of document.querySelectorAll('script')) {
    const clone = document.createElement('script')
    for (const attr of script.attributes) clone.setAttribute(attr.name, attr.value)
    clone.textContent = script.textContent
    script.replaceWith(clone)
  }
}

async function openWith(raw) {
  const key = await importAes(raw)
  await assertCanary(key)
  remember(raw)
  await controlWorker(raw)
  await mountApp()
}

async function unlockFromPassword(password) {
  const params = await loadParams()
  const raw = await deriveBits(password, params)
  await openWith(raw)
}

form.addEventListener('submit', (event) => {
  event.preventDefault()
  if (busy) return
  const password = input.value
  input.value = ''
  if (!password) return
  busy = true
  form.querySelector('button').disabled = true
  setStatus('Checking the password…', true)
  unlockFromPassword(password)
    .catch((error) => {
      sessionStorage.removeItem(STORAGE)
      busy = false
      form.querySelector('button').disabled = false
      const failed = error instanceof DOMException && (error.name === 'OperationError' || error.name === 'InvalidAccessError')
      setStatus(failed || /did not match|rejected/.test(String(error.message)) ? 'That password did not unlock the site.' : error.message)
    })
})

async function unlockFromSession() {
  const saved = sessionStorage.getItem(STORAGE)
  if (!saved) {
    const registration = await navigator.serviceWorker.getRegistration('./')
    registration?.active?.postMessage({ type: 'forget-if-alone' })
    input.focus()
    return
  }
  busy = true
  form.querySelector('button').disabled = true
  setStatus('Unlocking…', true)
  try {
    await openWith(b64ToBytes(saved))
  } catch (error) {
    console.error('session-unlock-failed', error && error.name, error && error.message)
    sessionStorage.removeItem(STORAGE)
    busy = false
    form.querySelector('button').disabled = false
    setStatus('Unlock the site again.')
    input.focus()
  }
}

if (!('serviceWorker' in navigator) || !crypto.subtle) {
  setStatus('This browser cannot unlock the site.')
} else {
  unlockFromSession()
}
