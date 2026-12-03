export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

export function slug(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export const EXAM_AT = new Date('2026-12-15T11:00:00-08:00')

export function countdown(now = new Date()) {
  const ms = EXAM_AT.getTime() - now.getTime()
  if (ms <= 0) return { past: true, days: 0, hours: 0, minutes: 0, seconds: 0 }
  const total = Math.floor(ms / 1000)
  return {
    past: false,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}
