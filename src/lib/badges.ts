import type { WrappedStats } from './stats'
import { BADGES, type BadgeInfo } from './cardInfo'

const RULES: Record<string, (s: WrappedStats, nftCount: number) => boolean> = {
  og: (s) => !!s.firstEverTx && new Date(s.firstEverTx).getUTCFullYear() <= 2023,
  builder: (s) => s.packagesPublished + s.packagesUpgraded > 0,
  streak: (s) => s.longestStreak >= 7,
  yearround: (s) => s.activeMonths >= 10,
  speedrun: (s) => (s.busiestDay?.count ?? 0) >= 100,
  explorer: (s) => s.distinctApps >= 10,
  tokens: (s) => s.distinctTokens >= 10,
  bigmover: (s) => (s.valueMovedUsd ?? 0) >= 10_000,
  btc: (s) => s.btcTxs > 0,
  walrus: (s) => s.walrusTxs > 0,
  deepbook: (s) => s.deepbookTxs > 0,
  collector: (_s, n) => n >= 10,
  named: (s) => !!s.suinsName,
  tester: (s) => !!s.testnetFirstTx && (!s.firstEverTx || s.testnetFirstTx < s.firstEverTx),
  earlybird: (s) => s.txCount >= 20 && s.earlyBirdShare >= 0.2,
  nightshift: (s) => s.txCount >= 20 && s.nightOwlShare >= 0.2,
  weekend: (s) => s.txCount >= 20 && s.weekendShare >= 0.4,
  cheap: (s) => s.txCount >= 50 && s.gasUsd !== null && s.gasUsd < 1,
  oops: (s) => s.failedTxs >= 5,
}

// Unlocked badges, in the order listed in cardInfo (rarest-feeling first).
export function earnedBadges(s: WrappedStats, nftCount: number): BadgeInfo[] {
  return BADGES.filter((b) => RULES[b.id]?.(s, nftCount))
}
