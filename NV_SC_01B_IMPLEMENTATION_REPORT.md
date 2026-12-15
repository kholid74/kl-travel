# NV-SC-01B — NusaVista Demo Entry Implementation Report

## 1. Entry Route

- **Actual entry route:** `/login` (`src/app/login/page.tsx` rendering `src/features/demo/components/demo-login.tsx` inside `<ThemeScope scope="dashboard">` with `<Toaster />`).
- Prerendered statically by `next build` (`○ /login`) with `noindex, nofollow` metadata inherited from `src/app/layout.tsx`.

## 2. Existing Role and Persona Inventory

Derived from `src/data/fixtures/people.ts` and live `db.users` / `db.roles` at runtime:

| Role | Internal Key / ID | Description | Active Personas | Non-active (Excluded from Entry) |
|---|---|---|---|---|
| **Owner** (default) | `owner` / `role_owner` | Akses penuh ke seluruh modul, termasuk tim dan pengaturan. | **Rania Prameswari** (`Pemilik & Direktur`) | — |
| **Sales** | `sales` / `role_sales` | Mengelola inquiry, penawaran, booking, dan pelanggan. | **Dimas Prakoso** (`Sales Lead`), **Sekar Ayuningtyas** (`Sales Executive`) | Fajar Nugroho (`invited`) |
| **Operasional** | `operations` / `role_operations` | Mengelola paket, keberangkatan, dan persiapan trip. | **Bayu Saputra** (`Operations Manager`) | — |
| **Finance** | `finance` / `role_finance` | Mencatat dan memverifikasi pembayaran, refund, serta HPP. | **Lestari Handayani** (`Finance & Admin`) | — |
| **Content** | `content` / `role_content` | Mengelola konten website, artikel, testimoni, dan publikasi paket. | **Nadia Putri** (`Content & Marketing`) | — |

- Fresh `/login` loads default to **Owner** (`Rania Prameswari`).
- Roles with a single active persona render the fixed account summary card (`Akun demo`).
- **Sales** (2 active personas) renders a persona `<select>` under `Akun demo` alongside the account summary card.
- Internal IDs (`usr_*`, `role_*`) and emails are hidden from the visible summary and preserved in application state.

## 3. Demo Entry State Mechanism

- Stored in `useUiStore` (`src/stores/ui-store.ts`, persisted under `localStorage` key `nusavista-demo:ui` with `skipHydration: true`):
  - `demoEntered: boolean` (default `false`)
  - `enterDemo(userId: string)` — sets `{ personaId: userId, demoEntered: true }`
  - `exitDemo()` — sets `{ demoEntered: false }` only (preserves `nusavista-demo:db` business data and unrelated UI preferences)
  - `useUiHydrated()` — subscribes via `useSyncExternalStore` to `useUiStore.persist.onFinishHydration` / `hasHydrated()`
- Pure resolution helpers in `src/services/demo-entry.ts`:
  - `getDemoRoleOptions` groups `active` users by role in canonical `ROLE_ORDER`.
  - `getDefaultDemoSelection` selects Owner (`DEFAULT_PERSONA_ID`) as the fresh entry default.
  - `resolveActiveDemoUser` ensures `personaId` maps to an existing `active` user with a valid role.
  - Pre-existing browser storage containing only `personaId` (without `demoEntered: true`) or an obsolete/inactive `personaId` is treated as unentered.

## 4. Routing Behavior

- **Dashboard guard (`src/components/dashboard/dashboard-gate.tsx` in `src/app/(dashboard)/dashboard/layout.tsx`):**
  - Renders a neutral `min-h-dvh bg-background` placeholder until both `useUiHydrated()` and `dbStore` resolve, preventing hydration mismatches and visible dashboard flashes.
  - Redirects unentered visitors (or sessions with an invalid/inactive `personaId`) from `/dashboard` and any `/dashboard/*` subroute to `/login` (preserving deep dashboard paths via sanitized `?next=...`, validated by `sanitizeDashboardRedirect` to allow only internal `/dashboard` targets).
  - Never auto-redirects from `/login` back to `/dashboard`, preventing redirect loops.
- **Dashboard persona menu (`src/components/dashboard/persona-switcher.tsx`):**
  - Preserves existing persona switching across active team members.
  - Adds **Keluar dari demo** at the bottom of the dropdown, calling `exitDemo()` and navigating to `/login` without deleting or resetting business data.
- **Public entry links:**
  - Footer (`src/components/public/site-footer.tsx`), `/demo` (`src/app/(public)/demo/page.tsx`), and root 404 (`src/app/not-found.tsx`) link to `/login`.
  - Floating demo panel (`src/features/demo/components/demo-panel.tsx`) links to `/login` when `!demoEntered` and `/dashboard` when `demoEntered`.
  - Public booking/inquiry confirmation deep links (`/dashboard/bookings/[id]`, `/dashboard/inquiries/[id]`) and public booking/inquiry flows remain functional; unentered visitors following deep links pass through `/login?next=...`.
