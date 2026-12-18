import { FRAMEWORK_PACKAGES, MIST_PER_SUI, SUI_COIN_TYPE, YEAR } from './config'
import type { WalletData } from './fetchWallet'
import {
  type AppCategory,
  type AppLabel,
  type CoinInfo,
  categoryFromCall,
  isBitcoin,
  isStable,
  labelFromMvr,
  shortCoinName,
} from './labels'

export interface NamedCount {
  name: string
  count: number
}

export interface WrappedStats {
  addresses: string[]
  suinsName: string | null
  firstEverTx: number | null // first mainnet activity
  testnetFirstTx: number | null
  txCount: number
  failedTxs: number
  capped: boolean
  activeDays: number
  activeMonths: number
  longestStreak: number
  busiestDay: { date: string; count: number } | null
  monthly: number[]
  hourly: number[]
  weekdays: number[] // Sunday first, local time
  nightOwlShare: number
  earlyBirdShare: number
  weekendShare: number
  firstMove: { time: number; app: string | null } | null
  lastMove: number | null
  longestBreak: number // days between two active days
  gasSui: number
  gasUsd: number | null
  avgGasSui: number
  valueMovedUsd: number | null
  suiPrice: number | null
  topApps: NamedCount[]
  distinctApps: number
  categories: Record<AppCategory, number>
  transferTxs: number // transactions that called no app
  topTokens: NamedCount[]
  distinctTokens: number
  btcTxs: number
  btcSymbols: string[]
  walrusTxs: number
  deepbookTxs: number
  packagesPublished: number
  packagesUpgraded: number
}

export interface LabelData {
  mvr: Map<string, string>
  coins: Map<string, CoinInfo>
  suiPrice: number | null
}

const ORACLE_MODULE = /pyth|wormhole|oracle|price_feed|price_info|price_update|vaa|lazer/i

const dayKey = (t: number) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Most days in a row without a transaction, between two active days.
function longestGap(days: string[]): number {
  const t = [...days].sort().map((d) => Date.parse(d + 'T12:00:00'))
  let best = 0
  for (let i = 1; i < t.length; i++) best = Math.max(best, Math.round((t[i] - t[i - 1]) / 86_400_000) - 1)
  return best
}

function longestRun(days: string[]): number {
  const sorted = [...days].sort()
  let best = 0
  let run = 0
  let prev: number | null = null
  for (const d of sorted) {
    const t = Date.parse(d + 'T12:00:00')
    run = prev !== null && Math.round((t - prev) / 86_400_000) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = t
  }
  return best
}

// The most-used app with a real name, falling back to the most-used one.
export function favouriteApp(s: { topApps: NamedCount[] }): string | null {
  return (s.topApps.find((a) => !a.name.startsWith('App 0x')) ?? s.topApps[0])?.name ?? null
}

export function packagesAndCoins(wallets: WalletData[]): { packages: string[]; coinTypes: string[] } {
  const packages = new Set<string>()
  const coins = new Set<string>()
  for (const w of wallets)
    for (const tx of w.txs) {
      for (const c of tx.calls) if (!FRAMEWORK_PACKAGES.has(c.pkg)) packages.add(c.pkg)
      for (const b of tx.balanceChanges) coins.add(b.coinType)
    }
  return { packages: [...packages], coinTypes: [...coins] }
}

