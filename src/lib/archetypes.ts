import type { WrappedStats } from './stats'

export interface Archetype {
  id: string
  title: string
  tagline: string // one punchy line on the card
  blurb: string // a short paragraph on the reveal screen
  why: string // the stat that earned it
  colors: [string, string] // card gradient: deep, bright
  glyph: GlyphKind
}

export type GlyphKind =
  | 'blocks' | 'gear' | 'whale' | 'coin' | 'book' | 'box' | 'vault'
  | 'swap' | 'moon' | 'compass' | 'drop' | 'ghost'

export interface Tier {
  name: string
  rank: number // 0 = lowest
  color: string
  depth: string // flavour text for the tier
}

// Water-themed tiers, because "Sui" means water. Based on the Sui score,
// not on how many people hold each tier.
export const TIERS: Tier[] = [
  { name: 'Droplet', rank: 0, color: '#a9c1d6', depth: 'Every ocean starts with one drop.' },
  { name: 'Stream', rank: 1, color: '#7fd8ff', depth: 'Picking up speed.' },
  { name: 'Wave', rank: 2, color: '#298DFF', depth: 'You made a splash this year.' },
  { name: 'Tide', rank: 3, color: '#b79bff', depth: 'The chain moved with you.' },
  { name: 'Abyss', rank: 4, color: '#ffd36e', depth: 'The deepest water. Very few get here.' },
]

const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 })
const plural = (n: number, word: string) => `${fmt(n)} ${word}${n === 1 ? '' : 's'}`

type Rule = (s: WrappedStats) => Archetype | null

