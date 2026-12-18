import { useEffect, useRef, useState, type FormEvent } from 'react'
import './App.css'
import { buildWrapped, splitInputs, type Wrapped } from './lib/wrapped'
import { Story } from './components/Story'
import { Glyph, Icon } from './components/Glyph'
import { SuiDroplet, SuiLogo } from './components/Brand'
import { Ocean } from './components/Ocean'
import { TIERS } from './lib/archetypes'
import { MAX_WALLETS, YEAR } from './lib/config'
import { ARCHETYPES } from './lib/cardInfo'
import { decodeShare, type SharePayload } from './lib/share'

type View =
  | { kind: 'form'; error?: string }
  | { kind: 'loading'; done: number; total: number }
  | { kind: 'story'; wrapped: Wrapped }

const LOADING_LINES = [
  'Diving into the chain…',
  'Counting your transactions…',
  'Finding your favourite apps…',
  'Weighing your gas, all of it…',
  'Checking your NFTs and wallet age…',
  'Printing your card…',
]

const CARD_TYPES: Array<{ glyph: Parameters<typeof Glyph>[0]['kind']; name: string }> = [
  { glyph: 'blocks', name: 'Architect' },
  { glyph: 'gear', name: 'Machine' },
  { glyph: 'whale', name: 'Whale' },
  { glyph: 'coin', name: 'Bitcoin Pioneer' },
  { glyph: 'book', name: 'Orderbook Sniper' },
  { glyph: 'box', name: 'Storage Keeper' },
  { glyph: 'vault', name: 'Yield Farmer' },
  { glyph: 'swap', name: 'Alchemist' },
  { glyph: 'moon', name: 'Night Owl' },
  { glyph: 'compass', name: 'Explorer' },
  { glyph: 'drop', name: 'Regular' },
  { glyph: 'ghost', name: 'Ghost' },
]

