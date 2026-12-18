import { gql } from './gql'

// NFTs the wallet holds on mainnet: objects it owns directly, plus items in
// kiosks it owns (most Sui collections live in kiosks). Images come from each
// object's Display metadata.

export interface Nft {
  id: string
  name: string
  image: string
  collection: string
}

const MAX_OWNED_PAGES = 6 // 300 owned objects
const MAX_KIOSKS = 5
const MAX_NFTS = 40

interface DisplayOutput {
  name?: string
  image_url?: string
  image?: string
}

interface ObjNode {
  address: string
  contents: { type: { repr: string }; json: unknown; display: { output: DisplayOutput | null } | null } | null
}

const OWNED_QUERY = `query($a:SuiAddress!,$after:String){ address(address:$a){
  objects(first:50, after:$after){ pageInfo { hasNextPage endCursor }
    nodes { address contents { type { repr } json display { output } } } }
} }`

const KIOSK_QUERY = `query($k:SuiAddress!){ address(address:$k){
  dynamicFields(first:50){ nodes { value { __typename ... on MoveObject {
    address contents { type { repr } json display { output } } } } } }
} }`

// Types whose Display image isn't a picture worth showing.
const SKIP_TYPE = /::coin::Coin<|::site::Site$|kiosk::KioskOwnerCap|personal_kiosk::PersonalKioskCap/

export function normalizeImage(url: string): string {
  const u = url.trim()
  if (u.startsWith('ipfs://')) return 'https://ipfs.io/ipfs/' + u.slice(7).replace(/^ipfs\//, '')
  if (u.startsWith('ar://')) return 'https://arweave.net/' + u.slice(5)
  return u
}

function collectionName(typeRepr: string): string {
  // "0xabc::suifrens::SuiFren<...>" -> "SuiFren"
  const base = typeRepr.split('<')[0]
  const parts = base.split('::')
  return parts[parts.length - 1] ?? base
}

function toNft(node: ObjNode): Nft | null {
  const c = node.contents
  if (!c || SKIP_TYPE.test(c.type.repr)) return null
  const out = c.display?.output
  const raw = out?.image_url ?? out?.image
  if (!raw || !/^(https?:|ipfs:|ar:|data:image)/.test(raw)) return null
  return {
    id: node.address,
    name: out?.name?.trim() || collectionName(c.type.repr),
    image: normalizeImage(raw),
    collection: collectionName(c.type.repr),
  }
}

// Kiosk owner caps hold the kiosk id in a field called "for", sometimes nested.
function findKioskId(json: unknown): string | null {
  if (!json || typeof json !== 'object') return null
  const obj = json as Record<string, unknown>
  if (typeof obj.for === 'string') return obj.for
  for (const v of Object.values(obj)) {
    const found = findKioskId(v)
    if (found) return found
  }
  return null
}

export async function fetchNfts(address: string): Promise<Nft[]> {
  const nfts: Nft[] = []
  const kiosks: string[] = []
  let after: string | null = null

  try {
    for (let page = 0; page < MAX_OWNED_PAGES; page++) {
      const data: { address: { objects: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: ObjNode[] } } | null } =
        await gql(OWNED_QUERY, { a: address, after })
      const conn = data.address?.objects
      if (!conn) break
      for (const n of conn.nodes) {
        const type = n.contents?.type.repr ?? ''
        if (/kiosk::KioskOwnerCap|personal_kiosk::PersonalKioskCap/.test(type)) {
          const id = findKioskId(n.contents?.json)
          if (id && kiosks.length < MAX_KIOSKS) kiosks.push(id)
          continue
        }
        const nft = toNft(n)
        if (nft) nfts.push(nft)
      }
      if (!conn.pageInfo.hasNextPage) break
      after = conn.pageInfo.endCursor
    }

    const kioskItems = await Promise.all(
      kiosks.map(async (k) => {
        try {
          const data = await gql<{ address: { dynamicFields: { nodes: Array<{ value: (ObjNode & { __typename: string }) | null }> } } | null }>(
            KIOSK_QUERY,
            { k },
          )
          return (data.address?.dynamicFields.nodes ?? [])
            .map((n) => (n.value?.__typename === 'MoveObject' ? toNft(n.value) : null))
            .filter((n): n is Nft => n !== null)
        } catch {
          return []
        }
      }),
    )
    // Kiosk items first: they're usually the collectibles people care about.
    nfts.unshift(...kioskItems.flat())
  } catch {
    // NFTs are a bonus; the recap still works without them.
  }

  const seen = new Set<string>()
  return nfts.filter((n) => (seen.has(n.id) ? false : (seen.add(n.id), true))).slice(0, MAX_NFTS)
}

// Loads an image through CORS and returns it as a data URL, so it can be
// drawn into the downloadable card. Returns null when the host doesn't allow it.
export async function toDataUrl(url: string, timeoutMs = 8000): Promise<string | null> {
  if (url.startsWith('data:image')) return url
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const res = await fetch(url, { mode: 'cors', signal: ctrl.signal })
    if (!res.ok) return null
    const blob = await res.blob()
    if (!blob.type.startsWith('image/') || blob.size > 8_000_000) return null
    return await new Promise((resolve) => {
      const r = new FileReader()
      r.onload = () => resolve(typeof r.result === 'string' ? r.result : null)
      r.onerror = () => resolve(null)
      r.readAsDataURL(blob)
    })
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

// Picks the first NFT whose image can be used on the downloadable card.
export async function pickCardArt(nfts: Nft[], limit = 8): Promise<{ nft: Nft; dataUrl: string } | null> {
  for (const nft of nfts.slice(0, limit)) {
    const dataUrl = await toDataUrl(nft.image)
    if (dataUrl) return { nft, dataUrl }
  }
  return null
}
