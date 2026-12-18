// Network endpoints and fixed data for the 2026 recap.

export const GRAPHQL_URL = 'https://graphql.mainnet.sui.io/graphql'
export const TESTNET_GRAPHQL_URL = 'https://graphql.testnet.sui.io/graphql'
export const MVR_URL = 'https://mainnet.mvr.mystenlabs.com/v1/reverse-resolution/bulk'
export const PRICE_URL = 'https://api.coingecko.com/api/v3/simple/price?ids=sui&vs_currencies=usd'

export const YEAR = 2026

// First mainnet checkpoint of each month of 2026 (UTC), found by binary search
// over checkpoint timestamps. Index 0 = January.
export const MONTH_START_CHECKPOINTS = [
  229588356, 240388642, 249800204, 260225511, 270782214, 281683320,
  293239450, 305319523, 317287616, 328848249, 340305464, 351012384,
]

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

// The public endpoint returns at most 50 transactions per page and rate-limits
// bursts, so heavy wallets are capped per month and requests are throttled.
export const PAGE_SIZE = 50
export const MAX_PAGES_PER_MONTH = 8 // 400 transactions per month per wallet
export const MAX_CONCURRENT_REQUESTS = 3
export const MAX_WALLETS = 3

export const MIST_PER_SUI = 1_000_000_000

export const SUI_COIN_TYPE =
  '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI'

export const FRAMEWORK_PACKAGES = new Set([
  '0x0000000000000000000000000000000000000000000000000000000000000001',
  '0x0000000000000000000000000000000000000000000000000000000000000002',
  '0x0000000000000000000000000000000000000000000000000000000000000003',
])
