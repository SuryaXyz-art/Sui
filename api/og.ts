// Preview image for shared cards (1200×630), shown by X, Discord and Telegram.
// Drawn from the share link alone, so it never queries the chain.
import { ImageResponse } from '@vercel/og'
import type { ReactElement } from 'react'
import { ARCHETYPES, BADGE_BY_ID, TIERS } from '../src/lib/cardInfo.js'
import { ageShort, decodeShare } from '../src/lib/share.js'
import { GLYPHS, ICONS } from '../src/lib/icons.js'

// Runs as a Node.js function: the image library is over the 1 MB Edge limit.

type Style = Record<string, string | number>
type Node = { type: string; props: Record<string, unknown> } | string | null
const h = (type: string, style: Style, ...children: Node[]): Node => ({
  type,
  props: { style, children: children.filter((c) => c !== null) },
})

const DROPLET =
  'M626.027 417.029C666.817 468.244 691.209 533.014 691.209 603.469C691.209 673.925 666.076 740.673 624.214 792.176L620.588 796.626L619.641 790.981C618.817 786.201 617.869 781.34 616.757 776.478C595.785 684.349 527.471 605.365 415.03 541.378C339.095 498.28 295.626 446.448 284.213 387.487C276.838 349.375 282.318 311.098 292.907 278.301C303.496 245.545 319.235 218.063 332.626 201.541L376.383 148.06C384.046 138.666 398.426 138.666 406.09 148.06L626.068 417.029H626.027ZM695.206 363.59L402.01 5.12968C396.407 -1.70989 385.942 -1.70989 380.338 5.12968L87.184 363.59L86.2363 364.784C32.3026 431.738 0 516.821 0 609.444C0 825.138 175.151 1000 391.174 1000C607.198 1000 782.349 825.138 782.349 609.444C782.349 516.821 750.046 431.738 696.112 364.826L695.165 363.631L695.206 363.59ZM157.351 415.876L183.556 383.779L184.339 389.712C184.957 394.409 185.74 399.106 186.646 403.844C203.622 492.883 264.23 567.088 365.546 624.565C453.637 674.708 504.934 732.35 519.684 795.554C525.864 821.924 526.936 847.881 524.258 870.584L524.093 871.985L522.816 872.603C483.055 892.009 438.351 902.927 391.133 902.927C225.459 902.927 91.1394 768.855 91.1394 603.428C91.1394 532.396 115.902 467.172 157.269 415.793L157.351 415.876Z'

const droplet = (height: number): Node => ({
  type: 'svg',
  props: {
    width: Math.round(height * 0.783),
    height,
    viewBox: '0 0 783 1000',
    children: [{ type: 'path', props: { d: DROPLET, fill: 'white', fillRule: 'evenodd', clipRule: 'evenodd' } }],
  },
})

const int = (n: number) => n.toLocaleString('en-US')

// A stroked line icon, the same artwork the app uses.
const lineIcon = (d: string, grid: number, size: number, color: string, stroke: number): Node => ({
  type: 'svg',
  props: {
    width: size,
    height: size,
    viewBox: `0 0 ${grid} ${grid}`,
    fill: 'none',
    children: [{ type: 'path', props: { d, stroke: color, strokeWidth: stroke, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } }],
  },
})

const badgeChip = (d: string, accent: string): Node =>
  h(
    'div',
    {
      display: 'flex', alignItems: 'center', justifyContent: 'center', width: 52, height: 52, marginRight: 12,
      borderRadius: 14, background: 'rgba(255,255,255,0.1)', border: `2px solid ${accent}`,
    },
    lineIcon(d, 24, 28, '#ffffff', 1.8),
  )

