"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import { useMemo, type ReactNode } from "react"
import { AlertCircle, ArrowRight, Plus } from "lucide-react"
import { diffDays } from "@/lib/dates"
import { formatDate, formatDateRange, formatIDR, formatIDRCompact, formatNumber, formatPercent, formatRelativeDay } from "@/lib/format"
import { cn } from "@/lib/utils"
import { BOOKING_STATUS_LABEL, INQUIRY_TYPE_LABEL, PACKAGE_STATUS_LABEL, PAYMENT_METHOD_LABEL, PIPELINE_STAGE_LABEL, READINESS_LABEL } from "@/domain/labels"
import type { RoleKey } from "@/domain/entities"
import {
  bookingTrend,
  followUpsDue,
  incompleteTravelers,
  overviewKpis,
  paymentsDue,
  popularPackages,
  PROFIT_WINDOW_DAYS,
  UPCOMING_WINDOW_DAYS,
  upcomingDepartureRows,
} from "@/domain/rules/metrics"
import { useLive } from "@/hooks/use-live"
import { usePersona } from "@/hooks/use-persona"
import { useQueryParams } from "@/hooks/use-query-params"
import { ActivityTimeline } from "@/components/dashboard/activity-timeline"
import { KpiCard } from "@/components/dashboard/kpi-card"
import { PageHeader } from "@/components/dashboard/page-header"
import { PageSkeleton } from "@/components/dashboard/page-skeleton"
import { SectionCard } from "@/components/dashboard/section-card"
import { SeatMeter } from "@/components/shared/seat-meter"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { BOOKING_STATUS_TONE } from "@/features/bookings/labels"
import { STAGE_TONE } from "@/features/inquiries/labels"
import { PACKAGE_STATUS_TONE, READINESS_TONE } from "@/features/packages/labels"

const TrendChart = dynamic(() => import("./trend-chart"), { ssr: false, loading: () => <Skeleton className="h-64 w-full" /> })

const PERIODS = [
  { value: "7", label: "7 hari" },
  { value: "30", label: "30 hari" },
  { value: "90", label: "90 hari" },
]

function WidgetList({ children, empty }: { children: ReactNode[]; empty: string }) {
  if (children.length === 0) return <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>
  return <ul className="-my-2 divide-y divide-line">{children}</ul>
}

function SeeAll({ href, label = "Lihat semua" }: { href: string; label?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-xs font-semibold text-lagoon-700 hover:underline">
      {label} <ArrowRight className="size-3.5" aria-hidden="true" />
    </Link>
  )
}

