import { gql } from './gql'
import { MAX_PAGES_PER_MONTH, MONTH_START_CHECKPOINTS, PAGE_SIZE, TESTNET_GRAPHQL_URL } from './config'

// One transaction sent by the wallet, reduced to what the recap needs.
export interface RawTx {
  digest: string
  timestamp: number
  success: boolean
  gasMist: number
  calls: Array<{ pkg: string; module: string; fn: string }>
  publishes: number
  upgrades: number
  balanceChanges: Array<{ coinType: string; amount: bigint }>
}

export interface WalletData {
  address: string
  suinsName: string | null
  firstEverTx: number | null // first mainnet activity, sent or received
  testnetFirstTx: number | null
  txs: RawTx[]
  cappedMonths: number[]
}

export type Progress = (done: number, total: number) => void

const ADDRESS_RE = /^0x[0-9a-fA-F]{1,64}$/

export function normalizeAddress(a: string): string {
  return '0x' + a.slice(2).toLowerCase().padStart(64, '0')
}

// Accepts 0x addresses, name.sui and @name (SuiNS short form).
export async function resolveInput(raw: string): Promise<string> {
  const input = raw.trim()
  if (ADDRESS_RE.test(input)) return normalizeAddress(input)

  let name = input.toLowerCase()
  if (name.startsWith('@')) name = name.slice(1) + '.sui'
  if (!name.endsWith('.sui')) name = name + '.sui'

  const data = await gql<{ nameRecord: { target: { address: string } | null } | null }>(
    `query($n:String!){ nameRecord(name:$n){ target { address } } }`,
    { n: name },
  )
  const address = data.nameRecord?.target?.address
  if (!address) throw new Error(`Couldn't find a wallet for "${input}". Check the name or paste the 0x address.`)
  return normalizeAddress(address)
}

// The wallet's first transaction of any kind (sent or received) on a network.
const FIRST_TX_QUERY = `query($a:SuiAddress!){ address(address:$a){
  transactions(first:1, relation:AFFECTED){ nodes { effects { timestamp } } }
} }`

const META_QUERY = `query($a:SuiAddress!){ address(address:$a){
  defaultNameRecord { domain }
  transactions(first:1, relation:AFFECTED){ nodes { effects { timestamp } } }
} }`

// First activity on testnet. The current testnet's history starts in May 2023.
export async function fetchTestnetFirstTx(address: string): Promise<number | null> {
  try {
    const data = await gql<{ address: { transactions: { nodes: Array<{ effects: { timestamp: string } }> } } | null }>(
      FIRST_TX_QUERY,
      { a: address },
      TESTNET_GRAPHQL_URL,
    )
    const t = data.address?.transactions.nodes[0]?.effects.timestamp
    return t ? Date.parse(t) : null
  } catch {
    return null
  }
}

const TX_QUERY = `query($a:SuiAddress!,$after:String,$from:UInt53!,$to:UInt53){ address(address:$a){
  transactions(first:${PAGE_SIZE}, after:$after, relation:SENT,
    filter:{ afterCheckpoint:$from, beforeCheckpoint:$to }){
    pageInfo { hasNextPage endCursor }
    nodes {
      digest
      effects {
        timestamp status
        gasEffects { gasSummary { computationCost storageCost storageRebate } }
        balanceChanges(first:20){ nodes { coinType { repr } amount owner { address } } }
      }
      kind { ... on ProgrammableTransaction { commands(first:30){ nodes {
        __typename
        ... on MoveCallCommand { function { name module { name package { address } } } }
      } } } }
    }
  }
} }`

interface TxNode {
  digest: string
  effects: {
    timestamp: string
    status: string
    gasEffects: { gasSummary: { computationCost: string; storageCost: string; storageRebate: string } } | null
    balanceChanges: { nodes: Array<{ coinType: { repr: string }; amount: string; owner: { address: string } | null }> }
  }
  kind: {
    commands?: {
      nodes: Array<{
        __typename: string
        function?: { name: string; module: { name: string; package: { address: string } } }
      }>
    }
  } | null
}

function toRawTx(node: TxNode, owner: string): RawTx {
  const gs = node.effects.gasEffects?.gasSummary
  const gasMist = gs ? Number(gs.computationCost) + Number(gs.storageCost) - Number(gs.storageRebate) : 0
  const calls: RawTx['calls'] = []
  let publishes = 0
  let upgrades = 0
  for (const c of node.kind?.commands?.nodes ?? []) {
    if (c.__typename === 'MoveCallCommand' && c.function) {
      calls.push({
        pkg: normalizeAddress(c.function.module.package.address),
        module: c.function.module.name,
        fn: c.function.name,
      })
    } else if (c.__typename === 'PublishCommand') publishes++
    else if (c.__typename === 'UpgradeCommand') upgrades++
  }
  const balanceChanges = node.effects.balanceChanges.nodes
    .filter((b) => b.owner && normalizeAddress(b.owner.address) === owner)
    .map((b) => ({ coinType: b.coinType.repr, amount: BigInt(b.amount) }))
  return {
    digest: node.digest,
    timestamp: Date.parse(node.effects.timestamp),
    success: node.effects.status === 'SUCCESS',
    gasMist,
    calls,
    publishes,
    upgrades,
    balanceChanges,
  }
}

async function fetchMonth(address: string, month: number): Promise<{ txs: RawTx[]; capped: boolean }> {
  const from = MONTH_START_CHECKPOINTS[month] - 1
  const to = month < 11 ? MONTH_START_CHECKPOINTS[month + 1] : null
  const txs: RawTx[] = []
  let after: string | null = null
  for (let page = 0; page < MAX_PAGES_PER_MONTH; page++) {
    const data: { address: { transactions: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: TxNode[] } } | null } =
      await gql(TX_QUERY, { a: address, after, from, to })
    const conn = data.address?.transactions
    if (!conn) break
    for (const n of conn.nodes) txs.push(toRawTx(n, address))
    if (!conn.pageInfo.hasNextPage) return { txs, capped: false }
    after = conn.pageInfo.endCursor
  }
  return { txs, capped: true }
}

export async function fetchWallet(address: string, onMonthDone: () => void): Promise<WalletData> {
  const testnetPromise = fetchTestnetFirstTx(address)
  const meta = await gql<{
    address: {
      defaultNameRecord: { domain: string } | null
      transactions: { nodes: Array<{ effects: { timestamp: string } }> }
    } | null
  }>(META_QUERY, { a: address })

  const months = await Promise.all(
    MONTH_START_CHECKPOINTS.map(async (_, m) => {
      const r = await fetchMonth(address, m)
      onMonthDone()
      return r
    }),
  )

  const first = meta.address?.transactions.nodes[0]?.effects.timestamp
  return {
    address,
    suinsName: meta.address?.defaultNameRecord?.domain ?? null,
    firstEverTx: first ? Date.parse(first) : null,
    testnetFirstTx: await testnetPromise,
    txs: months.flatMap((m) => m.txs),
    cappedMonths: months.flatMap((m, i) => (m.capped ? [i] : [])),
  }
}
