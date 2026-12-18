import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { toBlob } from 'html-to-image'
import type { Wrapped } from '../lib/wrapped'
import { Card, type CardArt } from './Card'
import { toDataUrl, type Nft } from '../lib/nfts'
import { SuiDroplet, SuiLogo } from './Brand'
import { MONTH_NAMES, YEAR } from '../lib/config'
import { busiestMonth, int, longDate, peakHour, sui, usd, walletAge } from '../lib/format'

interface Props {
  wrapped: Wrapped
  photo: string | null
  onRestart: () => void
}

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

function MonthBars({ monthly }: { monthly: number[] }) {
  const max = Math.max(1, ...monthly)
  const best = monthly.indexOf(Math.max(...monthly))
  return (
    <div className="bars" role="img" aria-label="Transactions per month">
      {monthly.map((c, i) => (
        <div key={i} className="bar-col" title={`${MONTH_NAMES[i]}: ${int(c)}`}>
          <div className={`bar${i === best && c > 0 ? ' best' : ''}`} style={{ height: `${Math.max(c ? 5 : 2, (c / max) * 100)}%` }} />
          <span>{MONTH_NAMES[i][0]}</span>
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

export function Story({ wrapped, photo, onRestart }: Props) {
  const { stats: s, archetype, tier } = wrapped
  const [index, setIndex] = useState(0)
  const [saving, setSaving] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const [art, setArt] = useState<CardArt | null>(wrapped.cardArt)
  const [loadingArt, setLoadingArt] = useState<string | null>(null)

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

  const moments: Array<[string, string]> = []
  if (s.suinsName) moments.push(['Name on chain', `You go by ${s.suinsName}. Much better than a 0x string.`])
  if (s.packagesPublished + s.packagesUpgraded > 0)
    moments.push(['Builder', `You published ${s.packagesPublished} and upgraded ${s.packagesUpgraded} Move package${s.packagesUpgraded === 1 ? '' : 's'}.`])
  if (s.btcTxs > 0) moments.push(['Bitcoin on Sui', `${s.btcTxs} transaction${s.btcTxs === 1 ? '' : 's'} with ${s.btcSymbols.join(', ')}. Early.`])
  if (s.walrusTxs > 0) moments.push(['Walrus', `You stored data on Walrus ${s.walrusTxs} time${s.walrusTxs === 1 ? '' : 's'}.`])
  if (s.deepbookTxs > 0) moments.push(['DeepBook', `${int(s.deepbookTxs)} trade${s.deepbookTxs === 1 ? '' : 's'} on Sui's on-chain order book.`])
  if (s.longestStreak > 1) moments.push(['Streak', `${s.longestStreak} days in a row on chain. That's commitment.`])

  const slides: ReactNode[] = [
    <Slide kicker={`Sui Wrapped ${YEAR}`} key="intro">
      <div className="intro-logo">
        <SuiLogo height={34} />
      </div>
      <h1 className="big">gm, {wrapped.displayName}.</h1>
      <p className="lead">We read every block you touched this year. Grab a drink, it’s been quite a ride.</p>
      <p className="hint">Tap anywhere or press → to dive in</p>
    </Slide>,

    <Slide kicker="Your year in transactions" key="tx">
      <p className="lead">You signed</p>
      <div className="hero-num">{int(s.txCount)}{s.capped ? '+' : ''}</div>
      <p className="lead">transactions on Sui in {YEAR}. {txLine(s.txCount, s.activeDays, s.capped)}</p>
      <MonthBars monthly={s.monthly} />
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
        </>
      ) : (
        <p className="lead">A quiet year. Every legend starts with a single drop.</p>
      )}
      <div className="pill-row">
        {s.longestStreak > 1 && <span className="pill">🔥 {s.longestStreak}-day streak</span>}
        {hour && <span className="pill">⏰ Most active around {hour}</span>}
        <span className="pill">📅 {s.activeMonths} of 12 months</span>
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
            <b>{s.topApps[0].name}</b> was your go-to: {int(s.topApps[0].count)} transaction{s.topApps[0].count === 1 ? '' : 's'}.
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
            {s.distinctApps} app{s.distinctApps === 1 ? '' : 's'} in total. Names come from the Move Registry; unnamed apps show their address.
          </p>
        </>
      ) : (
        <p className="lead">No apps this year, just good old transfers. Keeping it simple.</p>
      )}
    </Slide>,

    <Slide kicker="Your tokens" key="tokens">
      {s.topTokens.length > 0 ? (
        <>
          <p className="lead">You touched {s.distinctTokens} token{s.distinctTokens === 1 ? '' : 's'}. These came up most:</p>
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
  ]

  const reveal = slides.length
  const count = slides.length + 1
  const next = useCallback(() => setIndex((i) => Math.min(i + 1, count - 1)), [count])
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') next()
      if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev])

  const fileName = `sui-wrapped-${YEAR}-${archetype.id}.png`
  const shareText = `My Sui Wrapped ${YEAR} is in 🌊\n\nI'm ${archetype.title}, ${tier.name} tier.\n${int(s.txCount)}${s.capped ? '+' : ''} transactions on @SuiNetwork this year.\n\nWhat did you get?`

  async function makeBlob(): Promise<Blob | null> {
    if (!cardRef.current) return null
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
      a.click()
      URL.revokeObjectURL(url)
      setNote('Card saved. Attach it to your post and show it off.')
    } catch {
      setNote("Couldn't create the image. A screenshot works too.")
    } finally {
      setSaving(false)
    }
  }

  async function share() {
    setNote(null)
    try {
      const blob = await makeBlob()
      const file = blob ? new File([blob], fileName, { type: 'image/png' }) : null
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: shareText })
        return
      }
    } catch {
      // Fall through to the X intent below.
    }
    window.open(`https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener')
    setNote('Tip: download the card first, then attach it to your post on X.')
  }

  const onReveal = index === reveal

  return (
    <div className="story">
      <div className="progress">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={i <= index ? 'on' : ''} />
        ))}
      </div>

      {onReveal ? (
        <div className="reveal">
          <div className="kicker">Your card is ready</div>
          <Card ref={cardRef} wrapped={wrapped} photo={photo} art={art} />
          {wrapped.nfts.length > 0 && (
            <div className="art-picker glass">
              <span className="art-picker-label">Card art</span>
              <div className="art-picker-row">
                <button className={`art-opt${art ? '' : ' on'}`} onClick={() => chooseArt(null)} title="Sui droplet">
                  <SuiDroplet height={22} />
                </button>
                {wrapped.nfts.slice(0, 12).map((n) => (
                  <button
                    key={n.id}
                    className={`art-opt${art?.nft.id === n.id ? ' on' : ''}${loadingArt === n.id ? ' busy' : ''}`}
                    onClick={() => chooseArt(n)}
                    title={n.name}
                  >
                    <img src={n.image} alt={n.name} referrerPolicy="no-referrer" onError={(e) => ((e.currentTarget.parentElement as HTMLElement).style.display = 'none')} />
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="reveal-copy glass">
            <p className="reveal-title">
              {archetype.title} <span style={{ color: tier.color }}>· {tier.name}</span>
            </p>
            <p className="lead">{archetype.blurb}</p>
            <p className="fine">
              {tier.name}: {tier.depth} Your Sui score is {wrapped.score} out of 100.
            </p>
          </div>
          <div className="actions">
            <button className="primary" onClick={download} disabled={saving}>
              {saving ? 'Printing your card…' : 'Download card'}
            </button>
            <button onClick={share}>Share on X</button>
            <button className="ghost" onClick={prev}>Back</button>
            <button className="ghost" onClick={onRestart}>Make another</button>
          </div>
          {note && <p className="fine">{note}</p>}
        </div>
      ) : (
        <div className="tap-area" onClick={next}>
          {slides[index]}
          <div className="nav" onClick={(e) => e.stopPropagation()}>
            <button className="ghost" onClick={prev} disabled={index === 0}>Back</button>
            <button className="primary" onClick={next}>{index === reveal - 1 ? 'Reveal my card ✨' : 'Next'}</button>
          </div>
        </div>
      )}
    </div>
  )
}
