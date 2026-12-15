"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useMemo, useState, type FormEvent } from "react"
import { ChevronDown } from "lucide-react"
import { Logo } from "@/components/shared/logo"
import { ResetDemoButton } from "@/features/demo/components/demo-panel"
import { getSeedTeam } from "@/services/catalog-server"
import {
  getDefaultDemoSelection,
  getDemoRoleOptions,
  sanitizeDashboardRedirect,
} from "@/services/demo-entry"
import { useDbStore } from "@/stores/db-store"
import { useUiStore } from "@/stores/ui-store"

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function NextPathReader({ onChange }: { onChange: (value: string | null) => void }) {
  const searchParams = useSearchParams()
  const next = searchParams.get("next")
  useEffect(() => {
    onChange(next)
  }, [next, onChange])
  return null
}

/** Dedicated NusaVista demo workspace entry view (NV-SC-01B, V1.1 layout). */
export function DemoLogin() {
  const router = useRouter()
  const seed = useMemo(() => getSeedTeam(), [])
  const users = useDbStore((state) => state.db?.users)
  const roles = useDbStore((state) => state.db?.roles)
  const enterDemo = useUiStore((state) => state.enterDemo)

  const [pickedRoleId, setPickedRoleId] = useState<string | null>(null)
  const [pickedUserId, setPickedUserId] = useState<string | null>(null)
  const [guideOpen, setGuideOpen] = useState(false)
  const [nextPath, setNextPath] = useState<string | null>(null)

  const options = useMemo(
    () => getDemoRoleOptions(users ?? seed.users, roles ?? seed.roles),
    [users, roles, seed],
  )
  const defaultSelection = useMemo(
    () => getDefaultDemoSelection(options, seed.defaultPersonaId),
    [options, seed.defaultPersonaId],
  )

  const activeRoleOption =
    options.find((option) => option.role.id === pickedRoleId) ??
    options.find((option) => option.role.id === defaultSelection?.roleId) ??
    options[0]

  const activeUsers = activeRoleOption?.users ?? []
  const activeUser =
    activeUsers.find((user) => user.id === pickedUserId) ??
    (activeRoleOption?.role.id === defaultSelection?.roleId
      ? activeUsers.find((user) => user.id === defaultSelection?.userId)
      : undefined) ??
    activeUsers[0]

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!activeUser) return
    enterDemo(activeUser.id)
    router.push(sanitizeDashboardRedirect(nextPath))
  }

  return (
    <div className="min-h-svh bg-[#f7f9fa] text-[#112b40] md:grid md:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)]">
      <Suspense fallback={null}>
        <NextPathReader onChange={setNextPath} />
      </Suspense>

      <aside
        aria-label="Identitas NusaVista"
        className="relative isolate hidden flex-col justify-between gap-11 overflow-hidden bg-[linear-gradient(150deg,#0b2032_15%,#12344e_70%,#155064)] px-8 py-10 text-[#f4f9fb] md:flex lg:px-14 lg:pt-[52px] lg:pb-[30px]"
      >
        <svg
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
          viewBox="0 0 600 900"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <g fill="none" stroke="#91c7d1" strokeWidth="1" opacity=".17">
            <path d="M690 205 C475 183 402 259 390 353 S235 455 244 579 S410 675 370 820 S400 970 570 1020" />
            <path d="M690 240 C503 215 429 281 420 367 S263 465 274 575 S446 675 401 828 S431 970 590 990" />
            <path d="M690 275 C530 247 457 302 450 381 S292 474 304 571 S482 675 432 836 S462 967 610 960" />
            <path d="M690 310 C557 279 484 324 480 395 S320 484 334 567 S518 675 463 844 S493 964 630 930" />
            <path d="M690 345 C584 311 512 345 510 409 S349 493 364 563 S554 675 494 852 S524 961 650 900" />
            <path d="M690 380 C611 343 539 367 540 423 S377 502 394 559 S590 675 525 860 S555 958 670 870" />
            <path d="M690 415 C638 375 567 389 570 437 S406 512 424 555 S626 675 556 868 S586 955 690 840" />
            <path d="M690 450 C665 407 594 410 600 451 S434 521 454 551 S662 675 587 876 S617 952 710 810" />
          </g>
          <g fill="none" stroke="#91c7d1" opacity=".12">
            <circle cx="484" cy="183" r="45" />
            <circle cx="484" cy="183" r="66" />
            <circle cx="484" cy="183" r="88" />
            <path d="M484 74V292M375 183H593" strokeDasharray="3 8" />
          </g>
        </svg>

        <Logo className="w-max text-[#f4f9fb] [&_svg]:size-10 [&_.font-display]:text-[1.85rem]" />

        <div>
          <p className="mb-5 text-[11px] font-bold tracking-[2.3px] text-[#9cd2d5] uppercase">
            NUSAVISTA WORKSPACE
          </p>
          <h2 className="mb-6 max-w-[470px] font-display text-[clamp(2.375rem,4vw,3.8125rem)] leading-[1.05] tracking-[-0.015em]">
            Manajemen
            <br />
            tour &amp; travel.
          </h2>
          <p className="max-w-[355px] text-[15px] leading-[1.75] text-[#bfd2de]">
            Kelola paket wisata, booking, keberangkatan, dan pembayaran.
          </p>
        </div>

        <p className="text-xs text-[#afc7d4]">Sebuah karya Kalsara Digital Studio · 2026</p>
      </aside>

      <main
        id="konten"
        className="flex min-h-svh min-w-0 flex-col px-4 pt-5 pb-4 min-[361px]:px-6 md:px-8 md:py-6 lg:px-14 lg:pt-[30px] lg:pb-6"
      >
        <div className="flex justify-end">
          <span className="inline-flex items-center gap-[7px] rounded-full border border-[#e5d9bd] bg-[#f4eddb] px-3 py-[5px] text-xs font-medium text-[#74571e]">
            <span aria-hidden="true" className="text-[9px] text-[#a78a48]">
              ●
            </span>
            Lingkungan demo
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center py-6 md:py-12">
          <section className="mx-auto w-full max-w-[440px]" aria-labelledby="login-title">
            <div className="mb-7 text-[#102c44] md:hidden">
              <Logo className="[&_svg]:size-9 [&_.font-display]:text-[1.65rem]" />
            </div>

            <h1
              id="login-title"
              className="mb-2.5 text-[27px] leading-[1.15] font-bold tracking-[-0.03em] text-[#112b40] min-[361px]:text-[29px] md:text-[34px]"
            >
              Masuk ke NusaVista
            </h1>
            <p className="mb-6 text-[15px] text-[#536b7c] md:mb-[29px]">Pilih akun demo untuk masuk.</p>

            <form onSubmit={handleSubmit}>
              <div className="mb-[21px] md:mb-[22px]">
                <label htmlFor="role" className="mb-2 block text-[13px] font-bold text-[#112b40]">
                  Masuk sebagai
                </label>
                <div className="relative">
                  <select
                    id="role"
                    value={activeRoleOption?.role.id ?? ""}
                    onChange={(event) => {
                      setPickedRoleId(event.target.value)
                      setPickedUserId(null)
                    }}
                    className="min-h-[49px] w-full cursor-pointer appearance-none rounded-[9px] border border-[#d5dfe5] bg-white py-[11px] pr-10 pl-[13px] text-[15px] text-[#112b40] outline-none focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#4b91b5]"
                  >
                    {options.map((option) => (
                      <option key={option.role.id} value={option.role.id}>
                        {option.role.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-[#536b7c]"
                  />
                </div>
                {activeRoleOption && (
                  <p id="role-help" className="mt-[7px] text-[13px] leading-snug text-[#536b7c]">
                    {activeRoleOption.role.description}
                  </p>
                )}
              </div>

              <div className="mb-[21px] md:mb-[22px]">
                {activeUsers.length > 1 ? (
                  <>
                    <label htmlFor="account" className="mb-2 block text-[13px] font-bold text-[#112b40]">
                      Akun demo
                    </label>
                    <div className="relative mb-2.5">
                      <select
                        id="account"
                        value={activeUser?.id ?? ""}
                        onChange={(event) => setPickedUserId(event.target.value)}
                        className="min-h-[49px] w-full cursor-pointer appearance-none rounded-[9px] border border-[#d5dfe5] bg-white py-[11px] pr-10 pl-[13px] text-[15px] text-[#112b40] outline-none focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#4b91b5]"
                      >
                        {activeUsers.map((user) => (
                          <option key={user.id} value={user.id}>
                            {user.name} — {user.title}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-[#536b7c]"
                      />
                    </div>
                  </>
                ) : (
                  <p id="account-label" className="mb-2 block text-[13px] font-bold text-[#112b40]">
                    Akun demo
                  </p>
                )}

                {activeUser && activeRoleOption && (
                  <div
                    aria-labelledby={activeUsers.length > 1 ? undefined : "account-label"}
                    className="flex items-center gap-3 rounded-[9px] border border-[#d5dfe5] bg-[#eef3f6] p-3"
                  >
                    <span className="grid size-[38px] shrink-0 place-items-center rounded-full bg-[#d9e6ee] text-xs font-bold text-[#244d68]">
                      {initials(activeUser.name)}
                    </span>
                    <div className="min-w-0">
                      <strong className="block truncate text-sm font-bold text-[#112b40]">
                        {activeUser.name}
                      </strong>
                      <small className="block truncate text-xs text-[#536b7c]">
                        {activeRoleOption.role.name} · {activeUser.title}
                      </small>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={!activeUser}
                className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-[9px] bg-[#123c60] px-4 text-[15px] font-bold text-white transition-colors hover:bg-[#1a5179] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#4b91b5] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>Masuk ke dashboard</span>
                <span aria-hidden="true">→</span>
              </button>
            </form>

            <p className="mt-[13px] mb-[23px] flex items-start gap-2 text-xs text-[#536b7c]">
              <span aria-hidden="true" className="text-[#99782b]">
                ⓘ
              </span>
              <span>Data simulasi. Tidak memerlukan email atau kata sandi.</span>
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d5dfe5] pt-3 text-[13px]">
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center py-2 text-[#112b40] underline underline-offset-4 hover:text-[#1a5179]"
              >
                ← Kembali ke Website
              </Link>
              <button
                type="button"
                aria-expanded={guideOpen}
                aria-controls="demo-guide"
                onClick={() => setGuideOpen((open) => !open)}
                className="inline-flex min-h-[44px] cursor-pointer items-center py-2 text-[#112b40] underline underline-offset-4 hover:text-[#1a5179]"
              >
                Panduan demo
              </button>
            </div>

            {guideOpen && (
              <div
                id="demo-guide"
                className="mt-3 rounded-[8px] border border-[#d5dfe5] bg-[#edf4f8] p-3 text-[13px] leading-relaxed text-[#112b40]"
              >
                Pilih akun untuk menjelajahi simulasi dashboard.{" "}
                <Link href="/demo" className="font-semibold underline underline-offset-4">
                  Buka panduan demo ↗
                </Link>
              </div>
            )}
          </section>
        </div>

        <footer className="flex flex-col items-start justify-between gap-[5px] border-t border-[#d5dfe5] pt-[10px] text-[11px] text-[#536b7c] min-[361px]:flex-row min-[361px]:flex-wrap min-[361px]:items-center min-[361px]:gap-3">
          <span>Akses demo · bukan autentikasi produksi</span>
          <ResetDemoButton
            variant="ghost"
            onDone={() => {
              setPickedRoleId(null)
              setPickedUserId(null)
              setGuideOpen(false)
            }}
            className="h-auto min-h-[36px] px-0 py-1.5 text-xs font-normal text-[#536b7c] underline underline-offset-4 hover:bg-transparent hover:text-[#112b40]"
          >
            Reset data demo
          </ResetDemoButton>
        </footer>
      </main>
    </div>
  )
}
