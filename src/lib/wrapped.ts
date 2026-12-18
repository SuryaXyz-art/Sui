import { MAX_WALLETS } from './config'
import { fetchWallet, resolveInput, type Progress } from './fetchWallet'
import { fetchSuiPrice, lookupCoins, lookupMvrNames } from './labels'
import { computeStats, favouriteApp, packagesAndCoins, type WrappedStats } from './stats'
import { pickArchetype, suiScore, tierFor, type Archetype, type Tier } from './archetypes'
import { fetchNfts, pickCardArt, type Nft } from './nfts'
import { earnedBadges } from './badges'
import type { BadgeInfo } from './cardInfo'
import { encodeShare, toDays } from './share'

export interface Wrapped {
  displayName: string
  stats: WrappedStats
  archetype: Archetype
  score: number
  tier: Tier
  nfts: Nft[]
  // The NFT shown on the card, already loaded as a data URL so it exports.
  cardArt: { nft: Nft; dataUrl: string } | null
  badges: BadgeInfo[]
  // What friends type to see this Wrapped: a SuiNS name if there is one.
  wallet: string
}

// The short code in share links (/s/<code>).
export function shareCode(w: Wrapped): string {
  const s = w.stats
  return encodeShare({
    v: 1,
    n: w.displayName,
    a: w.archetype.id,
    t: w.tier.rank,
    s: w.score,
    x: s.txCount,
    c: s.capped,
    d: s.activeDays,
    p: s.distinctApps,
    k: s.longestStreak,
    top: favouriteApp(s),
    m: toDays(s.firstEverTx),
    tn: toDays(s.testnetFirstTx),
    b: w.badges.map((b) => b.id),
    w: w.wallet,
  })
}

export function splitInputs(raw: string): string[] {
  return [...new Set(raw.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean))]
}

export async function buildWrapped(rawInputs: string[], displayName: string, onProgress: Progress): Promise<Wrapped> {
  const inputs = rawInputs.slice(0, MAX_WALLETS)
  if (!inputs.length) throw new Error('Add at least one wallet address or SuiNS name.')

  const addresses = [...new Set(await Promise.all(inputs.map(resolveInput)))]
  const total = addresses.length * 12 + 1
  let done = 0
  const tick = () => onProgress(++done, total)
  onProgress(0, total)

  const pricePromise = fetchSuiPrice()
  const nftsPromise = Promise.all(addresses.map(fetchNfts)).then((lists) => lists.flat())
  const wallets = await Promise.all(addresses.map((a) => fetchWallet(a, tick)))

  const { packages, coinTypes } = packagesAndCoins(wallets)
  const [mvr, coins, suiPrice, nfts] = await Promise.all([
    lookupMvrNames(packages),
    lookupCoins(coinTypes),
    pricePromise,
    nftsPromise,
  ])
  const cardArt = await pickCardArt(nfts)
  tick()

  const stats = computeStats(wallets, { mvr, coins, suiPrice })
  const score = suiScore(stats)
  // A SuiNS name the user typed beats the short address.
  const typedName = inputs.find((i) => !/^0x[0-9a-f]+$/i.test(i))
  const bare = typedName?.toLowerCase().replace(/^@/, '')
  const typedSuins = bare ? (bare.endsWith('.sui') ? bare : bare + '.sui') : null
  const name =
    displayName.trim() ||
    stats.suinsName ||
    typedSuins ||
    `${addresses[0].slice(0, 6)}…${addresses[0].slice(-4)}`
  return {
    displayName: name,
    stats,
    archetype: pickArchetype(stats),
    score,
    tier: tierFor(score),
    nfts,
    cardArt,
    badges: earnedBadges(stats, nfts.length),
    wallet: addresses.length === 1 ? (stats.suinsName ?? typedSuins ?? addresses[0]) : addresses[0],
  }
}
