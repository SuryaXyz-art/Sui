// /s/<code>: a share link. X and other sites read the preview tags here;
// people are sent straight on to the app, which shows the shared card.
import { ARCHETYPES, TIERS } from '../src/lib/cardInfo'
import { decodeShare } from '../src/lib/share'

export const config = { runtime: 'edge' }

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

export default function handler(req: Request): Response {
  const url = new URL(req.url)
  const code = url.searchParams.get('d') ?? ''
  const p = decodeShare(code)
  if (!p) return Response.redirect(`${url.origin}/`, 302)

  const a = ARCHETYPES[p.a] ?? ARCHETYPES.regular
  const tier = TIERS[p.t] ?? TIERS[0]
  const target = `/?s=${code}`
  const title = `${p.n} is ${a.title} · ${tier.name} | Sui Wrapped 2026`
  const desc = `${p.x.toLocaleString('en-US')}${p.c ? '+' : ''} transactions, ${p.d} active days, Sui score ${p.s}/100. See your own year on Sui.`
  const image = `${url.origin}/api/og?d=${code}`
  const page = `${url.origin}/s/${code}`

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Sui Wrapped 2026" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${esc(page)}" />
<meta property="og:image" content="${esc(image)}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(desc)}" />
<meta name="twitter:image" content="${esc(image)}" />
<meta http-equiv="refresh" content="0;url=${esc(target)}" />
<link rel="canonical" href="${esc(page)}" />
</head>
<body style="background:#02060d;color:#fff;font-family:system-ui,sans-serif">
<p><a href="${esc(target)}" style="color:#7fc0ff">Open Sui Wrapped</a></p>
<script>location.replace(${JSON.stringify(target)})</script>
</body>
</html>`

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=3600, s-maxage=86400' },
  })
}