export function OverviewPage() {
  const live = useLive()
  const { user, role, can } = usePersona()
  const [query, setQuery] = useQueryParams(["periode"] as const)
  const days = PERIODS.some((p) => p.value === query.periode) ? Number(query.periode) : 30

  const data = useMemo(() => {
    if (!live) return null
    const { db, now } = live
    const pendingPayments = Object.values(db.payments)
      .filter((p) => p.status === "pending_verification" && p.direction === "in")
      .sort((a, b) => a.paidAt.localeCompare(b.paidAt))
    const catalogPackages = Object.values(db.packages).filter((p) => p.visibility === "catalog")
    const articles = Object.values(db.articles).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    const testimonials = Object.values(db.testimonials)
    const allActivity = Object.values(db.activity).sort((a, b) => b.at.localeCompare(a.at))

    return {
      kpis: overviewKpis(db, now, days),
      trend: bookingTrend(db, now, 12),
      popular: popularPackages(db, now, 90, 5),
      followUps: followUpsDue(db, now).slice(0, 6),
      payments: paymentsDue(db, now, 7).slice(0, 6),
      departures: upcomingDepartureRows(db, now, UPCOMING_WINDOW_DAYS).slice(0, 6),
      incomplete: incompleteTravelers(db, now, UPCOMING_WINDOW_DAYS).slice(0, 6),
      pendingPayments,
      pendingPaymentAmount: pendingPayments.reduce((sum, p) => sum + p.amount, 0),
      catalogPackages,
      articles,
      testimonials,
      salesActivity: allActivity.filter((e) => e.subject.type === "booking" || e.subject.type === "inquiry").slice(0, 8),
      opsActivity: allActivity
        .filter((e) => e.subject.type === "departure" || e.subject.type === "package" || e.subject.type === "booking")
        .slice(0, 8),
      contentActivity: allActivity
        .filter((e) => e.subject.type === "package" || e.subject.type === "destination" || e.subject.type === "article" || e.subject.type === "testimonial" || e.subject.type === "site_content")
        .slice(0, 8),
    }
  }, [live, days])

  if (!live || !data) return <PageSkeleton variant="overview" />
  const { db, today } = live
  const { kpis } = data
  const roleKey: RoleKey = role?.key ?? "owner"
  const changeLabel = `vs ${days} hari sebelumnya`
  const trendTotal = data.trend.reduce((sum, p) => sum + p.bookings, 0)
  const trendValue = data.trend.reduce((sum, p) => sum + p.value, 0)
  const maxPax = Math.max(1, ...data.popular.map((p) => p.pax))
  const atRiskDepartures = data.departures.filter((d) => d.readiness.atRisk).length

  const dateLabel = formatDate(today, "weekday")
  const roleDescriptions: Record<RoleKey, string> = {
    owner: `Ringkasan operasional per ${dateLabel}. Semua angka dihitung dari data booking, inquiry, dan pembayaran.`,
    sales: `Fokus penjualan (${user?.name ?? "Tim Sales"}) per ${dateLabel}: inquiry, penawaran, dan booking.`,
    operations: `Fokus operasional (${user?.name ?? "Tim Operasional"}) per ${dateLabel}: jadwal keberangkatan dan kesiapan trip.`,
    finance: `Fokus keuangan (${user?.name ?? "Tim Finance"}) per ${dateLabel}: verifikasi pembayaran, tagihan, dan HPP.`,
    content: `Fokus konten & katalog (${user?.name ?? "Tim Content"}) per ${dateLabel}: konten website, artikel, testimoni, dan publikasi paket.`,
  }

  const showPeriodFilter = roleKey === "owner" || roleKey === "sales"
  const periodBadge = showPeriodFilter ? (
    <span className="inline-flex h-5 items-center rounded-full bg-muted px-2 text-[0.6875rem] font-medium whitespace-nowrap text-text-muted tabular-nums">
      {days} hari
    </span>
  ) : undefined

  const kpiBookingCount = (
    <KpiCard
      label="Total booking"
      value={formatNumber(kpis.bookings.value)}
      badge={periodBadge}
      change={kpis.bookings.change}
      changeLabel={changeLabel}
      hint="Booking baru di periode ini, tidak termasuk yang dibatalkan."
      href="/dashboard/bookings"
    />
  )
  const kpiBookingValue = (
    <KpiCard
      label="Nilai booking"
      value={formatIDR(kpis.bookingValue.value)}
      badge={periodBadge}
      change={kpis.bookingValue.change}
      changeLabel={changeLabel}
      hint={<>Booking terkonfirmasi. Menunggu konfirmasi: <strong className="text-text-strong">{formatIDR(kpis.bookingValue.pipeline)}</strong></>}
      href="/dashboard/bookings"
    />
  )
  const kpiInquiries = (
    <KpiCard
      label="Inquiry baru"
      value={formatNumber(kpis.inquiries.value)}
      badge={periodBadge}
      change={kpis.inquiries.change}
      changeLabel={changeLabel}
      hint={
        kpis.inquiries.conversionRate === null
          ? `0 berhasil · ${kpis.inquiries.inProgress} proses · 0 gagal`
          : `Win rate: ${formatPercent(kpis.inquiries.conversionRate, 0)} (${kpis.inquiries.won} berhasil · ${kpis.inquiries.inProgress} proses · ${kpis.inquiries.lost} gagal)`
      }
      href="/dashboard/inquiries"
    />
  )
  const kpiUpcoming = (
    <KpiCard
      label="Keberangkatan mendatang"
      value={formatNumber(kpis.upcoming.departures)}
      badge={
        <span className="inline-flex h-5 items-center rounded-full bg-muted px-2 text-[0.6875rem] font-medium whitespace-nowrap text-text-muted">
          {UPCOMING_WINDOW_DAYS} hari ke depan
        </span>
      }
      hint={`${kpis.upcoming.pax} peserta terkonfirmasi`}
      href="/dashboard/departures"
    />
  )
  const kpiOutstanding = (
    <KpiCard
      label="Pembayaran tertunda"
      value={formatIDR(kpis.outstanding.amount)}
      accent={kpis.outstanding.overdue > 0 ? "danger" : undefined}
      badge={
        <span className="inline-flex h-5 items-center rounded-full bg-muted px-2 text-[0.6875rem] font-medium whitespace-nowrap text-text-muted">
          Semua periode
        </span>
      }
      hint={
        <>
          Semua periode · {kpis.outstanding.bookings} booking belum lunas.{" "}
          {kpis.outstanding.overdue > 0 ? (
            <strong className="inline-flex items-center gap-1 text-tone-danger">
              <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
              Lewat jatuh tempo {formatIDR(kpis.outstanding.overdue)}
            </strong>
          ) : (
            "Tidak ada yang lewat jatuh tempo."
          )}
        </>
      }
      href="/dashboard/payments"
    />
  )
  const kpiProfitability = (
    <KpiCard
      label="Estimasi profitabilitas"
      value={formatIDR(kpis.profitability.profit)}
      badge={
        <span title="Estimasi = Pendapatan − HPP">
          <StatusBadge tone="info" dot={false} className="h-5 px-2 text-[0.6875rem] font-semibold">
            Estimasi
          </StatusBadge>
        </span>
      }
      hint={
        kpis.profitability.margin === null
          ? `Belum ada peserta terkonfirmasi untuk ${PROFIT_WINDOW_DAYS} hari ke depan.`
          : `Laba kotor ${kpis.profitability.departures} keberangkatan (${PROFIT_WINDOW_DAYS} hari ke depan) · margin ${formatPercent(kpis.profitability.margin)}`
      }
      href="/dashboard/costing"
    />
  )

  const trendCard = (spanClass: string) => (
    <SectionCard
      className={spanClass}
      title="Tren booking"
      description="Jumlah booking per minggu, 12 minggu terakhir. Booking yang dibatalkan tidak dihitung."
      action={
        can("reports.view") ? (
          <Link href="/dashboard/reports" className="text-xs font-semibold text-lagoon-700 hover:underline">
            Laporan lengkap
          </Link>
        ) : undefined
      }
    >
      <div aria-hidden="true">
        <TrendChart points={data.trend} />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        {trendTotal} booking dalam 12 minggu, nilai terkonfirmasi {formatIDR(trendValue)}. Minggu ini {data.trend.at(-1)?.bookings ?? 0} booking.
      </p>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-xs font-semibold text-lagoon-700">Lihat data dalam tabel</summary>
        <table className="mt-2 w-full text-xs">
          <thead>
            <tr className="border-b border-line text-left text-text-muted">
              <th className="py-1.5 font-medium">Minggu mulai</th>
              <th className="py-1.5 text-right font-medium">Booking</th>
              <th className="py-1.5 text-right font-medium">Nilai terkonfirmasi</th>
            </tr>
          </thead>
          <tbody>
            {data.trend.map((point) => (
              <tr key={point.weekStart} className="border-b border-line last:border-0">
                <td className="py-1.5">{formatDate(point.weekStart)}</td>
                <td className="py-1.5 text-right tabular-nums">{point.bookings}</td>
                <td className="py-1.5 text-right tabular-nums">{formatIDR(point.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </SectionCard>
  )

  const popularCard = (spanClass: string) => (
    <SectionCard className={spanClass} title="Paket terpopuler" description="Berdasarkan jumlah peserta, 90 hari terakhir.">
      <WidgetList empty="Belum ada booking dalam 90 hari terakhir.">
        {data.popular.map((row, index) => (
          <li key={row.pkg.id} className="py-2.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <Link href={`/dashboard/packages/${row.pkg.id}`} className="min-w-0 truncate font-medium text-text-strong hover:underline">
                <span className="mr-2 text-text-subtle tabular-nums">{index + 1}.</span>
                {row.pkg.title}
              </Link>
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{row.pax} pax</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-ocean-700" style={{ width: `${(row.pax / maxPax) * 100}%` }} />
            </div>
            <p className="mt-1 text-xs text-text-subtle">
              {row.bookings} booking · {formatIDRCompact(row.revenue)} terkonfirmasi
            </p>
          </li>
        ))}
      </WidgetList>
    </SectionCard>
  )

  const followUpsCard = (spanClass: string) => (
    <SectionCard className={spanClass} title="Inquiry perlu follow-up" action={<SeeAll href="/dashboard/inquiries" />}>
      <WidgetList empty="Tidak ada follow-up yang tertunda.">
        {data.followUps.map(({ inquiry, overdueDays }) => (
          <li key={inquiry.id} className="flex items-center justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <Link href={`/dashboard/inquiries/${inquiry.id}`} className="block truncate text-sm font-medium text-text-strong hover:underline">
                {inquiry.contactSnapshot.fullName}
              </Link>
              <p className="truncate text-xs text-text-subtle">
                {inquiry.code} · {INQUIRY_TYPE_LABEL[inquiry.type]} · {inquiry.groupSize} orang
                {inquiry.assigneeId && ` · ${db.users[inquiry.assigneeId]?.name.split(" ")[0]}`}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <StatusBadge tone={STAGE_TONE[inquiry.stage]}>{PIPELINE_STAGE_LABEL[inquiry.stage]}</StatusBadge>
              <span className={cn("text-xs", overdueDays && overdueDays > 0 ? "font-semibold text-tone-danger" : "text-text-subtle")}>
                {overdueDays === null ? "Belum dihubungi" : overdueDays === 0 ? "Jadwal hari ini" : `Terlambat ${overdueDays} hari`}
              </span>
            </div>
          </li>
        ))}
      </WidgetList>
    </SectionCard>
  )

  const paymentsDueCard = (spanClass: string, action?: ReactNode) => (
    <SectionCard className={spanClass} title="Pembayaran jatuh tempo" description="Termin yang jatuh tempo dalam 7 hari atau sudah lewat." action={action}>
      <WidgetList empty="Tidak ada termin yang jatuh tempo dalam 7 hari.">
        {data.payments.map(({ booking, installment, remaining, overdue }) => (
          <li key={booking.id} className="flex items-center justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <Link href={`/dashboard/bookings/${booking.id}`} className="block truncate text-sm font-medium text-text-strong hover:underline">
                {db.customers[booking.customerId]?.fullName}
              </Link>
              <p className="truncate text-xs text-text-subtle">
                {booking.code} · {installment.label}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold text-text-strong tabular-nums">{formatIDR(remaining)}</p>
              <p className={cn("text-xs", overdue ? "font-semibold text-tone-danger" : "text-text-subtle")}>
                {overdue ? `Lewat ${diffDays(today, installment.dueDate)} hari` : `Jatuh tempo ${formatRelativeDay(installment.dueDate, today).toLowerCase()}`}
              </p>
            </div>
          </li>
        ))}
      </WidgetList>
    </SectionCard>
  )

  const departuresCard = (spanClass: string, actionHref = "/dashboard/departures", actionLabel = "Lihat semua") => (
    <SectionCard className={spanClass} title="Keberangkatan mendatang" description={`${UPCOMING_WINDOW_DAYS} hari ke depan, termasuk yang sedang berjalan.`} action={<SeeAll href={actionHref} label={actionLabel} />}>
      <WidgetList empty="Tidak ada keberangkatan dalam 30 hari ke depan.">
        {data.departures.map(({ departure, pkg, seats, readiness }) => (
          <li key={departure.id} className="grid gap-x-5 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_150px_232px] sm:items-center">
            <div className="min-w-0">
              <Link href={`/dashboard/departures/${departure.id}`} className="block truncate text-sm font-medium text-text-strong hover:underline">
                {pkg?.title}
              </Link>
              <p className="truncate text-xs text-text-subtle">
                {formatDateRange(departure.startDate, departure.endDate)} · {departure.code}
                {departure.kind === "private" && " · privat"}
              </p>
            </div>
            <div>
              <SeatMeter seats={seats} showLegend={false} />
              <p className="mt-1 text-xs text-text-subtle tabular-nums">
                {seats.allocated}/{seats.capacity} terisi{seats.held > 0 && ` · ${seats.held} ditahan`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
              <StatusBadge tone={READINESS_TONE[readiness.status]}>
                {READINESS_LABEL[readiness.status]}
                {readiness.status === "preparing" && ` ${Math.round(readiness.progress * 100)}%`}
              </StatusBadge>
              {readiness.atRisk && <StatusBadge tone="danger">Perlu perhatian</StatusBadge>}
            </div>
          </li>
        ))}
      </WidgetList>
    </SectionCard>
  )

  const incompleteCard = (spanClass: string) => (
    <SectionCard className={spanClass} title="Data peserta belum lengkap" description="Keberangkatan dalam 30 hari.">
      <WidgetList empty="Data peserta untuk 30 hari ke depan sudah lengkap.">
        {data.incomplete.map(({ booking, departure, missing, pax }) => (
          <li key={booking.id} className="flex items-center justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <Link href={`/dashboard/bookings/${booking.id}#peserta`} className="block truncate text-sm font-medium text-text-strong hover:underline">
                {db.customers[booking.customerId]?.fullName}
              </Link>
              <p className="truncate text-xs text-text-subtle">
                {booking.code} · berangkat {formatDate(departure.startDate, "day-month")}
              </p>
            </div>
            <span className="shrink-0 text-xs font-semibold text-tone-warning tabular-nums">
              {missing}/{pax} belum lengkap
            </span>
          </li>
        ))}
      </WidgetList>
    </SectionCard>
  )

  const salesActivityCard = (
    <SectionCard className="xl:col-span-12" title="Aktivitas booking & inquiry terbaru">
      <ActivityTimeline events={data.salesActivity} users={db.users} />
      <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4 text-xs text-muted-foreground">
        Status booking saat ini:
        {(Object.keys(BOOKING_STATUS_LABEL) as (keyof typeof BOOKING_STATUS_LABEL)[]).map((status) => {
          const count = Object.values(db.bookings).filter((b) => b.status === status).length
          return (
            <Link key={status} href={`/dashboard/bookings?status=${status}`}>
              <StatusBadge tone={BOOKING_STATUS_TONE[status]}>
                {BOOKING_STATUS_LABEL[status]} · {count}
              </StatusBadge>
            </Link>
          )
        })}
      </div>
    </SectionCard>
  )

  return (
    <div>
      <PageHeader
        title="Dashboard"
        meta={
          role ? (
            <StatusBadge tone="neutral" dot={false} className="bg-ocean-900/8 text-ocean-900">
              {role.name}
            </StatusBadge>
          ) : undefined
        }
        description={roleDescriptions[roleKey]}
        actions={
          showPeriodFilter || can("bookings.manage") ? (
            <div className="flex flex-wrap items-center gap-2">
              {showPeriodFilter && (
                <div role="radiogroup" aria-label="Periode KPI" className="inline-flex rounded-md border border-line bg-card p-0.5">
                  {PERIODS.map((period) => (
                    <button
                      key={period.value}
                      type="button"
                      role="radio"
                      aria-checked={days === Number(period.value)}
                      onClick={() => setQuery({ periode: period.value === "30" ? null : period.value })}
                      className={cn(
                        "h-8 rounded-[5px] px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        days === Number(period.value) ? "bg-ocean-800 text-white" : "text-text-muted hover:text-text-strong",
                      )}
                    >
                      {period.label}
                    </button>
                  ))}
                </div>
              )}
              {can("bookings.manage") && (
                <Button asChild size="sm" className="h-9">
                  <Link href="/dashboard/bookings/new">
                    <Plus aria-hidden="true" /> Catat Booking
                  </Link>
                </Button>
              )}
            </div>
          ) : undefined
        }
      />

      {roleKey === "sales" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {kpiInquiries}
            {kpiBookingCount}
            {kpiBookingValue}
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-12">
            {followUpsCard("xl:col-span-6")}
            {incompleteCard("xl:col-span-6")}
            {trendCard("xl:col-span-8")}
            {popularCard("xl:col-span-4")}
            {salesActivityCard}
          </div>
        </>
      )}

      {roleKey === "operations" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {kpiUpcoming}
            <KpiCard
              label="Perlu perhatian"
              value={formatNumber(atRiskDepartures)}
              hint={`Dari ${data.departures.length} keberangkatan dalam ${UPCOMING_WINDOW_DAYS} hari ke depan.`}
              href="/dashboard/operations"
            />
            {kpiProfitability}
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-12">
            {departuresCard("xl:col-span-8", "/dashboard/operations", "Operasional trip")}
            {incompleteCard("xl:col-span-4")}
            {popularCard("xl:col-span-6")}
            <SectionCard className="xl:col-span-6" title="Aktivitas operasional & paket" action={<SeeAll href="/dashboard/departures" label="Keberangkatan" />}>
              <ActivityTimeline events={data.opsActivity} users={db.users} />
            </SectionCard>
          </div>
        </>
      )}

      {roleKey === "finance" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <KpiCard
              label="Menunggu verifikasi"
              value={formatNumber(data.pendingPayments.length)}
              hint={
                data.pendingPayments.length > 0
                  ? `Total ${formatIDR(data.pendingPaymentAmount)} menunggu pemeriksaan finance.`
                  : "Semua konfirmasi pembayaran sudah diperiksa."
              }
              href="/dashboard/payments"
            />
            {kpiOutstanding}
            {kpiProfitability}
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-12">
            <SectionCard className="xl:col-span-6" title="Antrean verifikasi pembayaran" action={<SeeAll href="/dashboard/payments" label="Buka pembayaran" />}>
              <WidgetList empty="Tidak ada pembayaran yang menunggu verifikasi.">
                {data.pendingPayments.slice(0, 6).map((payment) => {
                  const booking = db.bookings[payment.bookingId]
                  const customer = booking ? db.customers[booking.customerId] : undefined
                  return (
                    <li key={payment.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <Link href="/dashboard/payments" className="block truncate text-sm font-medium text-text-strong hover:underline">
                          {customer?.fullName ?? booking?.code ?? payment.code}
                        </Link>
                        <p className="truncate text-xs text-text-subtle">
                          {payment.code} · {PAYMENT_METHOD_LABEL[payment.method]} · {booking?.code}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-text-strong tabular-nums">
                        {formatIDR(payment.amount)}
                      </span>
                    </li>
                  )
                })}
              </WidgetList>
            </SectionCard>
            {paymentsDueCard("xl:col-span-6", <SeeAll href="/dashboard/invoices" label="Lihat invoice" />)}
            {trendCard("xl:col-span-12")}
          </div>
        </>
      )}

      {roleKey === "content" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <KpiCard
              label="Paket wisata terbit"
              value={formatNumber(data.catalogPackages.filter((p) => p.status === "published").length)}
              hint={`Dari ${data.catalogPackages.length} paket katalog (${data.catalogPackages.filter((p) => p.status === "draft").length} draf).`}
              href="/dashboard/packages"
            />
            <KpiCard
              label="Artikel jurnal"
              value={formatNumber(data.articles.filter((a) => a.status === "published").length)}
              hint={`${data.articles.filter((a) => a.status === "draft").length} draf siap dilanjutkan.`}
              href="/dashboard/articles"
            />
            <KpiCard
              label="Testimoni tampil"
              value={formatNumber(data.testimonials.filter((t) => t.status === "published").length)}
              hint={`Dari ${data.testimonials.length} testimoni ilustrasi di halaman Tentang.`}
              href="/dashboard/testimonials"
            />
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-12">
            <SectionCard className="xl:col-span-6" title="Paket wisata & publikasi" action={<SeeAll href="/dashboard/packages" />}>
              <WidgetList empty="Belum ada paket wisata.">
                {data.catalogPackages
                  .slice()
                  .sort((a, b) => (a.status === "draft" ? -1 : 1) - (b.status === "draft" ? -1 : 1) || b.updatedAt.localeCompare(a.updatedAt))
                  .slice(0, 6)
                  .map((pkg) => (
                    <li key={pkg.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <Link href={`/dashboard/packages/${pkg.id}`} className="block truncate text-sm font-medium text-text-strong hover:underline">
                          {pkg.title}
                        </Link>
                        <p className="truncate text-xs text-text-subtle">
                          {db.destinations[pkg.destinationId]?.name ?? "—"} · {pkg.durationDays}H{pkg.durationNights}M
                        </p>
                      </div>
                      <StatusBadge tone={PACKAGE_STATUS_TONE[pkg.status]}>{PACKAGE_STATUS_LABEL[pkg.status]}</StatusBadge>
                    </li>
                  ))}
              </WidgetList>
            </SectionCard>
            <SectionCard className="xl:col-span-6" title="Artikel jurnal terbaru" action={<SeeAll href="/dashboard/articles" />}>
              <WidgetList empty="Belum ada artikel.">
                {data.articles.slice(0, 6).map((article) => (
                  <li key={article.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <Link href={`/dashboard/articles/${article.id}`} className="block truncate text-sm font-medium text-text-strong hover:underline">
                        {article.title}
                      </Link>
                      <p className="truncate text-xs text-text-subtle">/jurnal/{article.slug}</p>
                    </div>
                    <StatusBadge tone={article.status === "published" ? "success" : "neutral"}>
                      {article.status === "published" ? "Terbit" : "Draf"}
                    </StatusBadge>
                  </li>
                ))}
              </WidgetList>
            </SectionCard>
            <SectionCard
              className="xl:col-span-12"
              title="Aktivitas konten & katalog"
              action={<SeeAll href="/dashboard/content" label="Konten Website" />}
            >
              <ActivityTimeline events={data.contentActivity} users={db.users} />
              <div className="mt-4 flex flex-wrap gap-3 border-t border-line pt-4 text-xs">
                <Link href="/dashboard/content" className="font-semibold text-lagoon-700 hover:underline">
                  Edit Konten Website
                </Link>
                <Link href="/dashboard/destinations" className="font-semibold text-lagoon-700 hover:underline">
                  Kelola Destinasi
                </Link>
                <Link href="/dashboard/testimonials" className="font-semibold text-lagoon-700 hover:underline">
                  Kelola Testimoni
                </Link>
              </div>
            </SectionCard>
          </div>
        </>
      )}

      {roleKey === "owner" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {kpiBookingCount}
            {kpiBookingValue}
            {kpiInquiries}
            {kpiUpcoming}
            {kpiOutstanding}
            {kpiProfitability}
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-12">
            {trendCard("xl:col-span-8")}
            {popularCard("xl:col-span-4")}
            {followUpsCard("xl:col-span-6")}
            {paymentsDueCard("xl:col-span-6")}
            {departuresCard("xl:col-span-8")}
            {incompleteCard("xl:col-span-4")}
            {salesActivityCard}
          </div>
        </>
      )}
    </div>
  )
}