export function computeStats(wallets: WalletData[], labels: LabelData): WrappedStats {
  const txs = wallets
    .flatMap((w) => w.txs)
    .filter((t) => new Date(t.timestamp).getUTCFullYear() === YEAR)
  // De-duplicate in case two of the user's wallets appear in one transaction.
  const seen = new Set<string>()
  const unique = txs.filter((t) => (seen.has(t.digest) ? false : (seen.add(t.digest), true)))

  const monthly = new Array(12).fill(0)
  const hourly = new Array(24).fill(0)
  const weekdays = new Array(7).fill(0)
  let firstMove: { time: number; app: string | null } | null = null
  let lastMove: number | null = null
  const perDay = new Map<string, number>()
  const appCounts = new Map<string, number>()
  const tokenCounts = new Map<string, number>()
  const categories: Record<AppCategory, number> = {
    dex: 0, lending: 0, perps: 0, deepbook: 0, walrus: 0, names: 0, other: 0,
  }
  const btcSymbols = new Set<string>()
  let gasMist = 0
  let failed = 0
  let btcTxs = 0
  let walrusTxs = 0
  let appTxs = 0
  let deepbookTxs = 0
  let published = 0
  let upgraded = 0
  let suiOutMist = 0n
  let stableOutUsd = 0

  const labelCache = new Map<string, AppLabel>()
  // Unnamed packages are grouped by package (not module), so one app with
  // several modules counts once. Its category still comes from each call.
  const labelFor = (pkg: string, module: string, fn: string): AppLabel => {
    const cached = labelCache.get(pkg)
    if (cached) return cached.mvrName ? cached : { ...cached, category: categoryFromCall(module, fn) }
    const fromMvr = labelFromMvr(labels.mvr.get(pkg) ?? null)
    const label: AppLabel = fromMvr ?? {
      name: `App ${pkg.slice(0, 6)}…${pkg.slice(-4)}`,
      mvrName: null,
      category: categoryFromCall(module, fn),
    }
    labelCache.set(pkg, label)
    return label
  }

  for (const tx of unique) {
    const d = new Date(tx.timestamp)
    // The year filter is UTC, so months are too; hours and weekdays are local.
    monthly[d.getUTCMonth()]++
    hourly[d.getHours()]++
    weekdays[d.getDay()]++
    const key = dayKey(tx.timestamp)
    perDay.set(key, (perDay.get(key) ?? 0) + 1)
    gasMist += tx.gasMist
    if (!tx.success) failed++
    published += tx.publishes
    upgraded += tx.upgrades

    // The "app" of a transaction is the first package it calls, skipping the
    // framework and price-oracle updates. Aggregator swaps touch many pools,
    // and counting all of them would overstate how many apps someone used.
    let primary: string | null = null
    const catsInTx = new Set<AppCategory>()
    for (const c of tx.calls) {
      if (FRAMEWORK_PACKAGES.has(c.pkg)) continue
      const label = labelFor(c.pkg, c.module, c.fn)
      if (!primary && !ORACLE_MODULE.test(c.module)) primary = label.name
      // A call such as register_blob marks Walrus even inside another app's package.
      catsInTx.add(categoryFromCall(c.module, c.fn) === 'walrus' ? 'walrus' : label.category)
    }
    if (primary) {
      appCounts.set(primary, (appCounts.get(primary) ?? 0) + 1)
      appTxs++
    }
    if (!firstMove || tx.timestamp < firstMove.time) firstMove = { time: tx.timestamp, app: primary }
    if (lastMove === null || tx.timestamp > lastMove) lastMove = tx.timestamp
    for (const c of catsInTx) categories[c]++
    if (catsInTx.has('walrus')) walrusTxs++
    if (catsInTx.has('deepbook')) deepbookTxs++

    let touchedBtc = false
    const tokensInTx = new Set<string>()
    for (const b of tx.balanceChanges) {
      const info = labels.coins.get(b.coinType)
      const symbol = info?.symbol ?? shortCoinName(b.coinType)
      tokensInTx.add(symbol)
      if (isBitcoin(symbol)) {
        touchedBtc = true
        btcSymbols.add(symbol)
      }
      if (b.amount < 0n) {
        if (b.coinType === SUI_COIN_TYPE) {
          // The SUI change already includes gas; count only what was moved.
          const out = -b.amount - BigInt(Math.max(tx.gasMist, 0))
          if (out > 0n) suiOutMist += out
        } else if (info && isStable(info.symbol)) {
          stableOutUsd += Number(-b.amount) / 10 ** info.decimals
        }
      }
    }
    for (const s of tokensInTx) tokenCounts.set(s, (tokenCounts.get(s) ?? 0) + 1)
    if (touchedBtc) btcTxs++
  }

  const top = (m: Map<string, number>, n: number): NamedCount[] =>
    [...m.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([name, count]) => ({ name, count }))

  const busiest = [...perDay.entries()].sort((a, b) => b[1] - a[1])[0]
  const gasSui = gasMist / MIST_PER_SUI
  const price = labels.suiPrice
  const suiOut = Number(suiOutMist) / MIST_PER_SUI
  const firstEver = wallets
    .map((w) => w.firstEverTx)
    .filter((t): t is number => t !== null)
    .sort((a, b) => a - b)[0]
  const testnetFirst = wallets
    .map((w) => w.testnetFirstTx)
    .filter((t): t is number => t !== null)
    .sort((a, b) => a - b)[0]
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
  const night = sum(hourly.slice(0, 5))
  const share = (n: number) => (unique.length ? n / unique.length : 0)

  return {
    addresses: wallets.map((w) => w.address),
    suinsName: wallets.find((w) => w.suinsName)?.suinsName ?? null,
    firstEverTx: firstEver ?? null,
    testnetFirstTx: testnetFirst ?? null,
    txCount: unique.length,
    failedTxs: failed,
    capped: wallets.some((w) => w.cappedMonths.length > 0),
    activeDays: perDay.size,
    activeMonths: monthly.filter((m) => m > 0).length,
    longestStreak: longestRun([...perDay.keys()]),
    busiestDay: busiest ? { date: busiest[0], count: busiest[1] } : null,
    monthly,
    hourly,
    weekdays,
    nightOwlShare: share(night),
    earlyBirdShare: share(sum(hourly.slice(5, 9))),
    weekendShare: share(weekdays[0] + weekdays[6]),
    firstMove,
    lastMove,
    longestBreak: longestGap([...perDay.keys()]),
    gasSui,
    gasUsd: price !== null ? gasSui * price : null,
    avgGasSui: unique.length ? gasSui / unique.length : 0,
    valueMovedUsd: price !== null ? suiOut * price + stableOutUsd : null,
    suiPrice: price,
    topApps: top(appCounts, 5),
    distinctApps: appCounts.size,
    categories,
    transferTxs: unique.length - appTxs,
    topTokens: top(tokenCounts, 5),
    distinctTokens: tokenCounts.size,
    btcTxs,
    btcSymbols: [...btcSymbols],
    walrusTxs,
    deepbookTxs,
    packagesPublished: published,
    packagesUpgraded: upgraded,
  }
}
