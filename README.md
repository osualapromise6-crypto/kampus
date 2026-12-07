# kampus — Student Accommodation Finder

Campus-anchored student housing search for the Nigerian market. Verified listings,
real distance to your lecture hall, and the **total** cost — not just the advertised rent.

Built with React 19 + Vite + Tailwind CSS. No backend, no API keys, no database.

---

## Running it locally

You need **Node.js 18 or newer**. Check with `node -v`.
If you don't have it, grab the LTS build from <https://nodejs.org>.

Open the project folder in VS Code, then open the integrated terminal
(``Ctrl+` `` on Windows/Linux, ``Cmd+` `` on macOS) and run:

```bash
npm install     # first time only — pulls dependencies
npm run dev     # starts the dev server
```

Vite prints a local URL and opens it for you:

```
  ➜  Local:   http://localhost:5173/
```

`Ctrl+C` in the terminal stops the server.

> **Windows note:** if PowerShell blocks `npm` with a script-execution error, either use
> the **Git Bash** or **Command Prompt** profile in the VS Code terminal dropdown, or run
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once in an admin PowerShell.

### Troubleshooting

**`Error: Cannot find native binding` / `Cannot find module '@rolldown/binding-win32-x64-msvc'`**

You're on an older copy of this project that used Vite 8. Vite 8 requires Node
`^20.19.0 || >=22.12.0` — on anything older (e.g. 20.16) npm skips its native binary and
the build dies. This project now pins **Vite 6**, which supports Node 18/20/22 and uses
Rollup instead. Re-download the zip, then:

```bash
rm -rf node_modules package-lock.json   # PowerShell: rd /s /q node_modules
npm install
```

**Anything else odd after switching branches or versions** — same fix. Deleting
`node_modules` and `package-lock.json` and reinstalling resolves almost all native-binary
and stale-dependency errors.

**Port 5173 already in use** — `npm run dev -- --port 3000`.

### Other commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the built `dist/` on port 4173 |
| `npm run lint` | Lint with oxlint |

---

## Logging in

**There is no authentication.** The login page is a role switcher for demoing the
three interfaces — see *Demo mode* below.

Go to `/login`, click a role card, leave email and password **blank**, hit **Log in**:

| Role | Lands on | Signed in as |
|---|---|---|
| Student | `/search` | Tolu Adeyemi |
| Landlord / agent | `/landlord` | Chinelo Okafor (Bright Homes Realty) |
| Admin | `/admin` | Admin User |

You can also navigate straight to `/admin` or `/landlord` without logging in.

---

## Demo mode — no real authentication

This is a **front-end prototype**. Be aware that:

- The password field is decorative — it is never read.
- No credentials are checked; there is no user table and no server.
- There are no route guards. Every dashboard is reachable by URL.
- The "session" is a plain object in `localStorage` under `kampus.v1`, so anyone can
  give themselves admin in the browser console.

Making this real is a backend job: hashed passwords, server-issued session cookies, and
**server-side** role checks on every privileged action. Client-side guards only hide menu
items — they don't secure anything.

All data is generated at build time into `src/data/properties.js`. Favourites, enquiries,
viewings and reports live in `localStorage`, so they survive a refresh but are local to
your browser. To wipe your state: `localStorage.removeItem('kampus.v1')` then reload.

---

## Project layout

```
src/
  components/   Header, Footer, PropertyCard, MapView, Chart, DashLayout, Filters…
  pages/        15 routes — Home, Search, MapPage, Property, Compare, Budget,
                Favorites, Enquiries, Viewings, Profile, Safety, Login,
                Landlord/*, Admin/*, NotFound
  lib/          geo (haversine + travel time), search (filters + NL parser),
                format (₦ + total cost), cn (clsx + tailwind-merge)
  data/         universities.js (8 campuses) · properties.js (generated)
  store/        AppStore.jsx — reducer + localStorage persistence
scripts/
  gen-properties.mjs   regenerates the 93-property dataset (seeded, deterministic)
public/
  img/          property photos      fonts/  ClashDisplay + Poppins (self-hosted)
```

`src/data/properties.js` is **generated — don't hand-edit it.** To change the dataset,
edit `scripts/gen-properties.mjs` and run:

```bash
node scripts/gen-properties.mjs
```

It's seeded, so the output is identical on every machine.

---

## Design system

Tokens live in `tailwind.config.js`, which **replaces** the default theme rather than
extending it — if a colour, spacing step, radius or shadow isn't a token, it isn't
available. Component classes (`.btn`, `.card`, `.badge`, `.field`, `.input-search`,
`.chip`, `.nav-item`) are defined in `src/index.css`.

- **Type:** ClashDisplay is reserved for the hero `display-xl` headline only. Poppins
  everywhere else.
- **Colour:** `primary` yellow appears 1–2 times per viewport. One `accent-lavender-soft`
  promo section per page; lavender is for borders and details, never buttons.
- **Layout:** 1280px max shell, 96px between sections, alternating canvas/cloud
  backgrounds separated by curve dividers.

Verified free of horizontal scroll across 26 routes × 6 breakpoints (360px → 1440px).

---

## Deploying

It's a static site — any host works:

```bash
npm run build     # outputs dist/
```

Drag `dist/` onto Netlify, or `vercel deploy`. One catch: the app uses client-side
routing, so the host must rewrite all paths to `index.html` or deep links like
`/property/p001` will 404 on refresh. Vercel and Netlify usually detect Vite and handle
this; if not, add a `_redirects` file containing `/*  /index.html  200`.
