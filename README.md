# MetaScout (prototype)

MetaScout is a game-style esports scouting prototype. It shows three ideas in under three minutes:

1. **Player profiles**: a role label plus stats for each player.
2. **Team builder**: pick 5 players and get a 0–100 synergy score with a plain-language tip.
3. **Scouting report**: a one-page, printable summary.

It also has a **Compare** screen (two players side by side), a **Role Map** chart, and a simulated **Coach / Analyst / Player / Admin** role switch.

> **Demo data only.** All 20 players in `players.csv` are fictional. Every screen is labelled DEMO DATA.

Built for an entrepreneurship course project by Muhammad Ali Naeem and team, following the *MetaScout – Product Requirements Document (Prototype)* (PDF in this repo).

## Just want to look at it?

**Live demo:** https://tahadar7.github.io/metascout/

Or open **`MetaScout.html`** in Chrome, Edge or Firefox. It is a single offline file, so there is nothing to install.

## Run it from source

You need [Node.js](https://nodejs.org) 20 or newer (it includes npm) and Git.

```bash
git clone <this-repo-url>
cd <repo-folder>/metascout
npm install
npm run dev
```

Vite prints a local address (usually http://localhost:5173). Open it in your browser.

### Other commands (run inside `metascout/`)

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build the single-file app to `metascout/dist/index.html` |
| `npm run preview` | Serve the built app locally |
| `npm test` | Run the unit tests for the scoring logic |

To refresh the shareable file after a build, copy `metascout/dist/index.html` over both `MetaScout.html` and `docs/index.html` in the repo root. The `docs/` copy is what GitHub Pages serves.

### Handy URL flags

Add these to the address, for example `http://localhost:5173/?skip`:

| Flag | Effect |
|---|---|
| `?skip` | Skip the intro |
| `?tour` | Start the guided demo |
| `?embed` | Hide the outer frame |
| `?debug` | Show debug info |

## Demo guide (for whoever records the demo)

Target length: **about 3 minutes**. Open `MetaScout.html` (or `npm run dev`) in a full-size window. Use `?skip` in the address to jump past the intro when rehearsing. The app has a built-in **guided tour** (`?tour`) that walks through the same flow, which is handy as a safety net.

### What the app is
A scouting tool for esports teams. A **Coach** or **Analyst** browses players, sees how good each one is for their role, builds a 5-player roster, gets a **synergy score** (0–100) with a plain tip, and prints a one-page **scouting report**. It all runs on fictional data and every screen carries a **DEMO DATA** label.

### The four views (top-right "View as" menu)
This is a simulated role switch (no login) that shows who the product is for. Each view sees different tabs.

| View | Who it is | Tabs they see |
|---|---|---|
| **Coach** | Runs a team and decides who to sign | Players, Team Builder, Compare, Role Map, Report, Plans |
| **Analyst** | Writes scouting reports for teams | Players, Compare, Role Map, Report |
| **Player** | Checks how scouts see them | My Profile, Role Map, Report |
| **Admin** | Runs the platform and its data | Data, Scoring Rules, Plans |

Start the demo in **Coach**. Switch to Analyst, Player or Admin near the end if time allows.

### Suggested flow (about 3 minutes)

| Time | Screen | What to do | What to say |
|---|---|---|---|
| 0:00 | **Intro, then Players** | Let the logo intro play (any key skips it). | "Twenty fictional players, all demo data." |
| 0:20 | **Players** | Click the **Carry** role chip. Try search or sort. | Each card shows name, role, a rating and a tier. Filters make the pool easy to scan. |
| 0:40 | **Player profile** | Click a player. | The radar shows 6 stats. "Survival" is the inverse of deaths, so a bigger shape is always better. The overall rating is weighted by role. |
| 1:10 | **Team Builder** | Add 5 players with **no Support** (click Add, or drag cards into the slots). | The gauge is low and the tip says a role is missing. |
| 1:50 | **Team Builder** | Click the **Best fill-in** button in the tip card. | The score jumps. The tool shows which swap helps most and by how many points. |
| 2:20 | **Report** | Click **Generate report**. | A one-page summary. Use **Print / Save as PDF** or **Copy summary**. |
| 2:40 | **Plans** | Open the Plans tab. | Who pays and how (Starter, Team, Pay-per-report). Prices are illustrative and still to be validated with customers. |
| 2:50 | **View as** | Switch to Analyst, Player or Admin. | The same data, a different job. |

Optional extras: **Compare** puts two players side by side, and **Role Map** plots all 20 players so the role clusters are visible.

### What each page shows

- **Players (hub):** all 20 players as cards, or as a list. Role chips, search, sort and filters narrow the pool. "Compare" on a card queues a player for comparison.
- **Player profile:** one player's rating, tier, role, radar chart of 6 stats, a plain-language read, and buttons to add to the roster or generate a report.
- **Team Builder:** 5 roster slots on top, the player pool below, and the synergy panel. Drag and drop works with mouse and touch. The roster is saved in your browser.
- **Compare:** two players, mirrored bars, a radar overlay, and a one-line verdict. The better value in each row is marked.
- **Role Map:** a scatter plot of damage per minute against assists, coloured by role. Hover for a mini card, click to open the profile.
- **Report:** a printable one-page report for a player or a whole roster, with a DEMO DATA watermark.
- **Plans:** the three pricing plans and who each is for.
- **Data (Admin):** the full player table. Click a column title to sort and drag a column edge to resize. **Download CSV** saves the rows in the order shown.
- **Scoring Rules (Admin):** the weights and thresholds behind the ratings and the synergy score.
- **My Profile (Player):** the player's own card as scouts see it.

### What the labels and numbers mean

**Roles**

| Role | Meaning |
|---|---|
| Carry | Damage dealer. Wins fights with kills and damage. |
| Support | Team enabler. Keeps the team alive and sets up plays. |
| Initiator | Play starter. Opens fights and creates space. |
| Flex | Gap filler. Adapts to whatever the team lacks. |

**Overall rating (0–100) and tier.** Raw stats are scaled to a fixed range, then weighted by role. For example, a Carry counts damage and kills heavily, and a Support counts assists most. The tier is the card frame:

| Tier | Rating |
|---|---|
| Elite | 74 and up |
| Gold | 62 to 73 |
| Silver | 48 to 61 |
| Bronze | below 48 |

**The six stats:** kills, deaths (lower is better, shown as *Survival* on the radar), assists, win rate, damage per minute, and consistency (how steady a player is from match to match).

**Synergy score (0–100)** is the sum of three parts, each shown as a bar with a plain caption:

| Part | Max | What it rewards |
|---|---|---|
| Role coverage | 40 | 10 points for each different role on the roster. Extra players in one role beyond two lose points. |
| Performance | 35 | The average rating of the five players. |
| Consistency | 25 | The average consistency of the five players. |

**Score bands:** **Contender** is 80 or more, **Solid** is 62 to 79, and **Risky** is below 62.

**The tip card** is a plain-language note, for example "Missing a Support. Adding one would raise your score by about 12 points." The **best fill-in** chip shows the swap that raises the score most.

**DEMO DATA** appears on every screen and on printed reports. No real player or team is shown.

### Recording tips
- Use a 1440 × 900 window or larger, and reset first by clearing site data so the roster starts empty.
- Press **F11** for full screen. Use Ctrl+Shift+R if a screen looks out of date.
- For a phone recording, open the page on a phone, or add `?embed` on desktop and use the browser's device mode.
- Sound effects are optional and there is a speaker button in the top bar.

## Project layout

```
players.csv            The 20 fictional players (source of truth for all data)
MetaScout.html         Pre-built single-file app, open it directly
metascout/             The React app
  src/logic/           Scoring, synergy and CSV parsing (pure functions, unit tested)
  src/screens/         Hub, Profile, Builder, Compare, Role Map, Report, Admin
  src/components/      Shared UI pieces
  src/styles/          Tailwind theme and custom CSS
```

## Tech stack

React, Vite, Tailwind CSS v4, Framer Motion, GSAP, Lenis, Sonner (toasts), TanStack Table (Admin table), canvas-confetti, Floating UI. The build is inlined into one HTML file with `vite-plugin-singlefile`.

## Editing the data

Change `players.csv` and rebuild. Rows with a missing or non-numeric stat, or an unknown role, are skipped and logged in the browser console.

## Troubleshooting

- **Page looks old after a rebuild:** hard refresh with Ctrl+Shift+R.
- **`npm install` fails:** check `node -v` is 20 or newer.
- Your progress (roster, role view) is saved in the browser's localStorage. Clear site data to reset.
