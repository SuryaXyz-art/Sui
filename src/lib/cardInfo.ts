// Static card data shared by the app and the share-preview functions in /api.
// No imports here, so the server code can use it without pulling in the app.

export type GlyphKind =
  | 'blocks' | 'gear' | 'whale' | 'coin' | 'book' | 'box' | 'vault'
  | 'swap' | 'moon' | 'compass' | 'drop' | 'ghost'

export interface ArchetypeInfo {
  id: string
  title: string
  tagline: string // one punchy line on the card
  blurb: string // a short paragraph on the reveal screen
  colors: [string, string] // card gradient: deep, bright
  glyph: GlyphKind
  emoji: string // used in share text and preview images
}

export const ARCHETYPES: Record<string, ArchetypeInfo> = {
  architect: {
    id: 'architect', title: 'The Architect', glyph: 'blocks', emoji: '🧱',
    colors: ['#0a1f4d', '#298DFF'],
    tagline: 'You didn’t just use Sui. You built on it.',
    blurb: 'While everyone else was clicking buttons, you were writing Move and shipping it to mainnet. Builders like you are why the rest of us have anything to click.',
  },
  machine: {
    id: 'machine', title: 'The Machine', glyph: 'gear', emoji: '⚙️',
    colors: ['#0d1420', '#5b6f8c'],
    tagline: 'Sleep is optional. Blocks are not.',
    blurb: 'Your wallet doesn’t rest, and neither do the validators trying to keep up with it. Sub-second finality was made for you.',
  },
  whale: {
    id: 'whale', title: 'The Whale', glyph: 'whale', emoji: '🐋',
    colors: ['#041a3a', '#1d6fd8'],
    tagline: 'When you move, the pools notice.',
    blurb: 'Big swims make big waves. You moved serious value across Sui this year, and somewhere a liquidity pool felt it.',
  },
  bitcoin: {
    id: 'bitcoin', title: 'The Bitcoin Pioneer', glyph: 'coin', emoji: '₿',
    colors: ['#2a1704', '#f7931a'],
    tagline: 'You brought Bitcoin into the water.',
    blurb: 'Bitcoin used to just sit there. You put it to work on Sui, early, while most people were still reading the announcement.',
  },
  orderbook: {
    id: 'orderbook', title: 'The Orderbook Sniper', glyph: 'book', emoji: '🎯',
    colors: ['#04211f', '#1fc7a5'],
    tagline: 'Limit orders. Unlimited focus.',
    blurb: 'You went straight to the source and traded on DeepBook, Sui’s on-chain order book. Precise, patient, a little bit ruthless.',
  },
  keeper: {
    id: 'keeper', title: 'The Storage Keeper', glyph: 'box', emoji: '📦',
    colors: ['#140d3a', '#7b61ff'],
    tagline: 'Your data lives on Walrus now.',
    blurb: 'Most people store memes on someone else’s server. You stored data on Walrus, decentralised and yours to keep.',
  },
  lender: {
    id: 'lender', title: 'The Yield Farmer', glyph: 'vault', emoji: '🌾',
    colors: ['#062615', '#2fbf68'],
    tagline: 'Your coins never took a day off.',
    blurb: 'Supply, borrow, repeat. You treated Sui’s lending markets like a garden and spent the year tending it.',
  },
  alchemist: {
    id: 'alchemist', title: 'The Alchemist', glyph: 'swap', emoji: '⚗️',
    colors: ['#25082c', '#c85cff'],
    tagline: 'Turning one token into another, all year long.',
    blurb: 'Swap in, swap out, find the route, catch the move. You know which pools are deep and which ones bite.',
  },
  owl: {
    id: 'owl', title: 'The Night Owl', glyph: 'moon', emoji: '🦉',
    colors: ['#070a26', '#3b4bd8'],
    tagline: 'Your best moves happen after midnight.',
    blurb: 'While your timezone slept, you were on chain. The quiet hours are yours, and the blocks don’t mind the company.',
  },
  explorer: {
    id: 'explorer', title: 'The Explorer', glyph: 'compass', emoji: '🧭',
    colors: ['#04222e', '#2bb5d8'],
    tagline: 'If it launched on Sui, you tried it.',
    blurb: 'New app? You were there. You wandered the whole ecosystem this year, and your wallet has the passport stamps to prove it.',
  },
  regular: {
    id: 'regular', title: 'The Regular', glyph: 'drop', emoji: '💧',
    colors: ['#08193a', '#298DFF'],
    tagline: 'Steady, reliable, always on Sui.',
    blurb: 'No drama, no burnout, just showing up. Every ecosystem runs on people like you.',
  },
  ghost: {
    id: 'ghost', title: 'The Ghost', glyph: 'ghost', emoji: '👻',
    colors: ['#14181f', '#6C7584'],
    tagline: 'Barely seen. Never forgotten.',
    blurb: 'You kept a low profile on Sui this year. That’s fine: the water’s still warm, and 2027 is wide open.',
  },
}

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

export interface BadgeInfo {
  id: string
  emoji: string
  name: string
  desc: string
}

// Achievements a wallet can unlock. The rules live in badges.ts.
export const BADGES: BadgeInfo[] = [
  { id: 'og', emoji: '💎', name: 'OG', desc: 'On Sui mainnet since 2023' },
  { id: 'builder', emoji: '🧱', name: 'Builder', desc: 'Published a Move package' },
  { id: 'streak', emoji: '🔥', name: 'On Fire', desc: '7+ days in a row on chain' },
  { id: 'yearround', emoji: '📅', name: 'Year-Rounder', desc: 'Active in 10+ months' },
  { id: 'speedrun', emoji: '⚡', name: 'Speedrunner', desc: '100+ transactions in one day' },
  { id: 'explorer', emoji: '🧭', name: 'Passport Full', desc: 'Used 10+ apps' },
  { id: 'tokens', emoji: '🪙', name: 'Token Hunter', desc: 'Touched 10+ tokens' },
  { id: 'bigmover', emoji: '🐋', name: 'Big Mover', desc: 'Moved $10K+' },
  { id: 'btc', emoji: '₿', name: 'BTCfi', desc: 'Used Bitcoin on Sui' },
  { id: 'walrus', emoji: '🦭', name: 'Walrus Rider', desc: 'Stored data on Walrus' },
  { id: 'deepbook', emoji: '📖', name: 'Book Trader', desc: 'Traded on DeepBook' },
  { id: 'collector', emoji: '🖼️', name: 'Collector', desc: 'Holds 10+ NFTs' },
  { id: 'named', emoji: '🏷️', name: 'Named', desc: 'Owns a SuiNS name' },
  { id: 'tester', emoji: '🧪', name: 'Testnet Vet', desc: 'Used testnet before mainnet' },
  { id: 'earlybird', emoji: '🌅', name: 'Early Bird', desc: '20%+ of moves between 5 and 9 am' },
  { id: 'nightshift', emoji: '🌙', name: 'Night Shift', desc: '20%+ of moves after midnight' },
  { id: 'weekend', emoji: '🏖️', name: 'Weekend Warrior', desc: '40%+ of moves on weekends' },
  { id: 'cheap', emoji: '🤑', name: 'Gas Saver', desc: '50+ transactions for under $1 of gas' },
  { id: 'oops', emoji: '😅', name: 'Learning by Doing', desc: '5+ failed transactions' },
]

export const BADGE_BY_ID: Record<string, BadgeInfo> = Object.fromEntries(BADGES.map((b) => [b.id, b]))
