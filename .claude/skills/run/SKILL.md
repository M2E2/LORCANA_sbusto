---
name: run
description: Launch the Inkwell (Lorcana pack simulator) Vite dev server and drive it with headless Playwright to confirm the app actually works — market loads, a pack opens, and the collection updates. Use when asked to run, start, screenshot, or verify this app.
---

# Running Inkwell

React 18 + Vite SPA, no backend of its own — it talks live to the
public Lorcast API (`https://api.lorcast.com`) and persists to
`localStorage`. There's no unit test suite; correctness is verified by
driving the real UI in a headless browser.

## Setup (first run only)

```bash
npm install
npx playwright install chromium   # downloads the browser binary, ~115MB
```

## Start the dev server

```bash
npm run dev &
echo $! > /tmp/dev.pid
timeout 30 bash -c 'until curl -sf http://localhost:5173 >/dev/null; do sleep 1; done'
```

Vite prints its actual port on startup (`Local: http://localhost:5173/`)
— confirm it before hardcoding elsewhere; it increments if 5173 is busy.

Stop when done:

```powershell
$conn = Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue
if ($conn) { Stop-Process -Id $conn.OwningProcess -Force -Confirm:$false }
```

(`kill $(cat /tmp/dev.pid)` from Bash does not reliably kill the Vite
process on Windows — the PID from `npm run dev &` is a wrapper, not
the listener. Use the PowerShell port-owner kill above instead.)

## Drive it

No `chromium-cli` on this machine — Playwright is a project
devDependency instead. Run the smoke test:

```bash
node scripts/smoke-test.mjs
```

It navigates to the dev server, waits for the Market grid
(`.pack-card`) to populate from the live Lorcast API, opens the first
pack, clicks through all 12 reveal cards, confirms the pack summary
grid, adds the pack to the collection, switches to the Collezione tab,
and asserts at least 12 owned (non-`.missing`) cards render in
`.collection-grid`. It fails loudly (non-zero exit) on any
`pageerror`, `console.error`, or `requestfailed`.

Screenshots land in `scripts/.smoke-screenshots/` (gitignored):
`01-market`, `02-pack-opening-card1`, `03-pack-summary`,
`04-collection`, and `99-failure` if something breaks. Always look at
them, not just the exit code — a blank/dark screenshot with a "0
errors" exit can still mean nothing rendered.

Point it at a different port/URL with `SMOKE_URL=http://localhost:5174 node scripts/smoke-test.mjs`.

## Gotchas hit while building this

- **Live external API, no mocking.** The app fetches real Lorcast data
  every run — no seed data, no fixtures. Test runs are non-deterministic
  (pack contents are random) but the DOM structure and card counts are
  stable enough to assert on.
- **Vite ESM project (`"type": "module"`)** — driver scripts must be
  `.mjs` or use `import`, not `require`.
- **First `nav` can be slow** (Vite compiling on demand + real network
  fetch to Lorcast) — the script's `waitForSelector` timeouts (10-20s)
  handle this; don't replace with a flat `sleep`.
- **React controlled inputs**: use Playwright's `fill`/`click`, not
  direct DOM value assignment, for the rarity filter / "mostra
  mancanti" checkbox in Collection.jsx if you extend this script.
