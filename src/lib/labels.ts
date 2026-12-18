import { gql } from './gql'
import { MVR_URL, PRICE_URL, SUI_COIN_TYPE } from './config'

// ---------- App names (Move Registry reverse lookup) ----------

export type AppCategory = 'dex' | 'lending' | 'perps' | 'deepbook' | 'walrus' | 'names' | 'other'

export interface AppLabel {
  name: string // display name, e.g. "Cetus"
  mvrName: string | null // e.g. "@cetuspackages/integrate"
  category: AppCategory
}

// Friendly names for Move Registry organisations we know about.
const ORG_NAMES: Record<string, [string, AppCategory]> = {
  deepbook: ['DeepBook', 'deepbook'],
  cetus: ['Cetus', 'dex'],
  cetuspackages: ['Cetus', 'dex'],
  bluefinprotocol: ['Bluefin', 'dex'],
  bluefin: ['Bluefin', 'dex'],
  turbos: ['Turbos', 'dex'],
  flowx: ['FlowX', 'dex'],
  kriya: ['Kriya', 'dex'],
  momentum: ['Momentum', 'dex'],
  mmt: ['Momentum', 'dex'],
  '7k': ['7K', 'dex'],
  magma: ['Magma', 'dex'],
  aftermath: ['Aftermath', 'dex'],
  suilend: ['Suilend', 'lending'],
  navi: ['NAVI', 'lending'],
  naviprotocol: ['NAVI', 'lending'],
  scallop: ['Scallop', 'lending'],
  alphafi: ['AlphaFi', 'lending'],
  alphalend: ['AlphaLend', 'lending'],
  bucket: ['Bucket', 'lending'],
  typus: ['Typus', 'perps'],
  walrus: ['Walrus', 'walrus'],
  suins: ['SuiNS', 'names'],
}

const WALRUS_FUNCTIONS = new Set(['register_blob', 'certify_blob', 'reserve_space', 'extend_blob', 'extend_blob_with_resource'])

function titleCase(s: string): string {
  return s
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ')
}

export function labelFromMvr(mvrName: string | null): AppLabel | null {
  if (!mvrName) return null
  const m = /^@([^/]+)\/(.+)$/.exec(mvrName)
  if (!m) return { name: mvrName, mvrName, category: 'other' }
  const [, org, pkg] = m
  const known = ORG_NAMES[org.toLowerCase()]
  if (known) {
    let category = known[1]
    if (/perp/i.test(pkg)) category = 'perps'
    return { name: known[0], mvrName, category }
  }
  return { name: titleCase(org), mvrName, category: 'other' }
}

// Guess a category from Move module/function names when the package has no
// registered name. Kept deliberately conservative.
export function categoryFromCall(module: string, fn: string): AppCategory {
  if (WALRUS_FUNCTIONS.has(fn)) return 'walrus'
  const s = `${module}::${fn}`.toLowerCase()
  if (/perp|clearing_house|position/.test(s)) return 'perps'
  if (/lending|obligation|borrow|repay|liquidat/.test(s)) return 'lending'
  if (/swap|router|clmm|amm|pool_script/.test(s)) return 'dex'
  return 'other'
}

export async function lookupMvrNames(packages: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>()
  for (let i = 0; i < packages.length; i += 50) {
    const batch = packages.slice(i, i + 50)
    try {
      const res = await fetch(MVR_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ package_ids: batch }),
      })
      if (!res.ok) continue
      const json = (await res.json()) as { resolution: Record<string, { name: string }> }
      for (const [pkg, v] of Object.entries(json.resolution ?? {})) {
        if (v?.name) out.set(pkg, v.name)
      }
    } catch {
      // Names are a nice-to-have; fall back to module names.
    }
  }
  return out
}

// ---------- Coins ----------

export interface CoinInfo {
  symbol: string
  decimals: number
}

export async function lookupCoins(coinTypes: string[]): Promise<Map<string, CoinInfo>> {
  const out = new Map<string, CoinInfo>()
  out.set(SUI_COIN_TYPE, { symbol: 'SUI', decimals: 9 })
  const todo = coinTypes.filter((t) => !out.has(t))
  for (let i = 0; i < todo.length; i += 10) {
    const batch = todo.slice(i, i + 10)
    const fields = batch
      .map((t, j) => `c${j}: coinMetadata(coinType: ${JSON.stringify(t)}) { symbol decimals }`)
      .join('\n')
    try {
      const data = await gql<Record<string, { symbol: string | null; decimals: number | null } | null>>(`{ ${fields} }`)
      batch.forEach((t, j) => {
        const meta = data[`c${j}`]
        if (meta?.symbol) out.set(t, { symbol: meta.symbol, decimals: meta.decimals ?? 9 })
      })
    } catch {
      // Unknown coins show a shortened type name instead.
    }
  }
  return out
}

export function shortCoinName(coinType: string): string {
  const parts = coinType.split('::')
  return parts[parts.length - 1] ?? coinType
}

const STABLE_SYMBOLS = new Set(['USDC', 'USDT', 'SUIUSDT', 'WUSDC', 'WUSDT', 'AUSD', 'USDY', 'FDUSD', 'BUCK', 'USDSUI', 'SUSD'])
export const isStable = (symbol: string) => STABLE_SYMBOLS.has(symbol.toUpperCase().replace(/[^A-Z]/g, ''))

const BTC_SYMBOLS = new Set(['HBTC', 'XBTC', 'LBTC', 'WBTC', 'TBTC', 'SBTC', 'ENZOBTC', 'STBTC'])
export const isBitcoin = (symbol: string) => BTC_SYMBOLS.has(symbol.toUpperCase().replace(/[^A-Z]/g, ''))

export async function fetchSuiPrice(): Promise<number | null> {
  try {
    const res = await fetch(PRICE_URL)
    if (!res.ok) return null
    const json = (await res.json()) as { sui?: { usd?: number } }
    return json.sui?.usd ?? null
  } catch {
    return null
  }
}