// Turns network and GraphQL errors into something a person can act on.
function friendlyError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err)
  if (/^(Couldn't find|Add at least)/.test(message)) return message
  if (/429|rate.?limit|too many/i.test(message)) return 'The Sui network is busy right now. Give it a minute and try again.'
  if (/failed to fetch|networkerror|load failed|HTTP 5\d\d|timeout|timed out/i.test(message))
    return 'Couldn’t reach the Sui network. Check your connection and try again.'
  return 'Something went wrong while reading the chain. Please try again in a moment.'
}

function SharedBanner({ code, p, onOpen, onMine }: { code: string; p: SharePayload; onOpen: (w: string) => void; onMine: () => void }) {
  const a = ARCHETYPES[p.a] ?? ARCHETYPES.regular
  const tier = TIERS[p.t] ?? TIERS[0]
  const [imgOk, setImgOk] = useState(true)
  return (
    <section className="shared glass">
      <div className="shared-text">
        <span className="kicker">Shared with you</span>
        <h2>
          <span className="shared-glyph">
            <Glyph kind={a.glyph} size={30} color={tier.color} />
          </span>
          {p.n} is {a.title} <span style={{ color: tier.color }}>· {tier.name}</span>
        </h2>
        <p className="lead">
          {p.x.toLocaleString('en-US')}
          {p.c ? '+' : ''} transactions, {p.d} active days and a Sui score of {p.s}. Think you can beat it?
        </p>
        <div className="actions left">
          <button className="primary" onClick={onMine}>Make mine</button>
          {p.w && <button onClick={() => onOpen(p.w!)}>See {p.n.length > 18 ? 'their' : `${p.n}’s`} full Wrapped</button>}
        </div>
      </div>
      {imgOk && <img className="shared-img" src={`/api/og?d=${code}`} alt={`${p.n}'s Sui Wrapped card`} onError={() => setImgOk(false)} />}
    </section>
  )
}

function Header() {
  return (
    <header className="topbar">
      <div className="topbar-brand">
        <SuiLogo height={26} />
        <span className="topbar-tag">Wrapped {YEAR}</span>
      </div>
      <span className="topbar-note">Community edition</span>
    </header>
  )
}

export default function App() {
  const [view, setView] = useState<View>({ kind: 'form' })
  const [wallets, setWallets] = useState('')
  const [name, setName] = useState('')
  const [photo, setPhoto] = useState<string | null>(null)
  const walletBox = useRef<HTMLTextAreaElement>(null)
  // A share link (?s=) shows the sharer's card; ?w= opens a wallet directly.
  const [shared] = useState(() => {
    const code = new URLSearchParams(location.search).get('s')
    const p = decodeShare(code)
    return p && code ? { code, p } : null
  })

  async function run(inputs: string[], displayName: string) {
    if (!inputs.length) {
      setView({ kind: 'form', error: 'Add a wallet address or SuiNS name first.' })
      return
    }
    setView({ kind: 'loading', done: 0, total: 1 })
    try {
      const wrapped = await buildWrapped(inputs, displayName, (done, total) => setView({ kind: 'loading', done, total }))
      setView({ kind: 'story', wrapped })
      window.scrollTo(0, 0)
    } catch (err) {
      setView({ kind: 'form', error: friendlyError(err) })
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    run(splitInputs(wallets), name)
  }

  function openWallet(w: string) {
    setWallets(w)
    run([w], '')
  }

  function focusForm() {
    walletBox.current?.focus()
    walletBox.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const autoRan = useRef(false)
  useEffect(() => {
    if (autoRan.current) return
    autoRan.current = true
    const w = new URLSearchParams(location.search).get('w')
    if (w && /^[\w.@-]{1,80}$/.test(w)) openWallet(w)
    // Runs once on load; openWallet is stable enough for that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function pickPhoto(file: File | undefined) {
    if (!file) return
    // Read locally only: the picture is never uploaded anywhere.
    const reader = new FileReader()
    reader.onload = () => setPhoto(typeof reader.result === 'string' ? reader.result : null)
    reader.readAsDataURL(file)
  }

  let content
  if (view.kind === 'story') {
    content = (
      <Story
        wrapped={view.wrapped}
        photo={photo}
        onRestart={() => {
          setView({ kind: 'form' })
          window.scrollTo(0, 0)
        }}
      />
    )
  } else if (view.kind === 'loading') {
    const pct = Math.round((view.done / view.total) * 100)
    const line = LOADING_LINES[Math.min(LOADING_LINES.length - 1, Math.floor((pct / 100) * LOADING_LINES.length))]
    content = (
      <div className="center-fill">
        <div className="loader glass">
          <div className="loader-drop">
            <span className="ring r1" />
            <span className="ring r2" />
            <SuiDroplet height={64} />
          </div>
          <p className="lead">{line}</p>
          <div className="meter">
            <div style={{ width: `${pct}%` }} />
          </div>
          <p className="fine">Busy wallets can take up to a minute.</p>
        </div>
      </div>
    )
  } else {
    const entries = splitInputs(wallets)
    const count = entries.length
    // Spot typos while typing: an entry must look like an address or a name.
    const bad = entries.filter((w) => !/^0x[0-9a-fA-F]{1,64}$/.test(w) && !/^@?[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*(\.sui)?$/.test(w))
    content = (
      <div className="landing-wrap">
      {shared && <SharedBanner code={shared.code} p={shared.p} onOpen={openWallet} onMine={focusForm} />}
      <div className="landing">
        <section className="intro">
          <div className="eyebrow">
            <span className="dot" /> Your year on chain
          </div>
          <h1>
            Your {YEAR} on Sui,
            <br />
            <span className="grad">wrapped.</span>
          </h1>
          <p className="lead">
            Every swap, every streak, every late-night transaction. See your year on Sui and get the card that sums you up.
          </p>

          <form onSubmit={submit} className="form glass">
            <label>
              <span>Wallets</span>
              <textarea
                ref={walletBox}
                value={wallets}
                onChange={(e) => setWallets(e.target.value)}
                placeholder={'0x… address, name.sui or @name\nAdd up to 3, one per line'}
                rows={3}
              />
              {bad.length > 0 && <em className="warn">“{bad[0].slice(0, 24)}” doesn’t look like a Sui address or name.</em>}
              {count > MAX_WALLETS && <em className="warn">Only the first {MAX_WALLETS} will be used.</em>}
              {count === 0 && (
                <span className="try-row">
                  No wallet handy?{' '}
                  <button type="button" className="link-btn" onClick={() => setWallets('evan.sui')}>
                    Try evan.sui
                  </button>
                </span>
              )}
            </label>

            <div className="form-row">
              <label>
                <span>Name on your card</span>
                <input value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder="Optional" />
              </label>
              <label className="photo-pick">
                <span>Picture</span>
                <div className="photo-btn">
                  {photo ? <img src={photo} alt="" /> : <span>+ Add</span>}
                  <input type="file" accept="image/*" onChange={(e) => pickPhoto(e.target.files?.[0])} />
                </div>
              </label>
            </div>

            {view.error && <p className="error">{view.error}</p>}
            <button className="primary big-btn" type="submit" disabled={count === 0}>
              Make my Wrapped <Icon name="arrowRight" size={20} />
            </button>
            <p className="fine center">No wallet connection. No sign-in. Your picture never leaves this device.</p>
          </form>

          <ol className="steps">
            <li>
              <span className="step-icon"><Icon name="search" size={18} /></span>
              <b>Paste a wallet</b>
              <span>An address or a SuiNS name. Nothing to connect or sign.</span>
            </li>
            <li>
              <span className="step-icon"><Icon name="sparkle" size={18} /></span>
              <b>Relive your year</b>
              <span>Your stats, apps, badges and fun facts, slide by slide.</span>
            </li>
            <li>
              <span className="step-icon"><Icon name="share" size={18} /></span>
              <b>Share your card</b>
              <span>Post it on X with a link friends can open.</span>
            </li>
          </ol>
        </section>

        <section className="showcase">
          <div className="hero-art">
            <div className="hero-orb" />
            <span className="ring r1" />
            <span className="ring r2" />
            <span className="ring r3" />
            <div className="hero-drop">
              <SuiDroplet height={150} />
            </div>
            {(['whale', 'coin', 'swap', 'moon', 'box', 'compass'] as const).map((g, i) => (
              <div key={g} className={`orbit-chip o${i}`}>
                <Glyph kind={g} size={24} color="#e6f2ff" />
              </div>
            ))}
            <div className="hero-note glass">
              <b>Your NFTs, on your card</b>
              <span>We pull the NFTs from your wallet and kiosks and put your favourite on your card.</span>
            </div>
          </div>
          <div className="types glass">
            <div className="kicker">12 card types</div>
            <div className="type-grid">
              {CARD_TYPES.map((t) => (
                <div key={t.name} className="type-chip" title={`The ${t.name}`}>
                  <Glyph kind={t.glyph} size={26} color="#cfe6ff" />
                  <span>{t.name}</span>
                </div>
              ))}
            </div>
            <div className="tier-row">
              {TIERS.map((t) => (
                <span key={t.name} className="tier-chip" style={{ borderColor: t.color, color: t.color }}>
                  {t.name}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>
      </div>
    )
  }

  return (
    <>
      <Ocean />
      <main className="page">
        <Header />
        {content}
        <footer className="foot">
          Data from Sui mainnet. Community-made, not affiliated with or endorsed by Sui Foundation or Mysten Labs. Sui and the Sui logo belong to their owners.
        </footer>
      </main>
    </>
  )
}
