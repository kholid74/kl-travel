"use client"

import { useEffect, type ReactNode } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { buildLoginHref, resolveActiveDemoUser } from "@/services/demo-entry"
import { useDbStore } from "@/stores/db-store"
import { useUiHydrated, useUiStore } from "@/stores/ui-store"

/**
 * Minimal client route guard for `/dashboard/*`.
 * Keeps the server render and initial hydration neutral so unauthenticated visitors
 * are redirected to `/login` without hydration mismatch or dashboard flash.
 */
export function DashboardGate({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const uiHydrated = useUiHydrated()
  const demoEntered = useUiStore((state) => state.demoEntered)
  const personaId = useUiStore((state) => state.personaId)
  const exitDemo = useUiStore((state) => state.exitDemo)
  const db = useDbStore((state) => state.db)
  const dbStatus = useDbStore((state) => state.status)

  const dbResolved = (dbStatus === "ready" && db !== null) || dbStatus === "error"
  const resolved = uiHydrated && dbResolved
  const activeDemo = db ? resolveActiveDemoUser(db.users, db.roles, personaId) : null
  const authorized = resolved && demoEntered === true && (db ? activeDemo !== null : true)
  const search = searchParams.toString()

  useEffect(() => {
    if (!resolved || authorized) return
    if (demoEntered) exitDemo()
    router.replace(buildLoginHref(pathname, search))
  }, [resolved, authorized, demoEntered, exitDemo, router, pathname, search])

  if (!authorized) {
    return <div className="min-h-dvh bg-background" aria-busy="true" aria-label="Memuat akses demo" />
  }

  return children
}
