import type { WrappedStats } from './stats'
import { ARCHETYPES, TIERS, type ArchetypeInfo, type Tier } from './cardInfo'

export { TIERS, type Tier }
export type { GlyphKind } from './cardInfo'

export interface Archetype extends ArchetypeInfo {
  why: string // the stat that earned it
}

const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 })
const plural = (n: number, word: string) => `${fmt(n)} ${word}${n === 1 ? '' : 's'}`
const make = (id: string, why: string): Archetype => ({ ...ARCHETYPES[id], why })

type Rule = (s: WrappedStats) => Archetype | null

// Checked in order: the first rule that matches decides the card.
const RULES: Rule[] = [
  (s) =>
    s.packagesPublished + s.packagesUpgraded > 0
      ? make('architect', `${plural(s.packagesPublished, 'package')} published · ${fmt(s.packagesUpgraded)} upgraded`)
      : null,
  (s) =>
    s.txCount >= 3000 || (s.activeDays > 0 && s.txCount / s.activeDays >= 60)
      ? make('machine', `${fmt(s.txCount)}${s.capped ? '+' : ''} transactions in one year`)
      : null,
  (s) => ((s.valueMovedUsd ?? 0) >= 100_000 ? make('whale', `About $${fmt(s.valueMovedUsd ?? 0)} moved`) : null),
  (s) =>
    s.btcTxs >= 2
      ? make('bitcoin', `${plural(s.btcTxs, 'transaction')} with ${s.btcSymbols.slice(0, 2).join(' & ') || 'BTC on Sui'}`)
      : null,
  (s) => (s.deepbookTxs >= 10 ? make('orderbook', `${fmt(s.deepbookTxs)} DeepBook transactions`) : null),
  (s) => (s.walrusTxs >= 2 ? make('keeper', plural(s.walrusTxs, 'Walrus storage transaction')) : null),
  (s) =>
    s.categories.lending + s.categories.perps >= 15 && s.categories.lending >= s.categories.dex
      ? make('lender', `${fmt(s.categories.lending)} lending transactions`)
      : null,
  (s) =>
    s.categories.dex + s.categories.perps >= 20
      ? make('alchemist', `${fmt(s.categories.dex + s.categories.perps)} trades and swaps`)
      : null,
  (s) =>
    s.txCount >= 20 && s.nightOwlShare >= 0.35
      ? make('owl', `${Math.round(s.nightOwlShare * 100)}% of transactions between midnight and 5 am`)
      : null,
  (s) => (s.distinctApps >= 10 && s.txCount >= 30 ? make('explorer', `${s.distinctApps} different apps`) : null),
  (s) =>
    s.txCount >= 10 ? make('regular', `Active ${plural(s.activeDays, 'day')} across ${plural(s.activeMonths, 'month')}`) : null,
]

const GHOST = (s: WrappedStats): Archetype =>
  make('ghost', s.txCount ? `Just ${plural(s.txCount, 'transaction')} this year` : 'No transactions in 2026, yet')

export function pickArchetype(s: WrappedStats): Archetype {
  for (const rule of RULES) {
    const a = rule(s)
    if (a) return a
  }
  return GHOST(s)
}

// A 0–100 score from activity, breadth, consistency and history.
export function suiScore(s: WrappedStats): number {
  const log = (x: number, max: number) => Math.min(1, Math.log10(1 + x) / Math.log10(1 + max))
  const activity = log(s.txCount, 2000) * 30
  const breadth = log(s.distinctApps, 25) * 20
  const consistency = (s.activeMonths / 12) * 15 + log(s.activeDays, 200) * 10
  const value = log(s.valueMovedUsd ?? 0, 1_000_000) * 10
  const ogYears = s.firstEverTx ? Math.max(0, (Date.UTC(2027, 0, 1) - s.firstEverTx) / (365 * 86_400_000)) : 0
  const history = Math.min(1, ogYears / 3.5) * 10
  const builder = s.packagesPublished + s.packagesUpgraded > 0 ? 5 : 0
  return Math.round(Math.min(100, activity + breadth + consistency + value + history + builder))
}

export function tierFor(score: number): Tier {
  if (score >= 85) return TIERS[4]
  if (score >= 65) return TIERS[3]
  if (score >= 45) return TIERS[2]
  if (score >= 25) return TIERS[1]
  return TIERS[0]
}

// A stable card number from the first wallet address, e.g. "No. 0427".
export function cardNumber(address: string): string {
  let h = 2166136261
  for (let i = 0; i < address.length; i++) h = Math.imul(h ^ address.charCodeAt(i), 16777619)
  return String((h >>> 0) % 10000).padStart(4, '0')
}
