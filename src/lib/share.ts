// Share links carry a small summary of the card in the URL, so the preview
// image for X can be drawn without touching the chain or a database.
// The summary is packed into bytes to keep links short (about 70 characters).
// Imports use .js so the Node.js function in /api can load this file as is.
import { ARCHETYPES, BADGES } from './cardInfo.js'

export interface SharePayload {
  n: string // name on the card
  a: string // archetype id
  t: number // tier index
  s: number // Sui score
  x: number // transactions
  c: boolean // capped ("+")
  d: number // active days
  p: number // apps
  k: number // longest streak
  top: string | null // favourite app
  m: number | null // mainnet first activity, days since 1970
  tn: number | null // testnet first activity, days since 1970
  b: string[] // badge ids
  w: string | null // SuiNS name, so friends can open the full Wrapped
}

const DAY = 86_400_000
const VERSION = 2
const DAY_BASE = 19_000 // 2022-01-08; day numbers are stored as offsets from here
// Never reorder these lists: old links store positions in them.
const ARCH_IDS = Object.keys(ARCHETYPES)
const BADGE_IDS = BADGES.map((b) => b.id)

// Strips control characters and angle brackets from untrusted link data.
// eslint-disable-next-line no-control-regex
const clip = (v: unknown, max: number): string => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, max)
const num = (v: unknown, max: number): number => {
  const n = Math.floor(Number(v))
  return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0
}
const SUINS_RE = /^[a-z0-9-]{1,63}(\.[a-z0-9-]{1,63})*\.sui$/

function toBase64Url(bytes: Uint8Array): string {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(code: string): Uint8Array {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

export function encodeShare(p: SharePayload): string {
  const out: number[] = []
  const varint = (n: number) => {
    let v = Math.max(0, Math.floor(n))
    while (v >= 0x80) {
      out.push((v & 0x7f) | 0x80)
      v = Math.floor(v / 128)
    }
    out.push(v)
  }
  const u16 = (n: number) => out.push((n >> 8) & 0xff, n & 0xff)
  const str = (s: string, max: number) => {
    const bytes = new TextEncoder().encode(s).slice(0, max)
    out.push(bytes.length, ...bytes)
  }
  const day = (d: number | null) => (d === null ? 0 : Math.max(1, Math.min(0xffff, d - DAY_BASE + 1)))

  const wallet = p.w && SUINS_RE.test(p.w) ? p.w : null
  const nameIsWallet = !!wallet && p.n === wallet
  const arch = Math.max(0, ARCH_IDS.indexOf(p.a))
  const badgeBits = p.b.reduce((bits, id) => {
    const i = BADGE_IDS.indexOf(id)
    return i >= 0 ? bits | (1 << i) : bits
  }, 0)
  const flags = (p.top ? 1 : 0) | (wallet ? 2 : 0) | (nameIsWallet ? 4 : 0)

  out.push(VERSION, (arch << 4) | ((p.t & 7) << 1) | (p.c ? 1 : 0), Math.min(100, p.s), flags)
  varint(p.x)
  varint(p.d)
  varint(p.p)
  varint(p.k)
  u16(day(p.m))
  u16(day(p.tn))
  out.push((badgeBits >> 16) & 0xff, (badgeBits >> 8) & 0xff, badgeBits & 0xff)
  if (!nameIsWallet) str(p.n, 32)
  if (p.top) str(p.top, 28)
  if (wallet) str(wallet.replace(/\.sui$/, ''), 70)
  return toBase64Url(Uint8Array.from(out))
}

function decodeBinary(bytes: Uint8Array): SharePayload | null {
  let i = 0
  const byte = () => {
    if (i >= bytes.length) throw new Error('short')
    return bytes[i++]
  }
  const varint = () => {
    let n = 0
    let mul = 1
    for (let k = 0; k < 5; k++) {
      const b = byte()
      n += (b & 0x7f) * mul
      if (b < 0x80) return n
      mul *= 128
    }
    throw new Error('varint')
  }
  const u16 = () => (byte() << 8) | byte()
  const str = () => {
    const len = byte()
    if (i + len > bytes.length) throw new Error('short')
    const s = new TextDecoder().decode(bytes.slice(i, i + len))
    i += len
    return s
  }
  const day = (d: number) => (d === 0 ? null : d + DAY_BASE - 1)

  if (byte() !== VERSION) return null
  const packed = byte()
  const score = byte()
  const flags = byte()
  const x = varint()
  const d = varint()
  const p = varint()
  const k = varint()
  const m = day(u16())
  const tn = day(u16())
  const bits = (byte() << 16) | (byte() << 8) | byte()
  const nameRaw = flags & 4 ? null : str()
  const top = flags & 1 ? str() : null
  const walletRaw = flags & 2 ? str() + '.sui' : null
  const wallet = walletRaw && SUINS_RE.test(walletRaw) ? walletRaw : null
  return {
    n: clip(nameRaw ?? wallet, 32) || 'A Sui wallet',
    a: ARCH_IDS[packed >> 4] ?? 'regular',
    t: Math.min(4, (packed >> 1) & 7),
    s: Math.min(100, score),
    x: num(x, 10_000_000),
    c: !!(packed & 1),
    d: num(d, 366),
    p: num(p, 10_000),
    k: num(k, 366),
    top: top ? clip(top, 28) : null,
    m,
    tn,
    b: BADGE_IDS.filter((_, idx) => bits & (1 << idx)),
    w: wallet,
  }
}

// The first share links were base64 JSON (they start with "eyJ"). Still read.
function decodeJson(text: string): SharePayload | null {
  const r = JSON.parse(text)
  if (!r || typeof r !== 'object') return null
  const days = (v: unknown) => (v === null || v === undefined ? null : num(v, 40_000))
  const wallet = clip(r.w, 80)
  return {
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
    b: Array.isArray(r.b) ? r.b.slice(0, 20).map((x: unknown) => clip(x, 16)).filter((id: string) => BADGE_IDS.includes(id)) : [],
    w: /^(0x[0-9a-fA-F]{1,64}|[a-z0-9.@-]{1,70})$/.test(wallet) ? wallet : null,
  }
}

// Never trusts the link: every field is checked, clamped and cleaned.
export function decodeShare(code: string | null | undefined): SharePayload | null {
  if (!code || code.length > 1500 || !/^[A-Za-z0-9_-]+$/.test(code)) return null
  try {
    const bytes = fromBase64Url(code)
    if (code.startsWith('eyJ')) return decodeJson(new TextDecoder().decode(bytes))
    return decodeBinary(bytes)
  } catch {
    return null
  }
}

export const toDays = (t: number | null): number | null => (t ? Math.floor(t / DAY) : null)

// "3y 7m" style age from a day number.
export function ageShort(days: number | null, now = Date.now()): string {
  if (days === null) return '—'
  const months = Math.max(0, Math.floor((now - days * DAY) / (30.44 * DAY)))
  if (months < 1) return `${Math.max(0, Math.floor(now / DAY - days))}d`
  const y = Math.floor(months / 12)
  const m = months % 12
  return y ? `${y}y ${m}m` : `${m}m`
}
