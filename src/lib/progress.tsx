import { useCallback, useState } from 'react'

const KEY = 'econ352x-progress-v1'

function read(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as { checks?: Record<string, boolean> }
    return parsed.checks ?? {}
  } catch {
    return {}
  }
}

export function useProgress() {
  const [checks, setChecks] = useState<Record<string, boolean>>(read)

  const toggle = useCallback((id: string) => {
    setChecks((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      localStorage.setItem(KEY, JSON.stringify({ checks: next }))
      return next
    })
  }, [])

  const checked = useCallback((id: string) => Boolean(checks[id]), [checks])
  return { checks, checked, toggle }
}