// Checked in order: the first rule that matches decides the card.
const RULES: Rule[] = [
  (s) =>
    s.packagesPublished + s.packagesUpgraded > 0
      ? {
          id: 'architect', title: 'The Architect', glyph: 'blocks',
          colors: ['#0a1f4d', '#298DFF'],
          tagline: 'You didn’t just use Sui. You built on it.',
          blurb: 'While everyone else was clicking buttons, you were writing Move and shipping it to mainnet. Builders like you are why the rest of us have anything to click.',
          why: `${plural(s.packagesPublished, 'package')} published · ${fmt(s.packagesUpgraded)} upgraded`,
        }
      : null,
  (s) =>
    s.txCount >= 3000 || (s.activeDays > 0 && s.txCount / s.activeDays >= 60)
      ? {
          id: 'machine', title: 'The Machine', glyph: 'gear',
          colors: ['#0d1420', '#5b6f8c'],
          tagline: 'Sleep is optional. Blocks are not.',
          blurb: 'Your wallet doesn’t rest, and neither do the validators trying to keep up with it. Sub-second finality was made for you.',
          why: `${fmt(s.txCount)}${s.capped ? '+' : ''} transactions in one year`,
        }
      : null,
  (s) =>
    (s.valueMovedUsd ?? 0) >= 100_000
      ? {
          id: 'whale', title: 'The Whale', glyph: 'whale',
          colors: ['#041a3a', '#1d6fd8'],
          tagline: 'When you move, the pools notice.',
          blurb: 'Big swims make big waves. You moved serious value across Sui this year, and somewhere a liquidity pool felt it.',
          why: `About $${fmt(s.valueMovedUsd ?? 0)} moved`,
        }
      : null,
  (s) =>
    s.btcTxs >= 2
      ? {
          id: 'bitcoin', title: 'The Bitcoin Pioneer', glyph: 'coin',
          colors: ['#2a1704', '#f7931a'],
          tagline: 'You brought Bitcoin into the water.',
          blurb: 'Bitcoin used to just sit there. You put it to work on Sui, early, while most people were still reading the announcement.',
          why: `${plural(s.btcTxs, 'transaction')} with ${s.btcSymbols.slice(0, 2).join(' & ') || 'BTC on Sui'}`,
        }
      : null,
  (s) =>
    s.deepbookTxs >= 10
      ? {
          id: 'orderbook', title: 'The Orderbook Sniper', glyph: 'book',
          colors: ['#04211f', '#1fc7a5'],
          tagline: 'Limit orders. Unlimited focus.',
          blurb: 'You went straight to the source and traded on DeepBook, Sui’s on-chain order book. Precise, patient, a little bit ruthless.',
          why: `${fmt(s.deepbookTxs)} DeepBook transactions`,
        }
      : null,
  (s) =>
    s.walrusTxs >= 2
      ? {
          id: 'keeper', title: 'The Storage Keeper', glyph: 'box',
          colors: ['#140d3a', '#7b61ff'],
          tagline: 'Your data lives on Walrus now.',
          blurb: 'Most people store memes on someone else’s server. You stored data on Walrus, decentralised and yours to keep.',
          why: `${plural(s.walrusTxs, 'Walrus storage transaction')}`,
        }
      : null,
  (s) =>
    s.categories.lending + s.categories.perps >= 15 && s.categories.lending >= s.categories.dex
      ? {
          id: 'lender', title: 'The Yield Farmer', glyph: 'vault',
          colors: ['#062615', '#2fbf68'],
          tagline: 'Your coins never took a day off.',
          blurb: 'Supply, borrow, repeat. You treated Sui’s lending markets like a garden and spent the year tending it.',
          why: `${fmt(s.categories.lending)} lending transactions`,
        }
      : null,
  (s) =>
    s.categories.dex + s.categories.perps >= 20
      ? {
          id: 'alchemist', title: 'The Alchemist', glyph: 'swap',
          colors: ['#25082c', '#c85cff'],
          tagline: 'Turning one token into another, all year long.',
          blurb: 'Swap in, swap out, find the route, catch the move. You know which pools are deep and which ones bite.',
          why: `${fmt(s.categories.dex + s.categories.perps)} trades and swaps`,
        }
      : null,
  (s) =>
    s.txCount >= 20 && s.nightOwlShare >= 0.35
      ? {
          id: 'owl', title: 'The Night Owl', glyph: 'moon',
          colors: ['#070a26', '#3b4bd8'],
          tagline: 'Your best moves happen after midnight.',
          blurb: 'While your timezone slept, you were on chain. The quiet hours are yours, and the blocks don’t mind the company.',
          why: `${Math.round(s.nightOwlShare * 100)}% of transactions between midnight and 5 am`,
        }
      : null,
  (s) =>
    s.distinctApps >= 10 && s.txCount >= 30
      ? {
          id: 'explorer', title: 'The Explorer', glyph: 'compass',
          colors: ['#04222e', '#2bb5d8'],
          tagline: 'If it launched on Sui, you tried it.',
          blurb: 'New app? You were there. You wandered the whole ecosystem this year, and your wallet has the passport stamps to prove it.',
          why: `${s.distinctApps} different apps`,
        }
      : null,
  (s) =>
    s.txCount >= 10
      ? {
          id: 'regular', title: 'The Regular', glyph: 'drop',
          colors: ['#08193a', '#298DFF'],
          tagline: 'Steady, reliable, always on Sui.',
          blurb: 'No drama, no burnout, just showing up. Every ecosystem runs on people like you.',
          why: `Active ${plural(s.activeDays, 'day')} across ${plural(s.activeMonths, 'month')}`,
        }
      : null,
]

const GHOST = (s: WrappedStats): Archetype => ({
  id: 'ghost', title: 'The Ghost', glyph: 'ghost',
  colors: ['#14181f', '#6C7584'],
  tagline: 'Barely seen. Never forgotten.',
  blurb: 'You kept a low profile on Sui this year. That’s fine: the water’s still warm, and 2027 is wide open.',
  why: s.txCount ? `Just ${plural(s.txCount, 'transaction')} this year` : 'No transactions in 2026, yet',
})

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
