import { MONTH_NAMES } from './config'

export const int = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 })

export function usd(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 10_000) return `$${(n / 1000).toFixed(0)}K`
  if (n >= 1) return `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`
  if (n >= 0.01) return `$${n.toFixed(2)}`
  if (n > 0) return 'less than a cent'
  return '$0'
}

export function sui(n: number): string {
  if (n >= 100) return `${int(n)} SUI`
  if (n >= 1) return `${n.toFixed(2)} SUI`
  if (n > 0) return `${n.toPrecision(2)} SUI`
  return '0 SUI'
}

export function longDate(t: number | string): string {
  const d = typeof t === 'string' ? new Date(t + 'T12:00:00') : new Date(t)
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export function busiestMonth(monthly: number[]): { name: string; count: number } | null {
  let best = -1
  monthly.forEach((c, i) => {
    if (c > 0 && (best === -1 || c > monthly[best])) best = i
  })
  return best === -1 ? null : { name: MONTH_NAMES[best], count: monthly[best] }
}

export function peakHour(hourly: number[]): string | null {
  const max = Math.max(...hourly)
  if (max <= 0) return null
  const h = hourly.indexOf(max)
  const d = new Date()
  d.setHours(h, 0, 0, 0)
  return d.toLocaleTimeString('en-US', { hour: 'numeric' })
}

// "2 years, 7 months" from a start time until now.
export function walletAge(from: number, now = Date.now()): string {
  const a = new Date(from)
  const b = new Date(now)
  let months = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth())
  if (b.getDate() < a.getDate()) months--
  if (months < 1) {
    const days = Math.max(0, Math.floor((now - from) / 86_400_000))
    return `${days} day${days === 1 ? '' : 's'}`
  }
  const y = Math.floor(months / 12)
  const m = months % 12
  const parts = []
  if (y) parts.push(`${y} year${y === 1 ? '' : 's'}`)
  if (m) parts.push(`${m} month${m === 1 ? '' : 's'}`)
  return parts.join(', ')
}

// Compact form for the card, e.g. "2y 7m".
export function walletAgeShort(from: number, now = Date.now()): string {
  const months = Math.max(0, Math.floor((now - from) / (30.44 * 86_400_000)))
  if (months < 1) return `${Math.max(0, Math.floor((now - from) / 86_400_000))}d`
  const y = Math.floor(months / 12)
  const m = months % 12
  return y ? `${y}y ${m}m` : `${m}m`
}
