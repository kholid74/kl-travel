export const KALSARA_WHATSAPP_NUMBER = "6285156589720"
export const KALSARA_WEBSITE_URL = "https://kalsara.id/"
export const KALSARA_EMAIL = "hello@kalsara.id"
export const KALSARA_LOGO_SRC = "/images/kalsara-studio-logo.webp"
export const KALSARA_LOGO_WIDTH = 2048
export const KALSARA_LOGO_HEIGHT = 663

export function buildKalsaraWhatsAppHref(message: string): string {
  return `https://wa.me/${KALSARA_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export const WHATSAPP_MESSAGES = {
  header: "Halo Kalsara, saya ingin berkonsultasi tentang sistem travel.",
  essential: "Halo Kalsara, saya tertarik dengan paket Essential Travel Website.",
  professional: "Halo Kalsara, saya tertarik dengan paket Professional Travel Website dan Booking.",
  advanced: "Halo Kalsara, saya ingin mendiskusikan kebutuhan Integrated Travel Management.",
  final: "Halo Kalsara, saya ingin berkonsultasi tentang kebutuhan website dan sistem operasional travel.",
} as const

export interface PricingTier {
  id: "essential" | "professional" | "advanced"
  name: string
  badge?: string
  titleLines: [string, string]
  amountPrefix?: string
  amount: string
  paymentType: string
  description: string
  listLabel?: string
  features: string[]
  ctaLabel: string
  ctaMessage: string
  variant: "outline" | "dark"
  featured?: boolean
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "essential",
    name: "Essential",
    titleLines: ["Travel", "Website"],
    amount: "Rp3,5–5 juta",
    paymentType: "Pengembangan satu kali",
    description: "Untuk bisnis travel yang ingin tampil profesional dan mengelola katalog perjalanan secara mandiri.",
    features: [
      "Website responsif sesuai identitas brand",
      "Katalog paket wisata, destinasi & tampilan jadwal keberangkatan",
      "Rincian itinerary & informasi paket",
      "CMS konten, banner & FAQ",
      "Tombol konsultasi WhatsApp & form inquiry dasar",
      "SEO dasar, Google Analytics 4 & Search Console",
    ],
    ctaLabel: "Diskusikan Essential",
    ctaMessage: WHATSAPP_MESSAGES.essential,
    variant: "outline",
  },
  {
    id: "professional",
    name: "Professional",
    badge: "Rekomendasi utama",
    titleLines: ["Travel Website", "& Booking"],
    amount: "Rp6–10 juta",
    paymentType: "Pengembangan satu kali",
    description:
      "Untuk bisnis travel yang ingin merapikan itinerary, pencatatan booking, dan pemantauan reservasi dalam satu dashboard.",
    listLabel: "Seluruh fitur Essential, ditambah:",
    features: [
      "Penyusunan itinerary & PDF otomatis",
      "Dashboard pengelolaan booking & database pelanggan",
      "Cek status booking online tanpa login pelanggan",
      "Pengelolaan multi-jadwal keberangkatan",
      "Pencatatan status booking & pembayaran manual",
      "Akses tim internal & ringkasan laporan dasar",
    ],
    ctaLabel: "Diskusikan Professional",
    ctaMessage: WHATSAPP_MESSAGES.professional,
    variant: "dark",
    featured: true,
  },
  {
    id: "advanced",
    name: "Advanced",
    titleLines: ["Integrated Travel", "Management"],
    amountPrefix: "Mulai",
    amount: "Rp15 juta",
    paymentType: "Penawaran sesuai lingkup proyek",
    description: "Untuk bisnis travel dengan alur operasional lintas tim dan kebutuhan pengelolaan yang lebih menyeluruh.",
    listLabel: "Mencakup fondasi Professional, ditambah pilihan modul sesuai kebutuhan:",
    features: [
      "Manajemen operasional trip",
      "Kuota keberangkatan & manifest peserta",
      "Invoice bertahap & pelacakan pembayaran",
      "HPP, costing & estimasi profitabilitas",
      "Hak akses lanjutan & pengelolaan multi-cabang",
      "Laporan operasional lanjutan & integrasi pihak ketiga",
    ],
    ctaLabel: "Diskusikan Kebutuhan",
    ctaMessage: WHATSAPP_MESSAGES.advanced,
    variant: "outline",
  },
]

export type ComparisonCell =
  | { type: "yes" }
  | { type: "no" }
  | { type: "scope"; label: string; tone?: "default" | "advanced" }

export interface ComparisonRow {
  capability: string
  essential: ComparisonCell
  professional: ComparisonCell
  advanced: ComparisonCell
}

const YES: ComparisonCell = { type: "yes" }
const NO: ComparisonCell = { type: "no" }
const scope = (label: string, tone: "default" | "advanced" = "default"): ComparisonCell => ({
  type: "scope",
  label,
  tone,
})

export const COMPARISON_ROWS: ComparisonRow[] = [
  { capability: "Website & katalog paket wisata", essential: YES, professional: YES, advanced: YES },
  { capability: "CMS konten, destinasi & FAQ", essential: YES, professional: YES, advanced: YES },
  { capability: "WhatsApp & form inquiry dasar", essential: YES, professional: YES, advanced: YES },
  { capability: "SEO dasar, GA4 & Search Console", essential: YES, professional: YES, advanced: YES },
  {
    capability: "Jadwal keberangkatan",
    essential: scope("Tampilan jadwal"),
    professional: scope("Kelola jadwal"),
    advanced: scope("+ Kuota peserta", "advanced"),
  },
  { capability: "Itinerary & PDF otomatis", essential: NO, professional: YES, advanced: YES },
  { capability: "Cek status booking tanpa login", essential: NO, professional: YES, advanced: YES },
  {
    capability: "Dashboard booking & pelanggan",
    essential: NO,
    professional: scope("Manual"),
    advanced: scope("Sesuai kebutuhan", "advanced"),
  },
  {
    capability: "Status pembayaran & ringkasan",
    essential: NO,
    professional: scope("Dasar"),
    advanced: scope("Bertahap / Lanjutan", "advanced"),
  },
  { capability: "Operasional trip & manifest", essential: NO, professional: NO, advanced: YES },
  {
    capability: "HPP, costing & profitabilitas",
    essential: NO,
    professional: NO,
    advanced: scope("Sesuai lingkup", "advanced"),
  },
  {
    capability: "Hak akses tim & cabang",
    essential: scope("Dasar"),
    professional: scope("Terbatas"),
    advanced: scope("Lanjutan / Multi-cabang", "advanced"),
  },
  {
    capability: "Laporan & analitik",
    essential: scope("Dasar"),
    professional: scope("Ringkas"),
    advanced: scope("Lanjutan", "advanced"),
  },
  {
    capability: "Integrasi & modul tambahan",
    essential: NO,
    professional: scope("Add-on"),
    advanced: scope("Add-on / Custom", "advanced"),
  },
]

export interface CostItem {
  label: string
  detail: string
}

export const RECURRING_COSTS: CostItem[] = [
  { label: "Domain", detail: "Dibayar langsung ke penyedia (atas nama Anda), tahunan" },
  { label: "Hosting / VPS", detail: "Dibayar langsung ke penyedia (atas nama Anda), gratis setup awal" },
  { label: "Maintenance lanjutan", detail: "Opsional, mulai Rp250.000/bulan (setelah gratis 1 bulan)" },
  { label: "WhatsApp API & Payment Gateway", detail: "Biaya pemakaian sesuai tarif penyedia" },
]

export const ADDON_SERVICES: CostItem[] = [
  { label: "Modul keagenan & komisi", detail: "Sesuai kompleksitas" },
  { label: "Booking form online & payment gateway", detail: "Setup & pengembangan" },
  { label: "Integrasi WhatsApp API & reminder", detail: "Setup & pengembangan" },
  { label: "Migrasi data historis", detail: "Sesuai volume" },
  { label: "SEO lanjutan & Google Ads", detail: "Layanan terpisah" },
  { label: "AI & workflow automation", detail: "Custom quotation" },
]

export interface ProcessStep {
  title: string
  description: string
}

export const PROCESS_STEPS: ProcessStep[] = [
  { title: "Konsultasi", description: "Memahami bisnis, kendala operasional, dan prioritas pengembangan." },
  { title: "Perencanaan", description: "Menyepakati lingkup fitur, desain, jadwal, dan biaya proyek." },
  { title: "Pengembangan", description: "Membangun dan menguji solusi sesuai lingkup yang disepakati." },
  { title: "Implementasi", description: "Peluncuran, serah terima, dan pendampingan sesuai kesepakatan." },
]

export interface FaqItem {
  question: string
  answer: string
}

export const PRICING_FAQS: FaqItem[] = [
  {
    question: "Apakah ini biaya langganan bulanan?",
    answer:
      "Tidak. Harga paket merupakan estimasi biaya pengembangan satu kali. Domain, server, layanan pihak ketiga, dan maintenance lanjutan (opsional, mulai Rp250.000/bulan setelah gratis 1 bulan pertama di seluruh paket) terpisah dari biaya pengembangan.",
  },
  {
    question: "Apakah seluruh fitur yang ditampilkan pada demo sudah termasuk dalam paket Advanced?",
    answer:
      "Tidak. Tampilan demo menggambarkan berbagai kemungkinan fitur yang dapat dikembangkan. Paket Advanced dimulai dari Rp15 juta dan penawaran akhirnya ditentukan berdasarkan modul serta lingkup yang disepakati.",
  },
  {
    question: "Apakah sistem dapat disesuaikan dengan proses bisnis kami?",
    answer:
      "Ya. Solusi dirancang berdasarkan kebutuhan bisnis Anda. Penyesuaian di luar lingkup paket akan dibahas dan disepakati sebelum pekerjaan dimulai.",
  },
  {
    question: "Bagaimana dengan kepemilikan sistem?",
    answer:
      "Data bisnis, domain, server, dan konten sepenuhnya menjadi milik Anda. Setelah pelunasan, dokumentasi dan kode sumber proyek diserahkan sesuai kesepakatan untuk kebutuhan internal bisnis Anda, sementara kerangka kerja umum milik Kalsara yang dapat dipakai ulang tetap menjadi hak Kalsara.",
  },
  {
    question: "Apakah ada dukungan setelah website atau sistem diluncurkan?",
    answer:
      "Ya. Seluruh paket mendapatkan gratis 1 bulan maintenance setelah go-live. Selanjutnya tersedia opsi maintenance lanjutan mulai Rp250.000/bulan yang mencakup pemantauan dasar, backup berkala, dan perbaikan kendala teknis dalam lingkup sistem (di luar update konten rutin dan fitur baru).",
  },
]
