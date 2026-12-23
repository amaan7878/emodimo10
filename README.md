# emodimo10 🎮

A fast, responsive browser mini-game arcade built for instant play on desktop and mobile, pre-wired with dedicated placements for all **9 Adsterra ad formats**.

## Included Games

1. **Snake Rush** — Classic neon grid snake with keyboard & swipe/D-pad controls
2. **2048 Emoji** — Slide-and-merge puzzle with emoji tiles and undo
3. **Brick Breaker** — Fast canvas breakout game with combos and lives
4. **Emoji Match** — Memory card-flip game with Easy / Medium / Hard grids
5. **Tap Blitz** — Reaction-speed emoji target game with bombs and combo streaks
6. **Tic-Tac-Toe AI** — Smart AI (Easy / Hard) or 2-player local mode

High scores and total plays are saved locally in `localStorage`. Includes a Web Audio sound-effects toggle.

## All 9 Adsterra Ad Slots

Open [`public/ads-config.js`](public/ads-config.js) to paste your live Adsterra codes for each unit:

| # | Format | Slot ID | Placement |
|---|--------|---------|-----------|
| 1 | Popunder | `popunder` | Global script slot (head/body) |
| 2 | Social Bar | `social-bar` | Global floating script slot |
| 3 | Native Banner | `native-banner` | Responsive feed between featured hero and game grid |
| 4 | Banner 728x90 | `banner-728x90` | Desktop top leaderboard |
| 5 | Banner 468x60 | `banner-468x60` | Below active game canvas / stage |
| 6 | Banner 320x50 | `banner-320x50` | Sticky mobile footer bar |
| 7 | Banner 300x250 | `banner-300x250` | Sidebar / next to active game stage |
| 8 | Banner 160x600 | `banner-160x600` | Desktop right skyscraper rail |
| 9 | Banner 160x300 | `banner-160x300` | Desktop left skyscraper rail |

When you paste your real Adsterra snippet into `code` and set `enabled: true`, that slot automatically renders the live ad instead of the placeholder frame.

You can also click **Ad Slots (9)** in the top bar or footer to inspect every slot and toggle placeholder frames during testing.

## Local Development

Open `public/index.html` with any static server, for example:

```bash
npx serve public
```

## Deploy to Cloudflare Workers

```bash
npx wrangler deploy
```

Live URL: `https://emodimo10.amaanlovesnupur.workers.dev`
