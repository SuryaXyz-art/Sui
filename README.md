<div align="center">

<img src="public/brand/sui-droplet-blue.svg" alt="Sui" height="72" />

# Sui Wrapped 2026

**Your year on Sui, wrapped.** Paste any Sui wallet and get a swipeable story of your 2026 on chain, plus a shareable trading card with your own NFT on it.

No wallet connection. No sign-in. No backend.

### [▶ Try it live: suiwrapped.vercel.app](https://suiwrapped.vercel.app)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Sui](https://img.shields.io/badge/Sui-Mainnet%20%2B%20Testnet-298DFF)
![License](https://img.shields.io/badge/License-MIT-green)
[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel&logoColor=white)](https://suiwrapped.vercel.app)

<img src="docs/screenshots/landing.png" alt="Sui Wrapped landing page" width="100%" />

</div>

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Card types and tiers](#card-types-and-tiers)
- [Getting started](#getting-started)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Design and brand](#design-and-brand)
- [Known limits](#known-limits)
- [Roadmap](#roadmap)
- [Disclaimer](#disclaimer)
- [License](#license)

## Features

| | |
| --- | --- |
| **Any wallet** | Paste up to 3 addresses, `name.sui` or `@name` (SuiNS). They're combined into one year. |
| **Your year in numbers** | Transactions, active days, busiest month and day, longest streak, peak hour. |
| **Gas** | Total gas paid in 2026 and the average per transaction. |
| **Top apps** | Your most-used apps, named through the Sui Move Registry. |
| **Tokens** | Most-used tokens and an estimate of SUI and stablecoins moved. |
| **Sui personality** | Swapper, Banker, Perps trader, Archivist…: what your transactions actually did, in percentages. |
| **19 badges** | OG, On Fire, Speedrunner, Collector, Gas Saver, Night Shift and more, shown on your card. |
| **Fun facts** | Your first move of the year, gas in coffees, longest break, favourite weekday. |
| **A thank-you** | A personal thank-you slide that celebrates what stood out in your year. |
| **Wallet age** | Separate ages for **mainnet** and **testnet**, from the first transaction on each. |
| **Your NFTs** | NFTs from the wallet and its kiosks. Your favourite goes on the card, and you can switch it. |
| **Moments** | SuiNS name, Bitcoin on Sui (hBTC and others), Walrus storage, DeepBook trades, Move packages published. |
| **Trading card** | One of 12 card types and 5 tiers, with a 0–100 Sui score. |
| **Share** | One click opens X with your stats and a link that previews your card. Copy the image, download a 1200×1680 PNG, or use your phone's share sheet. |
| **Share links** | Short links (about 70 characters). Friends who open one see your card and can make their own in one click. |
| **Clean design** | Custom line icons throughout, easy navigation: tap, swipe, arrow keys, jump to any slide, or skip straight to your card. |
| **Private** | Everything runs in your browser. Your picture never leaves your device. |

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/slide-transactions.png" alt="Transactions slide" /></td>
    <td width="50%"><img src="docs/screenshots/slide-wallet-age.png" alt="Wallet age slide, mainnet and testnet" /></td>
  </tr>
  <tr>
    <td align="center"><b>Your year in transactions</b></td>
    <td align="center"><b>Wallet age: mainnet and testnet</b></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/slide-apps.png" alt="Top apps slide" /></td>
    <td width="50%"><img src="docs/screenshots/slide-intro.png" alt="Intro slide" /></td>
  </tr>
  <tr>
    <td align="center"><b>Top apps</b></td>
    <td align="center"><b>Intro</b></td>
  </tr>
</table>

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/slide-personality.png" alt="Sui personality slide" /></td>
    <td width="33%"><img src="docs/screenshots/slide-badges.png" alt="Badges slide" /></td>
    <td width="33%"><img src="docs/screenshots/slide-facts.png" alt="Fun facts slide" /></td>
  </tr>
  <tr>
    <td align="center"><b>Your Sui personality</b></td>
    <td align="center"><b>19 badges to unlock</b></td>
    <td align="center"><b>Fun facts</b></td>
  </tr>
</table>

<table>
  <tr>
    <td width="100%"><img src="docs/screenshots/slide-thanks.png" alt="Thank-you slide" /></td>
  </tr>
  <tr>
    <td align="center"><b>A thank-you, written from your own year</b></td>
  </tr>
</table>

### Sharing on X

Every share links to `suiwrapped.vercel.app/s/…`. X shows this preview of your card, and anyone who clicks lands on your card with a button to make their own.

<img src="docs/screenshots/share-preview.png" alt="Preview image shown on X" width="100%" />

### The cards

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/card-nft.png" alt="Card with NFT art" width="100%" /><br /><b>With your NFT as card art</b></td>
    <td align="center" width="33%"><img src="docs/screenshots/card-machine.png" alt="Card with Sui droplet art" width="100%" /><br /><b>No NFTs: the Sui droplet</b></td>
    <td align="center" width="33%"><img src="docs/screenshots/mobile.png" alt="Mobile view" width="100%" /><br /><b>On mobile</b></td>
  </tr>
</table>

<details>
<summary><b>Full reveal screen</b></summary>

<img src="docs/screenshots/reveal.png" alt="Card reveal screen" width="100%" />

</details>

## Card types and tiers

The first rule that matches picks your card.

| Card | Earned by |
| --- | --- |
| **The Architect** | Publishing or upgrading a Move package |
| **The Machine** | 3,000+ transactions, or 60+ a day on active days |
| **The Whale** | About $100K+ moved in SUI and stablecoins |
| **The Bitcoin Pioneer** | Using hBTC or other Bitcoin on Sui |
| **The Orderbook Sniper** | 10+ DeepBook transactions |
| **The Storage Keeper** | Storing data on Walrus |
| **The Yield Farmer** | Mostly lending and borrowing |
| **The Alchemist** | 20+ swaps and trades |
| **The Night Owl** | 35%+ of transactions between midnight and 5 am |
| **The Explorer** | 10+ different apps |
| **The Regular** | Steady activity all year |
| **The Ghost** | A quiet year |

**Tiers** come from the Sui score (activity, number of apps, consistency, value moved, wallet age and building):

`Droplet` → `Stream` → `Wave` → `Tide` → `Abyss`

## Getting started

Requires **Node.js 20+**.

```bash
git clone https://github.com/SuryaXyz-art/Sui.git
cd Sui
npm install
npm run dev
```

Open http://localhost:5173 and paste a wallet address or SuiNS name.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build a static site into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |
| `vercel dev` | Run the app together with the share-preview functions |

### Deploy

Live at **https://suiwrapped.vercel.app**, deployed on Vercel. Every push to `main` redeploys automatically.

`npm run build` produces a fully static site in `dist/`. Host it anywhere: Vercel, Netlify, Cloudflare Pages, GitHub Pages or Walrus Sites. No environment variables or API keys are needed.

## How it works

```
 wallet / SuiNS name
        │
        ▼
 ┌──────────────┐   mainnet GraphQL   ┌──────────────────────────────┐
 │ resolve name │ ──────────────────▶ │ 12 monthly checkpoint ranges │
 └──────────────┘                     │ fetched in parallel, capped  │
        │                             │ at 400 transactions/month    │
        │                             └──────────────┬───────────────┘
        ├─ testnet GraphQL ─▶ first testnet tx       │
        ├─ owned objects + kiosks ─▶ NFTs            │
        └─ Move Registry, coin metadata, SUI price ◀─┘
                              │
                              ▼
              stats ─▶ card type, score, tier ─▶ story + card
```

- **Data**: the public Sui GraphQL RPC. 2026 is split into 12 monthly checkpoint ranges, fetched in parallel through a queue that runs 3 requests at a time and retries when rate-limited.
- **App names**: Move Registry reverse lookup for each package called. Unnamed packages show a short address.
- **NFTs**: Display metadata of objects the wallet owns, plus items inside kiosks it owns.
- **Card image**: rendered with `html-to-image` at 3× scale. NFT art is loaded as a data URL so it's included in the download.
- **Share links**: the card's summary (name, type, tier, key stats, badges) is packed into a few bytes inside the link itself, `/s/<code>`, so links stay short. A Vercel Edge Function (`api/share.ts`) serves the preview tags X reads and sends visitors on to the app. A Node.js function (`api/og.ts`) draws the 1200×630 preview image with `@vercel/og`. No database, and the chain is never queried for a preview.
- **Wallet links**: `?w=name.sui` opens that wallet's Wrapped directly.

Data sources (all public, called from the browser):

| Source | Used for |
| --- | --- |
| `graphql.mainnet.sui.io` | Transactions, SuiNS, NFTs, coin metadata |
| `graphql.testnet.sui.io` | Testnet wallet age |
| `mainnet.mvr.mystenlabs.com` | App names (Move Registry) |
| CoinGecko simple price API | SUI price for USD estimates |

## Project structure

```
├── api/
│   ├── og.ts                Preview image for share links (Node.js function)
│   └── share.ts             Share link page with preview tags (Edge Function)
├── docs/screenshots/        README images
├── public/brand/            Official Sui logo files (unmodified)
├── src/
│   ├── App.tsx              Landing, loading and story screens
│   ├── App.css              Glass UI, ocean background, card styles
│   ├── components/
│   │   ├── Story.tsx        Slides, card reveal, card art picker, share
│   │   ├── Card.tsx         The shareable trading card
│   │   ├── Brand.tsx        Sui logo components
│   │   ├── Glyph.tsx        Card type glyphs and UI icons
│   │   └── Ocean.tsx        Animated background
│   └── lib/
│       ├── cardInfo.ts      Card types, tiers and badges (shared with /api)
│       ├── icons.ts         Line icon artwork (shared with /api)
│       ├── badges.ts        Badge rules
│       ├── share.ts         Share-link encoding (shared with /api)
│       ├── config.ts        Endpoints, 2026 month checkpoints, limits
│       ├── gql.ts           Throttled GraphQL client with retries
│       ├── fetchWallet.ts   SuiNS lookup, transactions, wallet age
│       ├── nfts.ts          NFTs from the wallet and its kiosks
│       ├── labels.ts        App names, coin metadata, SUI price
│       ├── stats.ts         Year stats
│       ├── archetypes.ts    Card types, Sui score, tiers
│       ├── wrapped.ts       Puts it all together
│       └── format.ts        Number, date and age formatting
└── index.html
```

## Design and brand

- **Sui logo**: official files from the [Sui media kit](https://live.standards.site/sui-media-kit), unmodified, in white on dark backgrounds with clear space, as the brand guidelines require.
- **Fonts**: Inter Tight and DM Mono, the free fallbacks the Sui guidelines name for their Everett typeface.
- **Colours**: Sui Blue 500 `#298DFF` and Gray 500 `#6C7584` from the core palette.
- **Look**: frosted glass panels, a glowing ocean background with bubbles and waves, and a holographic trading card.
- **Card art**: the wallet's own NFTs. The card falls back to the Sui droplet when there are none.

## Known limits

- Only transactions the wallet **sent** count toward 2026 stats. Wallet age counts sent and received.
- Very busy wallets are capped at 400 transactions per month and shown with a "+".
- "Value moved" uses today's SUI price, not the price on the day.
- Testnet age covers the current testnet, which started in May 2023.
- Some NFT image hosts block cross-origin downloads. Those NFTs still show in the collection slide but can't be used as card art.
- Up to 300 owned objects and 5 kiosks are scanned for NFTs.
- The public GraphQL endpoint rate-limits bursts, so busy wallets can take up to a minute.

## Roadmap

- [ ] More app names for popular packages missing from the Move Registry
- [ ] Shareable card links with preview images for X
- [ ] "Builder Wrapped" for Move developers
- [ ] Host on Walrus Sites
- [ ] Community leaderboard by card type

## Disclaimer

Sui Wrapped is a community project. It is **not affiliated with or endorsed by Sui Foundation or Mysten Labs**. The Sui name and logo belong to their owners. NFT images belong to their creators. Stats are estimates from public on-chain data and are not financial advice.

## License

[MIT](LICENSE) © 2026 SuryaXyz-art. The Sui brand assets in `public/brand/` are not covered by the MIT license.
