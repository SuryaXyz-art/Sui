import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode, type TouchEvent } from 'react'
import { toBlob } from 'html-to-image'
import { shareCode, type Wrapped } from '../lib/wrapped'
import { Card, type CardArt } from './Card'
import { toDataUrl, type Nft } from '../lib/nfts'
import { SuiDroplet, SuiLogo } from './Brand'
import { Glyph, Icon } from './Glyph'
import { BADGES } from '../lib/cardInfo'
import type { IconName } from '../lib/icons'
import { MONTH_NAMES, YEAR } from '../lib/config'
import { favouriteApp } from '../lib/stats'
import { busiestMonth, int, longDate, peakHour, sui, usd, walletAge } from '../lib/format'

interface Props {
  wrapped: Wrapped
  photo: string | null
  onRestart: () => void
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const COFFEE_USD = 4
const YEAR_MS = 365 * 86_400_000

function Slide({ kicker, children }: { kicker: string; children: ReactNode }) {
  return (
    <div className="slide glass">
      <div className="slide-drop" aria-hidden="true">
        <SuiDroplet height={240} />
      </div>
      <div className="kicker">{kicker}</div>
      <div className="slide-body">{children}</div>
    </div>
  )
}

function Pill({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <span className="pill">
      <Icon name={icon} size={16} />
      {children}
    </span>
  )
}

function IconList({ items }: { items: Array<[IconName, string]> }) {
  return (
    <ul className="facts">
      {items.map(([icon, text]) => (
        <li key={text}>
          <span className="fact-icon">
            <Icon name={icon} size={20} />
          </span>
          <p>{text}</p>
        </li>
      ))}
    </ul>
  )
}

function AgeTile({ label, first, note }: { label: string; first: number | null; note: string }) {
  return (
    <div className="age-tile">
      <span className="age-label">{label}</span>
      {first ? (
        <>
          <b>{walletAge(first)}</b>
          <span>since {longDate(first)}</span>
        </>
      ) : (
        <>
          <b className="dim">No activity yet</b>
          <span>{note}</span>
        </>
      )}
    </div>
  )
}

function NftThumb({ nft }: { nft: Nft }) {
  const [broken, setBroken] = useState(false)
  if (broken) return null
  return (
    <figure className="nft-thumb">
      <img src={nft.image} alt={nft.name} loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} />
      <figcaption>{nft.name}</figcaption>
    </figure>
  )
}

function Bars({ values, labels, titles, label }: { values: number[]; labels: string[]; titles: string[]; label: string }) {
  const max = Math.max(1, ...values)
  const best = values.indexOf(Math.max(...values))
  return (
    <div className="bars" role="img" aria-label={label}>
      {values.map((c, i) => (
        <div key={i} className="bar-col" title={`${titles[i]}: ${int(c)}`}>
          <div className={`bar${i === best && c > 0 ? ' best' : ''}`} style={{ height: `${Math.max(c ? 5 : 2, (c / max) * 100)}%` }} />
          <span>{labels[i]}</span>
        </div>
      ))}
    </div>
  )
}

function txLine(count: number, days: number, capped: boolean): string {
  if (count === 0) return 'Not a single one. The water was calm this year.'
  if (count < 10) return 'A light touch. Quality over quantity.'
  const perDay = count / Math.max(days, 1)
  if (perDay >= 20) return `That's ${capped ? 'over' : 'about'} ${int(perDay)} a day on the days you showed up. Relentless.`
  if (perDay >= 3) return `That's about ${int(perDay)} a day whenever you were on chain.`
  return 'Slow and steady. It adds up.'
}

