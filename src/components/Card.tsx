import { forwardRef, type CSSProperties } from 'react'
import { Glyph, Icon } from './Glyph'
import { SuiDroplet } from './Brand'
import type { Wrapped } from '../lib/wrapped'
import type { Nft } from '../lib/nfts'
import { cardNumber } from '../lib/archetypes'
import { int, walletAgeShort } from '../lib/format'
import { favouriteApp } from '../lib/stats'
import { YEAR } from '../lib/config'

export interface CardArt {
  nft: Nft
  dataUrl: string
}

interface Props {
  wrapped: Wrapped
  photo: string | null
  art: CardArt | null
}

// The shareable trading card. Fixed 400×560 so the exported image is stable.
// It avoids backdrop-filter, which image export can't capture; the glass look
// comes from layered translucent fills instead.
export const Card = forwardRef<HTMLDivElement, Props>(function Card({ wrapped, photo, art }, ref) {
  const { archetype: a, tier, stats: s, score } = wrapped
  const style = { '--c1': a.colors[0], '--c2': a.colors[1], '--tier': tier.color } as CSSProperties
  const topApp = favouriteApp(s)

  return (
    <div className="card-frame" ref={ref} style={style}>
      <div className="card">
        <div className="card-sheen" />

        <div className="card-top">
          <div className="card-brand">
            <SuiDroplet height={16} />
            <span>WRAPPED {YEAR}</span>
          </div>
          <span className="card-no">No. {cardNumber(s.addresses[0] ?? '')}</span>
        </div>

        <div className={`card-art${art ? ' has-nft' : ''}`}>
          {art ? (
            <>
              <img className="card-nft" src={art.dataUrl} alt={art.nft.name} />
              <div className="card-nft-label">{art.nft.name}</div>
            </>
          ) : (
            <>
              <span className="art-bubble b1" />
              <span className="art-bubble b2" />
              <span className="art-bubble b3" />
              <div className="art-wave" />
              <div className="art-droplet">
                <SuiDroplet height={118} />
              </div>
            </>
          )}
          <div className="card-badge">
            <Glyph kind={a.glyph} size={28} color="#fff" />
          </div>
          <div className="card-tier">{tier.name}</div>
          {photo && <img className="card-photo" src={photo} alt="" />}
        </div>

        <div className="card-name">{wrapped.displayName}</div>
        <div className="card-title">{a.title}</div>
        <div className="card-tagline">{a.tagline}</div>

        {wrapped.badges.length > 0 && (
          <div className="card-badges">
            {wrapped.badges.slice(0, 8).map((b) => (
              <span key={b.id} title={b.name}>
                <Icon name={b.icon} size={16} color="#fff" />
              </span>
            ))}
            {wrapped.badges.length > 8 && <span className="more">+{wrapped.badges.length - 8}</span>}
          </div>
        )}

        <div className="card-stats">
          <div>
            <b>{int(s.txCount)}{s.capped ? '+' : ''}</b>
            <span>Transactions</span>
          </div>
          <div>
            <b>{s.activeDays}</b>
            <span>Active days</span>
          </div>
          <div>
            <b>{s.distinctApps}</b>
            <span>Apps</span>
          </div>
          <div className="score">
            <b>{score}</b>
            <span>Sui score</span>
          </div>
        </div>

        <div className="card-strip">
          <span>
            <i>Mainnet</i> {s.firstEverTx ? walletAgeShort(s.firstEverTx) : '—'}
          </span>
          <span>
            <i>Testnet</i> {s.testnetFirstTx ? walletAgeShort(s.testnetFirstTx) : '—'}
          </span>
          <span>
            <i>Top app</i> {topApp ?? 'Transfers'}
          </span>
        </div>

        <div className="card-why">{a.why}</div>
        <div className="card-foot">Community-made · not affiliated with Sui Foundation or Mysten Labs</div>
      </div>
    </div>
  )
})
