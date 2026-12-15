import { describe, expect, it } from "vitest"
import { getVisibleDashboardNav } from "@/components/dashboard/nav-config"
import { DEFAULT_PERSONA_ID, ROLES, USERS } from "@/data/fixtures/people"
import {
  buildLoginHref,
  getDefaultDemoSelection,
  getDemoRoleOptions,
  resolveActiveDemoUser,
  sanitizeDashboardRedirect,
} from "@/services/demo-entry"
import { useUiStore } from "@/stores/ui-store"

describe("demo entry role and persona options", () => {
  it("lists all active roles in canonical order and excludes invited members", () => {
    const options = getDemoRoleOptions(USERS, ROLES)
    expect(options.map((o) => o.role.key)).toEqual(["owner", "sales", "operations", "finance", "content"])

    const sales = options.find((o) => o.role.key === "sales")
    expect(sales?.users.map((u) => u.id)).toEqual(["usr_dimas", "usr_sekar"])
    expect(sales?.users.some((u) => u.id === "usr_fajar")).toBe(false)
  })

  it("defaults fresh entry to Owner (Rania Prameswari)", () => {
    const options = getDemoRoleOptions(USERS, ROLES)
    expect(getDefaultDemoSelection(options, DEFAULT_PERSONA_ID)).toEqual({
      roleId: "role_owner",
      userId: "usr_rania",
    })
  })

  it("rejects missing, invited, inactive, or roleless personas", () => {
    expect(resolveActiveDemoUser(USERS, ROLES, "usr_rania")?.role.key).toBe("owner")
    expect(resolveActiveDemoUser(USERS, ROLES, "usr_fajar")).toBeNull()
    expect(resolveActiveDemoUser(USERS, ROLES, "usr_obsolete")).toBeNull()
    expect(resolveActiveDemoUser(USERS, ROLES, "")).toBeNull()

    const deactivated = USERS.map((u) => (u.id === "usr_dimas" ? { ...u, status: "inactive" as const } : u))
    expect(resolveActiveDemoUser(deactivated, ROLES, "usr_dimas")).toBeNull()
  })
})

describe("demo entry redirects", () => {
  it("only allows internal /dashboard redirects", () => {
    expect(sanitizeDashboardRedirect(null)).toBe("/dashboard")
    expect(sanitizeDashboardRedirect("")).toBe("/dashboard")
    expect(sanitizeDashboardRedirect("/")).toBe("/dashboard")
    expect(sanitizeDashboardRedirect("//evil.example/dashboard")).toBe("/dashboard")
    expect(sanitizeDashboardRedirect("https://evil.example/dashboard")).toBe("/dashboard")
    expect(sanitizeDashboardRedirect("/dashboard-other")).toBe("/dashboard")
    expect(sanitizeDashboardRedirect("/dashboard")).toBe("/dashboard")
    expect(sanitizeDashboardRedirect("/dashboard/bookings?status=pending")).toBe("/dashboard/bookings?status=pending")
  })

  it("builds login URL with optional next target", () => {
    expect(buildLoginHref("/dashboard")).toBe("/login")
    expect(buildLoginHref("/dashboard/bookings", "status=pending")).toBe(
      "/login?next=%2Fdashboard%2Fbookings%3Fstatus%3Dpending",
    )
  })
})

describe("ui store demo entry session state", () => {
  it("starts unentered, enters with selected persona, and exits without clearing unrelated UI state", () => {
    useUiStore.setState({
      sidebarCollapsed: true,
      personaId: DEFAULT_PERSONA_ID,
      demoEntered: false,
      views: { inquiries: "board" },
    })

    expect(useUiStore.getState().demoEntered).toBe(false)

    useUiStore.getState().enterDemo("usr_sekar")
    expect(useUiStore.getState().demoEntered).toBe(true)
    expect(useUiStore.getState().personaId).toBe("usr_sekar")

    useUiStore.getState().exitDemo()
    expect(useUiStore.getState().demoEntered).toBe(false)
    expect(useUiStore.getState().sidebarCollapsed).toBe(true)
    expect(useUiStore.getState().views).toEqual({ inquiries: "board" })
  })
})

describe("permission-based dashboard sidebar navigation", () => {
  const navHrefsFor = (roleKey: (typeof ROLES)[number]["key"]) => {
    const role = ROLES.find((r) => r.key === roleKey)!
    return getVisibleDashboardNav((p) => role.permissions.includes(p)).flatMap((g) => g.items.map((i) => i.href))
  }

  it("exposes all 17 modules for Owner and restricts modules per role capabilities", () => {
    expect(navHrefsFor("owner")).toHaveLength(17)
    expect(navHrefsFor("sales")).toEqual([
      "/dashboard",
      "/dashboard/inquiries",
      "/dashboard/bookings",
      "/dashboard/customers",
      "/dashboard/payments",
      "/dashboard/invoices",
      "/dashboard/reports",
    ])
    expect(navHrefsFor("operations")).toEqual([
      "/dashboard",
      "/dashboard/packages",
      "/dashboard/destinations",
      "/dashboard/departures",
      "/dashboard/operations",
      "/dashboard/costing",
      "/dashboard/reports",
    ])
    expect(navHrefsFor("finance")).toEqual([
      "/dashboard",
      "/dashboard/bookings",
      "/dashboard/payments",
      "/dashboard/invoices",
      "/dashboard/costing",
      "/dashboard/reports",
    ])
    expect(navHrefsFor("content")).toEqual([
      "/dashboard",
      "/dashboard/packages",
      "/dashboard/destinations",
      "/dashboard/content",
      "/dashboard/articles",
      "/dashboard/testimonials",
    ])
  })
})