- **Reset & guide reuse:**
  - `/login` reuses `ResetDemoButton` (`AlertDialog` confirmation, cancel leaves data unchanged, confirm rebuilds seed data and resets form selection to Owner) and links `Panduan demo` to `/demo`.

## 5. Files Changed

### Created
- `src/app/login/page.tsx`
- `src/features/demo/components/demo-login.tsx`
- `src/components/dashboard/dashboard-gate.tsx`
- `src/services/demo-entry.ts`
- `src/services/demo-entry.test.ts`
- `NV_SC_01B_IMPLEMENTATION_REPORT.md`

### Modified
- `src/stores/ui-store.ts`
- `src/app/(dashboard)/dashboard/layout.tsx`
- `src/components/dashboard/persona-switcher.tsx`
- `src/components/public/site-footer.tsx`
- `src/app/(public)/demo/page.tsx`
- `src/features/demo/components/demo-panel.tsx`
- `src/app/not-found.tsx`

## 6. Validation Results

### Automated Checks
- `npm run typecheck` (`next typegen && tsc --noEmit`): **Passed** (0 errors).
- `npm run lint` (`eslint`): **Passed** (0 errors, 0 warnings).
- `npm test` (`vitest run`): **Passed** — 13 test files, 156 tests passed (including 6 new tests in `src/services/demo-entry.test.ts`).
- `npm run build` (`next build`): **Passed** — compiled and statically generated 99 routes including `○ /login` (retried once after Next.js 16.4.0's built-in `agentUpgrade` security reminder paused the initial build invocation).

### Lightweight Browser Validation (`next start` + headless Chrome via CDP)
All checks passed with **0 console errors**, **0 uncaught exceptions**, and **0 hydration errors**:
- Fresh `/dashboard` access redirected to `/login`.
- Fresh `/dashboard/bookings?status=pending` redirected to `/login?next=%2Fdashboard%2Fbookings%3Fstatus%3Dpending`.
- `/login` defaulted to Owner (`Rania Prameswari`), listed all 5 roles (`Owner`, `Sales`, `Operasional`, `Finance`, `Content`), hid internal IDs, and showed the 2-persona selector for `Sales` (`Dimas Prakoso`, `Sekar Ayuningtyas`).
- Viewport checks with zero horizontal overflow (`scrollWidth <= innerWidth`): `1440px` (`1440/1440`), `768px` (`768/768`), `390px` (`390/390`, brand panel hidden, mobile logo visible), `320px` (`320/320`).
- Reset dialog cancellation preserved demo data; confirming reset rebuilt the demo database.
- Entering as `Sales` -> `Sekar Ayuningtyas` opened `/dashboard` with `Sekar Ayuningtyas` active; reloading `/dashboard` preserved `Sekar Ayuningtyas`.
- Switching persona in the dashboard header to `Bayu Saputra` succeeded.
- Clicking `Keluar dari demo` returned to `/login` without resetting business data, and subsequent `/dashboard` access redirected back to `/login`.
- Public `/` footer link points to `/login`, and `/paket/sailing-komodo-phinisi-3h2m/pesan` remained accessible without demo login.

### Screenshots
Saved in conversation artifacts (`C:\Users\Kholid\.gemini\antigravity-cli\brain\99f44337-3ca9-47c6-a46a-8a3c52d5a1da\screenshots\`):
- Desktop default (`1440×900`): `login-desktop-default.png`
- Desktop alternative role (`1440×900`, Sales — Sekar Ayuningtyas): `login-desktop-sales.png`
- Tablet (`768×1024`): `login-tablet-768.png`
- Mobile (`390×844`): `login-mobile-390.png`
- Mobile (`320×700`): `login-mobile-320.png`

## 7. Known Limitations and Deviations

- **Client-side demo gate:** Entry state lives in browser `localStorage` (`nusavista-demo:ui`) rather than server auth/cookies, matching NusaVista's client-only `DemoDatabase` architecture.
- **Print routes (`/print/invoices/[id]`, `/print/manifest/[departureId]`):** Left outside `DashboardGate` in `src/app/print/layout.tsx` as standalone print-ready views.
- **No external Playwright dependency installed:** Browser checks and screenshots were executed using the locally installed Google Chrome binary via CDP over Node.js built-in WebSocket.
- **Unrelated repo worktree note:** Next.js 16.4.0 emitted a security upgrade nudge during `next build`; Next.js remains on `16.4.0` in this checkout per NV-SC-01B scope boundaries.

## 8. Git Status

- Branch: `main` (`7f44e77`), no commits, pushes, merges, or deployments performed.
- Preserved unrelated owner changes: `docs/README.md` (modified), `docs/dashboard-menu-map.md` (untracked), `docs/prototypes/` (untracked).
- Note: a separate sibling Git worktree (`../kl-travel-next-16.5.1` on branch `upgrade/next-16.5.1`) created during an earlier interrupted request exists outside this working tree; this repository checkout on `main` was not upgraded.