// The best things about this wallet's year, said as a thank-you.
function highlights(w: Wrapped): Array<[IconName, string]> {
  const s = w.stats
  const out: Array<[IconName, string]> = []
  if (s.packagesPublished + s.packagesUpgraded > 0) out.push(['blocks', 'You shipped Move code to mainnet. Builders like you are how Sui grows.'])
  if (s.firstEverTx && Date.now() - s.firstEverTx > 2 * YEAR_MS)
    out.push(['diamond', `You’ve been on Sui for ${walletAge(s.firstEverTx)}. That kind of loyalty means a lot.`])
  if (s.longestStreak >= 7) out.push(['flame', `${s.longestStreak} days in a row on chain. That’s real dedication.`])
  if (s.txCount >= 100) out.push(['bolt', `${int(s.txCount)}${s.capped ? '+' : ''} transactions. You kept the network busy all year.`])
  if (s.distinctApps >= 5) out.push(['compass', `You tried ${s.distinctApps} different apps and helped their builders grow.`])
  if (w.nfts.length >= 5) out.push(['image', `Your ${w.nfts.length}${w.nfts.length >= 40 ? '+' : ''} NFTs support the artists and creators on Sui.`])
  if (s.testnetFirstTx) out.push(['flask', 'You used testnet too. Testers make Sui better for everyone.'])
  if (w.badges.length >= 3) out.push(['star', `${w.badges.length} badges unlocked. You earned every one of them.`])
  if (!out.length)
    out.push(['heart', s.txCount ? 'Every transaction counts, and yours did too. Thanks for being part of the journey.' : 'Every journey starts with a single drop. We’re glad you’re here.'])
  return out.slice(0, 3)
}

// Falling confetti in Sui colours when the card is revealed.
function Confetti({ color }: { color: string }) {
  // Random once per reveal; useState's initializer keeps renders pure.
  const [pieces] = useState(() =>
    Array.from({ length: 70 }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.6,
      duration: 2.2 + Math.random() * 1.6,
      size: 6 + Math.random() * 7,
      color: ['#298DFF', '#ffffff', color, '#7fd8ff'][i % 4],
      spin: Math.random() > 0.5 ? 1 : -1,
    })),
  )
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.45,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            '--spin': p.spin,
          } as CSSProperties}
        />
      ))}
    </div>
  )
}

const isTouch = () => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches
const isSafari = () => /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent)
const plural = (n: number, word: string) => `${int(n)} ${word}${n === 1 ? '' : 's'}`