function stat(value: string, label: string, accent?: string): Node {
  return h(
    'div',
    {
      display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 222, height: 118,
      padding: '0 24px', borderRadius: 24,
      background: 'rgba(255,255,255,0.08)',
      border: `2px solid ${accent ?? 'rgba(255,255,255,0.14)'}`,
    },
    h('div', { fontSize: 46, fontWeight: 700, letterSpacing: -1.5, color: '#fff' }, value),
    h('div', { fontFamily: 'DM Mono', fontSize: 17, letterSpacing: 2, color: 'rgba(255,255,255,0.6)', marginTop: 2 }, label.toUpperCase()),
  )
}

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url)
  const p = decodeShare(url.searchParams.get('d'))
  const font = (file: string) => fetch(`${url.origin}/og/${file}`).then((r) => r.arrayBuffer())
  const [regular, bold, mono] = await Promise.all([
    font('inter-tight-latin-400-normal.woff'),
    font('inter-tight-latin-700-normal.woff'),
    font('dm-mono-latin-500-normal.woff'),
  ])

  const a = ARCHETYPES[p?.a ?? ''] ?? ARCHETYPES.regular
  const tier = TIERS[p?.t ?? 0] ?? TIERS[0]
  const host = url.host

  const left = p
    ? h(
        'div',
        { display: 'flex', flexDirection: 'column', width: 600 },
        h('div', { fontFamily: 'DM Mono', fontSize: 26, color: 'rgba(255,255,255,0.7)' }, p.n),
        h('div', { fontSize: a.title.length > 16 ? 64 : 80, fontWeight: 700, letterSpacing: -3, lineHeight: 1.02, marginTop: 12, color: '#fff' }, a.title),
        h('div', { fontSize: 29, color: 'rgba(255,255,255,0.82)', marginTop: 16, lineHeight: 1.25 }, a.tagline),
        h(
          'div',
          { display: 'flex', alignItems: 'center', marginTop: 28 },
          h(
            'div',
            {
              fontFamily: 'DM Mono', fontSize: 22, letterSpacing: 3, padding: '9px 22px', borderRadius: 99,
              background: tier.color, color: '#02060d',
            },
            tier.name.toUpperCase(),
          ),
          h('div', { fontSize: 26, color: 'rgba(255,255,255,0.85)', marginLeft: 20 }, `Sui score ${p.s}/100`),
        ),
        p.b.length
          ? h(
              'div',
              { display: 'flex', marginTop: 26 },
              ...p.b
                .slice(0, 8)
                .map((id) => BADGE_BY_ID[id])
                .filter(Boolean)
                .map((b) => badgeChip(ICONS[b.icon], 'rgba(255,255,255,0.22)')),
            )
          : null,
      )
    : h(
        'div',
        { display: 'flex', flexDirection: 'column', width: 640 },
        h('div', { fontSize: 88, fontWeight: 700, letterSpacing: -3.5, lineHeight: 1, color: '#fff' }, 'Your 2026 on Sui, wrapped.'),
        h('div', { fontSize: 32, color: 'rgba(255,255,255,0.8)', marginTop: 24 }, 'Get your card in seconds. No wallet connection needed.'),
      )

  const right = p
    ? h(
        'div',
        { display: 'flex', flexDirection: 'column', width: 460 },
        h(
          'div',
          { display: 'flex', flexDirection: 'row', justifyContent: 'space-between', width: 460 },
          stat(`${int(p.x)}${p.c ? '+' : ''}`, 'Transactions'),
          stat(int(p.d), 'Active days'),
        ),
        h(
          'div',
          { display: 'flex', flexDirection: 'row', justifyContent: 'space-between', width: 460, marginTop: 16 },
          stat(int(p.p), 'Apps'),
          stat(p.k > 1 ? `${p.k}d` : '—', 'Best streak', tier.color),
        ),
        h(
          'div',
          {
            display: 'flex', justifyContent: 'space-between', width: 460, marginTop: 16, padding: '16px 24px', borderRadius: 20,
            background: 'rgba(255,255,255,0.06)', border: '2px solid rgba(255,255,255,0.1)', fontSize: 24, color: '#fff',
          },
          h('div', { display: 'flex' }, h('span', { fontFamily: 'DM Mono', fontSize: 17, color: 'rgba(255,255,255,0.55)', marginRight: 10, marginTop: 5 }, 'MAINNET'), ageShort(p.m)),
          h('div', { display: 'flex' }, h('span', { fontFamily: 'DM Mono', fontSize: 17, color: 'rgba(255,255,255,0.55)', marginRight: 10, marginTop: 5 }, 'TESTNET'), ageShort(p.tn)),
        ),
        p.top
          ? h('div', { display: 'flex', marginTop: 14, fontSize: 24, color: 'rgba(255,255,255,0.85)' }, `Top app: ${p.top}`)
          : null,
      )
    : h('div', { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 420 }, droplet(300))

  const tree = h(
    'div',
    {
      width: '100%', height: '100%', display: 'flex', flexDirection: 'column', padding: '44px 64px 40px',
      fontFamily: 'Inter Tight', color: '#fff',
      background: `radial-gradient(circle at 85% 10%, ${a.colors[1]} 0%, transparent 55%), linear-gradient(135deg, ${a.colors[0]} 0%, #02060d 80%)`,
    },
    h(
      'div',
      { display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: 1072, height: 56 },
      h(
        'div',
        { display: 'flex', alignItems: 'center' },
        droplet(40),
        h('div', { fontFamily: 'DM Mono', fontSize: 24, letterSpacing: 5, marginLeft: 16 }, 'SUI WRAPPED 2026'),
      ),
      p
        ? h(
            'div',
            {
              display: 'flex', alignItems: 'center', justifyContent: 'center', width: 64, height: 64, borderRadius: 32,
              background: 'rgba(255,255,255,0.12)', border: `2px solid ${tier.color}`,
            },
            lineIcon(GLYPHS[a.glyph], 100, 40, '#ffffff', 5),
          )
        : null,
    ),
    h('div', { display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: 1072, height: 452 }, left, right),
    h(
      'div',
      { display: 'flex', flexDirection: 'row', justifyContent: 'space-between', width: 1072, height: 30, fontFamily: 'DM Mono', fontSize: 21, color: 'rgba(255,255,255,0.6)' },
      h('div', { display: 'flex' }, `Get yours at ${host}`),
      h('div', { display: 'flex' }, 'Not affiliated with Sui Foundation'),
    ),
  )

  return new ImageResponse(tree as unknown as ReactElement, {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Inter Tight', data: regular, weight: 400, style: 'normal' },
      { name: 'Inter Tight', data: bold, weight: 700, style: 'normal' },
      { name: 'DM Mono', data: mono, weight: 500, style: 'normal' },
    ],
    headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800' },
  })
}
