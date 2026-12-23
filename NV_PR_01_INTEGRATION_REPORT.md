# NV-PR-01 — Pricing Guide Integration Report

## 1. Summary & Route

- **Route implemented:** `/pricing-guide` (`src/app/pricing-guide/page.tsx`) as a standalone App Router Server Component outside `src/app/(public)/` and `src/app/(dashboard)/`.
- **Target URL path:** `/pricing-guide` (accessible directly without login, isolated from NusaVista public navbar/footer, demo banner/launcher, and dashboard chrome).
- **Visual & content baseline:** `docs/references/NusaVista_Pricing_Guide_V1.html` (Ocean Editorial theme, typography, copywriting, layout, locked pricing, comparison table, recurring costs, add-ons, process steps, FAQ, and disclaimer).
- **Dependencies added:** None (`package.json` and `package-lock.json` unchanged).

## 2. Preflight Findings

- **Repository & framework:** `nusavista-showcase` on branch `main` (`7f44e77`), Next.js `16.4.0` (App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`), React `19.3.0`, TypeScript `5.9.3`, Tailwind CSS `4.3.3`.
- **Pre-existing uncommitted changes preserved:** `docs/README.md` (modified), `docs/dashboard-menu-map.md` (untracked), `docs/references/` (untracked).
- **Route conflict check:** No existing `/pricing-guide` route or `sitemap.ts`/`sitemap.xml` existed in `src/app/` or `public/`.
- **Deployment configuration (`next.config.ts`):** Uses `headers()` for `X-Robots-Tag` and `redirects()` for `nusavista-journey.vercel.app` -> `https://nusavista-journey.demo.kalsara.id/:path*`.

## 3. Implementation Details

### CSS Isolation
- `next.config.ts` configures `turbopack.rules["*.css"]` to process all `*.css` files with `@tailwindcss/turbopack`. Because of this rule, CSS Modules (`*.module.css`) would not export class maps, so `/pricing-guide` uses a route-local stylesheet `src/app/pricing-guide/pricing-guide.css` imported only by `src/app/pricing-guide/page.tsx`.
- All rules and CSS custom properties (`--navy`, `--ink`, `--ocean`, `--teal`, `--muted`, `--paper`, `--white`, `--line`, `--warm`, `--serif`, `--sans`, `--r`) are scoped to `.pg-page` and `.pg-*` classes, leaving `src/app/globals.css` and all existing routes untouched.
- Base element resets use `:where(.pg-page)` so button variants (`.pg-btn-dark`, `.pg-btn-light`, `.pg-btn-outline`) retain proper specificity and contrast.

### Kalsara Asset & Contact Configuration
- **Logo asset:** Extracted the original Kalsara Studio WebP logo (`2048×663`, alpha channel) from `docs/references/NusaVista_Pricing_Guide_V1.html` to `public/images/kalsara-studio-logo.webp` and rendered via `next/image` (`139px` desktop / `114px` mobile in header; `110px` in footer).
- **Verified Kalsara WhatsApp (`6285156589720`) & prefilled CTAs:** Defined in `src/features/pricing-guide/pricing-guide-data.ts` (`KALSARA_WHATSAPP_NUMBER`, `buildKalsaraWhatsAppHref`, `WHATSAPP_MESSAGES`):
  - Header CTA (`Konsultasi ↗`): `Halo Kalsara, saya ingin berkonsultasi tentang sistem travel.`
  - Essential CTA (`Diskusikan Essential ↗`): `Halo Kalsara, saya tertarik dengan paket Essential Travel Website.`
  - Professional CTA (`Diskusikan Professional ↗`): `Halo Kalsara, saya tertarik dengan paket Professional Travel Website dan Booking.`
  - Advanced CTA (`Diskusikan kebutuhan ↗`): `Halo Kalsara, saya ingin mendiskusikan kebutuhan Integrated Travel Management.`
  - Final CTA (`Konsultasi via WhatsApp ↗`): `Halo Kalsara, saya ingin berkonsultasi tentang kebutuhan website dan sistem operasional travel.`
- **Footer links:** `https://kalsara.id/` and `mailto:hello@kalsara.id`.

### Locked Pricing & Content Fidelity (Revised)
- **Essential:** `Rp3,5–5 juta` (`Pengembangan satu kali`)
- **Professional:** `Rp6–10 juta` (`Pengembangan satu kali`, pill `Rekomendasi utama`)
- **Advanced:** `Mulai` `Rp15 juta` (`Penawaran sesuai lingkup proyek`)
- Hero bridging sentence added beneath the hero subheadline; surface-level copy maintained across all 3 cards, 14-row comparison table (with neutral slate-navy badges for Advanced), `Biaya rutin` (with ownership/setup note), `Add-ons & layanan` (including `Modul keagenan & komisi`), 4-step `Proses pengembangan`, and 5 `<details>/<summary>` FAQ items.
- Zero occurrences of `NusaVista` (including overriding `applicationName: null` in `metadata`), `klien kami`, `gratis/free domain/hosting`, `pengajuan booking`, `Profesional`, or `form booking online` in pricing-guide source and visible DOM.

### Visibility, Metadata & Scope Guard
- **No login required:** Accessible directly at `/pricing-guide` with HTTP `200` and no `DashboardGate` or auth redirect.
- **Search indexing controls:**
  - `metadata.robots` in `src/app/pricing-guide/page.tsx` emits `<meta name="robots" content="noindex, nofollow, noarchive"/>` and `<meta name="googlebot" content="noindex, nofollow, noarchive"/>`.
  - `next.config.ts` adds `{ source: "/pricing-guide", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] }` after `/:path*`.
  - Title uses `{ absolute: "Panduan Harga Travel — Kalsara Studio" }` and `applicationName: null` to bypass the root title template and application-name meta.
- **No sitemap inclusion:** Verified `/sitemap.xml` returns `404`; `src/app/robots.ts` stays unchanged (`Allow: /` so crawlers can read `noindex` / `X-Robots-Tag`).
- **No inbound links added:** Verified `/`, `/paket`, `/destinasi`, `/demo`, `/login`, navbar, footer, and dashboard contain zero links to `/pricing-guide`.

## 4. Files Changed

### Created
- `public/images/kalsara-studio-logo.webp`
- `src/features/pricing-guide/pricing-guide-data.ts`
- `src/app/pricing-guide/page.tsx`
- `src/app/pricing-guide/pricing-guide.css`
- `NV_PR_01_INTEGRATION_REPORT.md`

### Modified
- `next.config.ts` (added `/pricing-guide` `X-Robots-Tag: noindex, nofollow, noarchive` header rule)

## 5. Validation & Regression Checks

### Static Checks & Unit Tests
- `npm run lint` (`eslint`): **Passed** (0 errors, 0 warnings).
- `npm run typecheck` (`next typegen && tsc --noEmit`): **Passed** (0 errors).
- `npm test` (`vitest run`): **Passed** — 13 test files, 157 tests passed.
- `npm run build` (`next build`): **Passed** (with `BypassSandbox: true` on Windows so Turbopack can create `.next/node_modules` junctions, and retried once after Next.js 16.4.0's built-in `SecurityFatalError` upgrade nudge) — 101/101 routes generated including static `○ /pricing-guide`.

### Production Server Smoke Tests & Headless Chrome QA (`next start` on `127.0.0.1:3211`)
- **HTTP & Metadata Checks:**
  - `GET /pricing-guide` -> `200`, `X-Robots-Tag: noindex, nofollow, noarchive`, `<meta name="robots" content="noindex, nofollow, noarchive">`, `<meta name="googlebot" content="noindex, nofollow, noarchive">`, `<title>Panduan Harga Travel — Kalsara Studio</title>`.
  - `GET /`, `/paket`, `/destinasi`, `/demo`, `/login` -> `200`, `X-Robots-Tag: noindex, nofollow`, zero references to `/pricing-guide`.
  - `GET /robots.txt` -> `200` (`User-Agent: *\nAllow: /`).
  - `GET /sitemap.xml` -> `404`.
  - `/dashboard` in browser -> redirects to `/login` as expected; `/` renders `NusaVista Journey — Open trip & private trip Nusantara` with `overflowX: false`.
- **Interactive & Asset Checks on `/pricing-guide`:**
  - **Runtime health:** 0 console errors, 0 page exceptions, 0 failed network requests.
  - **Images:** Both header (`139×45`) and footer (`110×35`) Kalsara Studio logos loaded (`complete: true`).
  - **Internal anchor:** Clicking `a[href="#perbandingan"]` scrolled from `scrollY: 0` to `scrollY: 1433` (`#perbandingan` top at `24.4375px`, matching `scroll-margin-top: 24px`).
  - **FAQ accordions:** All 5 `<details>` items toggled `false -> true -> false` cleanly on click.
  - **WhatsApp & external links:** All 5 WhatsApp CTAs point to `https://wa.me/6285156589720?text=...` with distinct per-package messages, `target="_blank"`, and `rel="noopener noreferrer"`.

### Viewport & Overflow Verification
| Viewport | `innerWidth` | `scrollWidth` | Page Horizontal Overflow | Comparison Table (`scrollWidth / clientWidth`) |
|---|---:|---:|---|---|
| Desktop `1440×900` | `1440` | `1425` | None (`false`) | `1086 / 1086` (`tableScrollable: false`) |
| Desktop `1280×800` | `1280` | `1265` | None (`false`) | `1086 / 1086` (`tableScrollable: false`) |
| Mobile `390×844` | `390` | `390` | None (`false`) | `660 / 344` (`tableScrollable: true`) |
| Mobile `360×800` | `360` | `360` | None (`false`) | `660 / 328` (`tableScrollable: true`) |

### Screenshots Captured & Visually Inspected
Saved in `C:\Users\Kholid\.gemini\antigravity-cli\brain\4e4842c8-7363-4c20-966c-360e15eb301f\screenshots\`:
- Desktop `1440×900` (above the fold): `pricing-guide-desktop-1440-fold.png`
- Desktop `1440×900` (full page): `pricing-guide-desktop-1440-full.png`
- Desktop `1280×800` (full page): `pricing-guide-desktop-1280-full.png`
- Mobile `390×844` (above the fold): `pricing-guide-mobile-390-fold.png`
- Mobile `390×844` (full page): `pricing-guide-mobile-390-full.png`
- Mobile `360×800` (full page): `pricing-guide-mobile-360-full.png`

## 6. Stop Condition Status

- Implementation, build, smoke tests, and visual QA are complete.
- No `git commit`, `git push`, or production deployment was executed (awaiting owner review and approval).
