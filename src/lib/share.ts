// Share links carry a small summary of the card in the URL, so the preview
// image for X can be drawn without touching the chain. No imports from the
// app, so the /api functions can use this file too.

export interface SharePayload {
  v: 1
  n: string // name on the card
  a: string // archetype id
  t: number // tier index
  s: number // Sui score
  x: number // transactions
  c: boolean // capped ("+")
  d: number // active days
  p: number // apps
  k: number // longest streak
  top: string | null // top app
  m: number | null // mainnet first activity, days since 1970
  tn: number | null // testnet first activity, days since 1970
  b: string[] // badge ids
  w: string | null // wallet (SuiNS name or address) so friends can open the full Wrapped
}

const DAY = 86_400_000

// Strips control characters and angle brackets from untrusted link data.
// eslint-disable-next-line no-control-regex
const clip = (v: unknown, max: number): string => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, max)
const num = (v: unknown, max: number): number => {
  const n = Math.floor(Number(v))
  return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(code: string): string {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
}

export function encodeShare(p: SharePayload): string {
  return toBase64Url(JSON.stringify(p))
}

// Never trusts the link: every field is clamped and cleaned.
export function decodeShare(code: string | null | undefined): SharePayload | null {
  if (!code || code.length > 1500 || !/^[A-Za-z0-9_-]+$/.test(code)) return null
  try {
    const r = JSON.parse(fromBase64Url(code))
    if (!r || typeof r !== 'object') return null
    const days = (v: unknown) => (v === null || v === undefined ? null : num(v, 40_000))
    const wallet = clip(r.w, 80)
    return {
      v: 1,
      n: clip(r.n, 32) || 'A Sui wallet',
      a: clip(r.a, 16),
      t: num(r.t, 4),
      s: num(r.s, 100),
      x: num(r.x, 10_000_000),
      c: !!r.c,
      d: num(r.d, 366),
      p: num(r.p, 10_000),
      k: num(r.k, 366),
      top: r.top ? clip(r.top, 28) : null,
      m: days(r.m),
      tn: days(r.tn),
      b: Array.isArray(r.b) ? r.b.slice(0, 20).map((x: unknown) => clip(x, 16)) : [],
      w: /^(0x[0-9a-fA-F]{1,64}|[a-z0-9.@-]{1,70})$/.test(wallet) ? wallet : null,
    }
  } catch {
    return null
  }
}

export const toDays = (t: number | null): number | null => (t ? Math.floor(t / DAY) : null)
export const fromDays = (d: number | null): number | null => (d === null ? null : d * DAY)

// "3y 7m" style age from a day number.
export function ageShort(days: number | null, now = Date.now()): string {
  if (days === null) return '—'
  const months = Math.max(0, Math.floor((now - days * DAY) / (30.44 * DAY)))
  if (months < 1) return `${Math.max(0, Math.floor(now / DAY - days))}d`
  const y = Math.floor(months / 12)
  const m = months % 12
  return y ? `${y}y ${m}m` : `${m}m`
}
