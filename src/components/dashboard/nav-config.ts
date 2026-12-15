import {
  Calculator,
  CalendarDays,
  ChartColumn,
  ClipboardCheck,
  Inbox,
  LayoutDashboard,
  MapPin,
  Newspaper,
  Package,
  PanelsTopLeft,
  Quote,
  Receipt,
  Settings,
  ShieldCheck,
  Ticket,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import type { Permission } from "@/domain/entities"

export interface DashboardNavItem {
  label: string
  href: string
  icon: LucideIcon
  /** Visible when the active role holds at least one of these permissions (always visible when omitted). */
  permissions?: Permission[]
}

export interface DashboardNavGroup {
  label: string
  items: DashboardNavItem[]
}

/** Information architecture from requirement §5. */
export const DASHBOARD_NAV: DashboardNavGroup[] = [
  { label: "Ringkasan", items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }] },
  {
    label: "Penjualan",
    items: [
      { label: "Inquiry & Leads", href: "/dashboard/inquiries", icon: Inbox, permissions: ["inquiries.manage"] },
      { label: "Booking", href: "/dashboard/bookings", icon: Ticket, permissions: ["bookings.manage", "bookings.cancel"] },
      { label: "Pelanggan", href: "/dashboard/customers", icon: Users, permissions: ["inquiries.manage"] },
    ],
  },
  {
    label: "Manajemen Trip",
    items: [
      { label: "Paket Wisata", href: "/dashboard/packages", icon: Package, permissions: ["packages.manage", "packages.publish"] },
      { label: "Destinasi", href: "/dashboard/destinations", icon: MapPin, permissions: ["packages.manage", "packages.publish"] },
      { label: "Keberangkatan", href: "/dashboard/departures", icon: CalendarDays, permissions: ["departures.manage"] },
      { label: "Operasional Trip", href: "/dashboard/operations", icon: ClipboardCheck, permissions: ["operations.manage", "departures.manage"] },
    ],
  },
  {
    label: "Keuangan",
    items: [
      { label: "Pembayaran", href: "/dashboard/payments", icon: Wallet, permissions: ["payments.record", "payments.verify"] },
      { label: "Invoice", href: "/dashboard/invoices", icon: Receipt, permissions: ["payments.record", "payments.verify"] },
      { label: "HPP & Costing", href: "/dashboard/costing", icon: Calculator, permissions: ["costing.manage"] },
    ],
  },
  {
    label: "Konten",
    items: [
      { label: "Konten Website", href: "/dashboard/content", icon: PanelsTopLeft, permissions: ["content.manage"] },
      { label: "Artikel", href: "/dashboard/articles", icon: Newspaper, permissions: ["content.manage"] },
      { label: "Testimoni", href: "/dashboard/testimonials", icon: Quote, permissions: ["content.manage"] },
    ],
  },
  { label: "Analitik", items: [{ label: "Laporan", href: "/dashboard/reports", icon: ChartColumn, permissions: ["reports.view"] }] },
  {
    label: "Sistem",
    items: [
      { label: "Tim & Peran", href: "/dashboard/team", icon: ShieldCheck, permissions: ["team.manage"] },
      { label: "Pengaturan", href: "/dashboard/settings", icon: Settings, permissions: ["settings.manage"] },
    ],
  },
]

export function getVisibleDashboardNav(can: (permission: Permission) => boolean): DashboardNavGroup[] {
  return DASHBOARD_NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.permissions || item.permissions.some(can)),
  })).filter((group) => group.items.length > 0)
}

export function findNavItem(pathname: string): { group: DashboardNavGroup; item: DashboardNavItem } | undefined {
  let best: { group: DashboardNavGroup; item: DashboardNavItem } | undefined
  for (const group of DASHBOARD_NAV) {
    for (const item of group.items) {
      const matches = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`))
      if (matches && (!best || item.href.length > best.item.href.length)) best = { group, item }
    }
  }
  return best
}
