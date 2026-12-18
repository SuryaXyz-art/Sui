import { GRAPHQL_URL, MAX_CONCURRENT_REQUESTS } from './config'

// A small request queue: at most MAX_CONCURRENT_REQUESTS in flight, and
// automatic retries with backoff when the public endpoint rate-limits us.

let active = 0
const waiting: Array<() => void> = []

async function acquire(): Promise<void> {
  if (active < MAX_CONCURRENT_REQUESTS) {
    active++
    return
  }
  await new Promise<void>((resolve) => waiting.push(resolve))
  active++
}

function release(): void {
  active--
  const next = waiting.shift()
  if (next) next()
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export class GraphQLError extends Error {}

export async function gql<T>(query: string, variables: Record<string, unknown> = {}, url: string = GRAPHQL_URL): Promise<T> {
  await acquire()
  try {
    let delay = 1000
    for (let attempt = 0; ; attempt++) {
      let res: Response
      try {
        res = await fetch(url, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ query, variables }),
        })
      } catch (err) {
        if (attempt >= 4) throw err
        await sleep(delay)
        delay *= 2
        continue
      }
      if ((res.status === 429 || res.status >= 500) && attempt < 6) {
        await sleep(delay + Math.random() * 500)
        delay = Math.min(delay * 2, 15000)
        continue
      }
      if (!res.ok) throw new GraphQLError(`Sui GraphQL returned HTTP ${res.status}`)
      const json = (await res.json()) as { data?: T; errors?: Array<{ message: string }> }
      if (json.errors?.length) throw new GraphQLError(json.errors.map((e) => e.message).join('; '))
      return json.data as T
    }
  } finally {
    release()
  }
}