export function Story({ wrapped, photo, onRestart }: Props) {
  const { stats: s, archetype, tier } = wrapped
  const [index, setIndex] = useState(0)
  const [saving, setSaving] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const [art, setArt] = useState<CardArt | null>(wrapped.cardArt)
  const [loadingArt, setLoadingArt] = useState<string | null>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 30 })
  const touchStart = useRef<{ x: number; y: number } | null>(null)

  async function chooseArt(nft: Nft | null) {
    setNote(null)
    if (!nft) {
      setArt(null)
      return
    }
    setLoadingArt(nft.id)
    const dataUrl = await toDataUrl(nft.image)
    setLoadingArt(null)
    if (dataUrl) setArt({ nft, dataUrl })
    else setNote(`The image host for “${nft.name}” doesn’t allow downloads, so it can’t go on the card. Try another.`)
  }

  const month = busiestMonth(s.monthly)
  const hour = peakHour(s.hourly)
  const favDay = s.txCount ? s.weekdays.indexOf(Math.max(...s.weekdays)) : -1
  const firstName = wrapped.displayName

  const moments: Array<[string, string]> = []
  if (s.suinsName) moments.push(['Name on chain', `You go by ${s.suinsName}. Much better than a 0x string.`])
  if (s.packagesPublished + s.packagesUpgraded > 0)
    moments.push(['Builder', `You published ${s.packagesPublished} and upgraded ${s.packagesUpgraded} Move package${s.packagesUpgraded === 1 ? '' : 's'}.`])
  if (s.btcTxs > 0) moments.push(['Bitcoin on Sui', `${plural(s.btcTxs, 'transaction')} with ${s.btcSymbols.join(', ')}. Early.`])
  if (s.walrusTxs > 0) moments.push(['Walrus', `You stored data on Walrus ${s.walrusTxs} time${s.walrusTxs === 1 ? '' : 's'}.`])
  if (s.deepbookTxs > 0) moments.push(['DeepBook', `${plural(s.deepbookTxs, 'trade')} on Sui's on-chain order book.`])
  if (wrapped.nfts.length >= 10) moments.push(['Collector', `${wrapped.nfts.length}${wrapped.nfts.length >= 40 ? '+' : ''} NFTs and counting.`])

  // Fun facts, only the ones this wallet actually earned.
  const facts: Array<[IconName, string]> = []
  if (s.firstMove)
    facts.push([
      'flag',
      `Your first move of ${YEAR} was on ${longDate(s.firstMove.time)}${s.firstMove.app && !s.firstMove.app.startsWith('App 0x') ? `, on ${s.firstMove.app}` : ''}.`,
    ])
  if (s.gasUsd !== null && s.gasUsd > 0) {
    const coffees = s.gasUsd / COFFEE_USD
    facts.push([
      'coffee',
      coffees < 1
        ? `A whole year of gas cost less than ${coffees < 0.1 ? 'a sip of' : 'one'} coffee.`
        : `Your gas for the year adds up to about ${plural(Math.max(1, Math.round(coffees)), 'coffee')}. A small price for ${int(s.txCount)} transactions.`,
    ])
  }
  if (s.longestBreak >= 7) facts.push(['hourglass', `Your longest break from the chain lasted ${s.longestBreak} days. You always came back.`])
  if (favDay >= 0 && s.txCount >= 10) facts.push(['calendar', `${WEEKDAYS[favDay]} is your day. ${Math.round(s.weekendShare * 100)}% of your moves happened on weekends.`])
  if (s.failedTxs > 0)
    facts.push(['retry', `${plural(s.failedTxs, 'transaction')} failed. ${s.failedTxs >= 5 ? 'Bold experiments.' : 'Nobody’s perfect.'}`])
  if (s.lastMove && s.txCount > 1) facts.push(['wave', `Your most recent move: ${longDate(s.lastMove)}.`])

  // What kind of Sui user you are, by share of transactions.
  const mixRows: Array<{ key: string; icon: IconName; name: string; value: number }> = [
    { key: 'dex', icon: 'swap', name: 'Swapper', value: s.categories.dex },
    { key: 'lending', icon: 'bank', name: 'Banker', value: s.categories.lending },
    { key: 'perps', icon: 'candles', name: 'Perps trader', value: s.categories.perps },
    { key: 'deepbook', icon: 'book', name: 'Order-book trader', value: s.categories.deepbook },
    { key: 'walrus', icon: 'cube', name: 'Archivist (Walrus)', value: s.categories.walrus },
    { key: 'names', icon: 'tag', name: 'Name collector', value: s.categories.names },
    { key: 'other', icon: 'compass', name: 'App explorer', value: s.categories.other },
    { key: 'transfers', icon: 'send', name: 'Sender', value: s.transferTxs },
  ]
  const mix = mixRows.filter((r) => r.value > 0).sort((a, b) => b.value - a.value)
  const mixTotal = mix.reduce((a, r) => a + r.value, 0)
  const earned = new Set(wrapped.badges.map((b) => b.id))
  const badgeOrder = [...wrapped.badges, ...BADGES.filter((b) => !earned.has(b.id))]

  const slides: ReactNode[] = [
    <Slide kicker={`Sui Wrapped ${YEAR}`} key="intro">
      <div className="intro-logo">
        <SuiLogo height={34} />
      </div>
      <h1 className="big">gm, {firstName}.</h1>
      <p className="lead">Thank you for being part of Sui this year. Let’s look back at everything you did on chain.</p>
      <p className="hint">{isTouch() ? 'Swipe or tap to continue' : 'Click, or press → to continue'}</p>
    </Slide>,

    <Slide kicker="Your year in transactions" key="tx">
      <p className="lead">You signed</p>
      <div className="hero-num">{int(s.txCount)}{s.capped ? '+' : ''}</div>
      <p className="lead">transactions on Sui in {YEAR}. {txLine(s.txCount, s.activeDays, s.capped)}</p>
      <Bars values={s.monthly} labels={MONTH_NAMES.map((m) => m[0])} titles={MONTH_NAMES} label="Transactions per month" />
      {month && <p className="fine">{month.name} was your biggest month, with {int(month.count)} transactions.</p>}
      {s.capped && <p className="fine">You're so active we stopped counting at 400 a month.</p>}
    </Slide>,

    <Slide kicker="Your rhythm" key="rhythm">
      {s.busiestDay ? (
        <>
          <p className="lead">Your biggest day on chain was</p>
          <div className="hero-text">{longDate(s.busiestDay.date)}</div>
          <p className="lead">
            {int(s.busiestDay.count)}{s.capped ? '+' : ''} transactions in a single day. Whatever happened, the chain remembers.
          </p>
          <Bars values={s.weekdays} labels={WEEKDAYS.map((d) => d.slice(0, 2))} titles={WEEKDAYS} label="Transactions per weekday" />
        </>
      ) : (
        <p className="lead">A quiet year. Every legend starts with a single drop.</p>
      )}
      <div className="pill-row">
        {s.longestStreak > 1 && <Pill icon="flame">{s.longestStreak}-day streak</Pill>}
        {hour && <Pill icon="clock">Most active around {hour}</Pill>}
        {s.activeMonths > 0 && <Pill icon="calendar">Active in {s.activeMonths} of 12 months</Pill>}
        {favDay >= 0 && <Pill icon="star">Favourite day: {WEEKDAYS[favDay]}</Pill>}
      </div>
    </Slide>,

    <Slide kicker="The Sui flex" key="gas">
      <p className="lead">Your entire year of gas came to</p>
      <div className="hero-num">{sui(s.gasSui)}</div>
      <p className="lead">
        {s.gasSui === 0 ? (
          'Nothing at all. Zero transactions, zero gas.'
        ) : (
          <>
            {s.gasUsd !== null ? (s.gasUsd < 0.01 ? 'That’s less than a cent. ' : `That’s about ${usd(s.gasUsd)}. `) : ''}
            Per transaction: {sui(s.avgGasSui)}. Try finding that anywhere else.
          </>
        )}
      </p>
    </Slide>,

    <Slide kicker="Your top apps" key="apps">
      {s.topApps.length ? (
        <>
          <p className="lead">
            <b>{s.topApps[0].name}</b> was your go-to: {plural(s.topApps[0].count, 'transaction')}.
          </p>
          <ol className="rank">
            {s.topApps.map((a) => (
              <li key={a.name}>
                <span>{a.name}</span>
                <b>{int(a.count)}</b>
              </li>
            ))}
          </ol>
          <p className="fine">
            {plural(s.distinctApps, 'app')} in total. Names come from the Move Registry; unnamed apps show their address.
          </p>
        </>
      ) : (
        <p className="lead">No apps this year, just good old transfers. Keeping it simple.</p>
      )}
    </Slide>,

    <Slide kicker="Your Sui personality" key="mix">
      {mix.length ? (
        <>
          <p className="lead">
            Mostly <b>{mix[0].name.toLowerCase()}</b>
            {mix[1] ? <>, with a side of {mix[1].name.toLowerCase()}</> : null}.
          </p>
          <ul className="mix">
            {mix.map((r) => {
              const pct = Math.round((r.value / mixTotal) * 100)
              return (
                <li key={r.key}>
                  <span className="mix-name">
                    <span className="mix-icon">
                      <Icon name={r.icon} size={16} />
                    </span>
                    {r.name}
                  </span>
                  <span className="mix-bar">
                    <i style={{ width: `${Math.max(2, pct)}%` }} />
                  </span>
                  <b>{pct === 0 ? '<1' : pct}%</b>
                </li>
              )
            })}
          </ul>
          <p className="fine">Share of what your transactions did this year.</p>
        </>
      ) : (
        <p className="lead">No activity to read this year. A blank canvas for {YEAR + 1}.</p>
      )}
    </Slide>,

    <Slide kicker="Your tokens" key="tokens">
      {s.topTokens.length > 0 ? (
        <>
          <p className="lead">You touched {plural(s.distinctTokens, 'token')}. These came up most:</p>
          <ol className="rank">
            {s.topTokens.map((t) => (
              <li key={t.name}>
                <span>{t.name}</span>
                <b>{int(t.count)}</b>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className="lead">No token moves this year.</p>
      )}
      {s.valueMovedUsd !== null && s.valueMovedUsd > 0 && (
        <p className="lead">
          In total you sent about <b>{usd(s.valueMovedUsd)}</b> in SUI and stablecoins.
        </p>
      )}
      <p className="fine">Estimated with today’s SUI price.</p>
    </Slide>,

    <Slide kicker="Wallet age" key="age">
      <p className="lead">How long you’ve been on Sui, counted from your first transaction on each network.</p>
      <div className="age-grid">
        <AgeTile label="Mainnet" first={s.firstEverTx} note="This wallet hasn’t used mainnet." />
        <AgeTile label="Testnet" first={s.testnetFirstTx} note="No testnet history for this wallet." />
      </div>
      {s.firstEverTx && s.testnetFirstTx && s.testnetFirstTx < s.firstEverTx && (
        <p className="lead">You tested the waters before diving in. Builder energy.</p>
      )}
      <p className="fine">Includes transactions you sent and received. Testnet history covers the current testnet, which started in May 2023.</p>
    </Slide>,

    <Slide kicker="Your collection" key="nfts">
      {wrapped.nfts.length ? (
        <>
          <p className="lead">
            You hold <b>{wrapped.nfts.length}{wrapped.nfts.length >= 40 ? '+' : ''}</b> NFT{wrapped.nfts.length === 1 ? '' : 's'} on Sui. A few favourites:
          </p>
          <div className="nft-grid">
            {wrapped.nfts.slice(0, 8).map((n) => (
              <NftThumb key={n.id} nft={n} />
            ))}
          </div>
        </>
      ) : (
        <p className="lead">No NFTs in this wallet yet. Your card gets the classic Sui droplet instead.</p>
      )}
    </Slide>,

    <Slide kicker="Badges unlocked" key="badges">
      <p className="lead">
        You unlocked <b>{wrapped.badges.length}</b> of {BADGES.length} badges.
        {wrapped.badges.length >= 8 ? ' Impressive.' : wrapped.badges.length === 0 ? ' Next year’s yours.' : ' Nicely done.'}
      </p>
      <div className="badge-grid">
        {badgeOrder.map((b) => {
          const on = earned.has(b.id)
          return (
            <div key={b.id} className={`badge${on ? ' on' : ''}`} title={b.desc}>
              <span className="badge-icon">
                <Icon name={on ? b.icon : 'lock'} size={18} />
              </span>
              <b>{b.name}</b>
              <span>{b.desc}</span>
            </div>
          )
        })}
      </div>
    </Slide>,

    <Slide kicker="Fun facts" key="facts">
      {facts.length ? <IconList items={facts} /> : <p className="lead">Not many facts yet. Make some noise on chain and come back next year.</p>}
    </Slide>,

    <Slide kicker="Moments" key="moments">
      {moments.length ? (
        <ul className="moments">
          {moments.map(([title, text]) => (
            <li key={title}>
              <b>{title}</b>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="lead">Your Sui story is just getting started. Plenty of water left.</p>
      )}
    </Slide>,

    <Slide kicker={`Sui in ${YEAR}`} key="sui">
      <p className="lead">You weren’t the only one busy this year.</p>
      <ul className="moments">
        <li>
          <b>Bitcoin arrived</b>
          <span>Hashi went live on mainnet in November, bringing Bitcoin finance to Sui.</span>
        </li>
        <li>
          <b>Builders showed up</b>
          <span>Sui Overflow 2026 drew 747 projects from 58 countries.</span>
        </li>
        <li>
          <b>Future-proofing</b>
          <span>In August, Sui announced support for post-quantum signatures.</span>
        </li>
      </ul>
    </Slide>,

    <Slide kicker="Thank you" key="thanks">
      <h2 className="thanks-title">Thank you, {firstName}.</h2>
      <p className="lead">You’re part of what made Sui special in {YEAR}. Here’s what stood out:</p>
      <IconList items={highlights(wrapped)} />
      <p className="lead thanks-close">Here’s to an even bigger {YEAR + 1}. Your card is ready.</p>
    </Slide>,
  ]

  const reveal = slides.length
  const count = slides.length + 1
  const next = useCallback(() => setIndex((i) => Math.min(i + 1, count - 1)), [count])
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), [])
  const onReveal = index === reveal

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // A focused button already reacts to Space and Enter; don't move twice.
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'A') return
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        next()
      }
      if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [index])

  // Tap the left third to go back, anywhere else to go forward.
  function onTap(e: MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    if (e.clientX - r.left < r.width * 0.3) prev()
    else next()
  }
  function onTouchStart(e: TouchEvent) {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  function onTouchEnd(e: TouchEvent) {
    const start = touchStart.current
    touchStart.current = null
    if (!start) return
    const dx = e.changedTouches[0].clientX - start.x
    const dy = e.changedTouches[0].clientY - start.y
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      e.preventDefault() // a swipe, not a tap
      if (dx < 0) next()
      else prev()
    }
  }

  const fileName = `sui-wrapped-${YEAR}-${archetype.id}.png`
  const shareUrl = `${location.origin}/s/${shareCode(wrapped)}`
  const topApp = favouriteApp(s)
  const fave = topApp && !topApp.startsWith('App 0x') ? `, favourite: ${topApp}` : ''
  const shareText = [
    `My #SuiWrapped ${YEAR} is here.`,
    '',
    `${archetype.title} · ${tier.name} tier`,
    `• ${plural(s.txCount, 'transaction')}${s.capped ? '+' : ''} across ${plural(s.activeDays, 'active day')}`,
    `• ${plural(s.distinctApps, 'app')}${fave}`,
    ...(s.longestStreak > 1 ? [`• ${s.longestStreak}-day streak`] : []),
    `• Sui score ${wrapped.score}/100${wrapped.badges.length ? `, ${plural(wrapped.badges.length, 'badge')}` : ''}`,
    '',
    `How was your year on @SuiNetwork?`,
  ].join('\n')

  async function makeBlob(): Promise<Blob | null> {
    if (!cardRef.current) return null
    // Safari often drops images on the first render; a warm-up pass fixes it.
    if (isSafari()) await toBlob(cardRef.current, { pixelRatio: 1 }).catch(() => null)
    return toBlob(cardRef.current, { pixelRatio: 3, cacheBust: true })
  }

  async function download() {
    setSaving(true)
    setNote(null)
    try {
      const blob = await makeBlob()
      if (!blob) throw new Error('no image')
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileName
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 4000)
      setNote('Card saved. Attach it to your post and show it off.')
    } catch {
      setNote("Couldn't create the image. A screenshot works too.")
    } finally {
      setSaving(false)
    }
  }

  // Opens X right away (inside the click, so popup blockers allow it).
  // The link in the post shows a preview of the card on X.
  function shareOnX() {
    const intent = `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`
    const win = window.open(intent, '_blank')
    if (win) win.opener = null
    else location.href = intent
    setNote('X is open in a new tab. Your link shows your card in the post. Want the full-size image too? Copy it and paste it in.')
  }

  // Phones: share the card image itself through the system share sheet.
  async function shareImage() {
    setNote(null)
    try {
      const blob = await makeBlob()
      if (!blob) throw new Error('no image')
      const file = new File([blob], fileName, { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `${shareText}\n${shareUrl}` })
        return
      }
      shareOnX()
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') setNote('Sharing didn’t work here. Try “Download” instead.')
    }
  }

  async function copyImage() {
    setNote(null)
    try {
      // Passing a promise keeps the click "active" in Safari while the image renders.
      const png = makeBlob().then((b) => {
        if (!b) throw new Error('no image')
        return b
      })
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
      setNote('Card copied. Paste it into your post with Ctrl+V (or ⌘V).')
    } catch {
      setNote('Your browser won’t copy images. Use “Download” instead.')
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setNote('Link copied. Anyone who opens it sees your card and can make their own.')
    } catch {
      setNote(shareUrl)
    }
  }

  function onTilt(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    setTilt({ rx: (0.5 - y) * 14, ry: (x - 0.5) * 16, mx: x * 100, my: y * 100 })
  }

  const canCopyImage = typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write
  const touch = isTouch()

  return (
    <div className="story">
      <div className="progress" role="tablist" aria-label="Slides">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === index}
            aria-label={i === reveal ? 'Your card' : `Slide ${i + 1}`}
            className={i <= index ? 'on' : ''}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>

      {onReveal ? (
        <div className="reveal">
          <Confetti color={tier.color} />
          <div className="kicker">Your card is ready</div>
          <p className="reveal-thanks">Thanks for an amazing year on Sui, {firstName}.</p>
          <div
            className="tilt"
            onPointerMove={onTilt}
            onPointerLeave={() => setTilt({ rx: 0, ry: 0, mx: 50, my: 30 })}
            style={{ '--rx': `${tilt.rx}deg`, '--ry': `${tilt.ry}deg`, '--mx': `${tilt.mx}%`, '--my': `${tilt.my}%` } as CSSProperties}
          >
            <div className="tilt-inner">
              <Card ref={cardRef} wrapped={wrapped} photo={photo} art={art} />
              <div className="tilt-glare" />
            </div>
          </div>
          {wrapped.nfts.length > 0 && (
            <div className="art-picker glass">
              <span className="art-picker-label">Card art</span>
              <div className="art-picker-row">
                <button className={`art-opt${art ? '' : ' on'}`} onClick={() => chooseArt(null)} title="Sui droplet" aria-label="Use the Sui droplet">
                  <SuiDroplet height={22} />
                </button>
                {wrapped.nfts.slice(0, 12).map((n) => (
                  <button
                    key={n.id}
                    className={`art-opt${art?.nft.id === n.id ? ' on' : ''}${loadingArt === n.id ? ' busy' : ''}`}
                    onClick={() => chooseArt(n)}
                    title={n.name}
                    aria-label={`Use ${n.name}`}
                  >
                    <img src={n.image} alt="" referrerPolicy="no-referrer" onError={(e) => ((e.currentTarget.parentElement as HTMLElement).style.display = 'none')} />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="share-box glass">
            <p className="share-title">Share your card</p>
            <button className="primary x-btn" onClick={shareOnX}>
              <span className="x-mark" aria-hidden="true">𝕏</span> Post on X
            </button>
            <div className="share-row">
              {touch && (
                <button onClick={shareImage}>
                  <Icon name="share" size={18} /> Share image
                </button>
              )}
              {canCopyImage && !touch && (
                <button onClick={copyImage}>
                  <Icon name="copy" size={18} /> Copy image
                </button>
              )}
              <button onClick={download} disabled={saving}>
                <Icon name="download" size={18} /> {saving ? 'Saving…' : 'Download'}
              </button>
              <button onClick={copyLink}>
                <Icon name="link" size={18} /> Copy link
              </button>
            </div>
            {note ? <p className="fine note">{note}</p> : <p className="fine note">Your link shows your card on X, and friends can make their own from it.</p>}
          </div>

          <div className="reveal-copy glass">
            <p className="reveal-title">
              <Glyph kind={archetype.glyph} size={22} color={tier.color} /> {archetype.title} <span style={{ color: tier.color }}>· {tier.name}</span>
            </p>
            <p className="lead">{archetype.blurb}</p>
            <p className="fine">
              {tier.name}: {tier.depth} Your Sui score is {wrapped.score} out of 100, with {plural(wrapped.badges.length, 'badge')} unlocked.
            </p>
          </div>

          <div className="actions">
            <button className="ghost" onClick={prev}>
              Back
            </button>
            <button className="ghost" onClick={onRestart}>
              Check another wallet
            </button>
          </div>
        </div>
      ) : (
        <div className="tap-area" onClick={onTap} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {slides[index]}
          <div className="nav" onClick={(e) => e.stopPropagation()}>
            <button className="ghost" onClick={prev} disabled={index === 0}>
              Back
            </button>
            {index < reveal - 1 && (
              <button className="ghost skip" onClick={() => setIndex(reveal)}>
                Skip to my card
              </button>
            )}
            <button className="primary" onClick={next}>
              {index === reveal - 1 ? 'Reveal my card' : 'Next'} <Icon name="arrowRight" size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
