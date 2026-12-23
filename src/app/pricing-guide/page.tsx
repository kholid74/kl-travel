import type { Metadata } from "next"
import Image from "next/image"
import {
  ADDON_SERVICES,
  buildKalsaraWhatsAppHref,
  COMPARISON_ROWS,
  type ComparisonCell,
  KALSARA_EMAIL,
  KALSARA_LOGO_HEIGHT,
  KALSARA_LOGO_SRC,
  KALSARA_LOGO_WIDTH,
  KALSARA_WEBSITE_URL,
  PRICING_FAQS,
  PRICING_TIERS,
  PROCESS_STEPS,
  RECURRING_COSTS,
  WHATSAPP_MESSAGES,
} from "@/features/pricing-guide/pricing-guide-data"
import "./pricing-guide.css"

export const metadata: Metadata = {
  title: {
    absolute: "Panduan Harga Travel — Kalsara Studio",
  },
  description:
    "Panduan estimasi pengembangan website, booking, dan sistem operasional untuk bisnis tour & travel oleh Kalsara Studio.",
  applicationName: null,
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    googleBot: {
      index: false,
      follow: false,
      noarchive: true,
    },
  },
}

function renderComparisonCell(cell: ComparisonCell) {
  if (cell.type === "yes") {
    return (
      <td className="pg-yes" aria-label="Termasuk">
        ✓
      </td>
    )
  }
  if (cell.type === "no") {
    return (
      <td className="pg-no" aria-label="Tidak termasuk">
        —
      </td>
    )
  }
  return (
    <td>
      <span className={cell.tone === "advanced" ? "pg-scope pg-scope-advanced" : "pg-scope"}>{cell.label}</span>
    </td>
  )
}

export default function PricingGuidePage() {
  return (
    <div className="pg-page">
      <header className="pg-header">
        <div className="pg-wrap pg-nav">
          <a className="pg-brand" href={KALSARA_WEBSITE_URL} aria-label="Kalsara Studio">
            <Image
              className="pg-logo"
              src={KALSARA_LOGO_SRC}
              alt="Kalsara Studio"
              width={KALSARA_LOGO_WIDTH}
              height={KALSARA_LOGO_HEIGHT}
              sizes="(max-width: 760px) 114px, 139px"
              preload
            />
            <span className="pg-brand-divider" />
            <span className="pg-brand-label">
              <strong>Tour &amp; Travel</strong>Panduan Harga
            </span>
          </a>

          <nav className="pg-nav-actions" aria-label="Navigasi halaman">
            <a href="#perbandingan">Bandingkan paket</a>
            <a
              className="pg-btn pg-btn-dark"
              href={buildKalsaraWhatsAppHref(WHATSAPP_MESSAGES.header)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Konsultasi{" "}
              <span className="pg-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </nav>
        </div>
      </header>

      <main id="konten">
        <section className="pg-hero">
          <div className="pg-wrap pg-hero-grid">
            <div>
              <p className="pg-eyebrow">Solusi digital untuk bisnis travel</p>
              <h1>
                Website yang membantu bisnis travel <em>melangkah lebih jauh.</em>
              </h1>
              <p className="pg-hero-desc">
                Dari katalog perjalanan hingga pengelolaan booking dan operasional. Pilih solusi yang sesuai dengan kebutuhan serta
                tahap perkembangan bisnis Anda.
              </p>
              <p className="pg-hero-bridge">
                Setiap paket dirancang agar dapat berkembang bertahap sesuai alur bisnis travel Anda—mulai dari katalog digital,
                pengelolaan booking, hingga modul operasional lanjutan.
              </p>
            </div>
            <div className="pg-hero-note">
              <strong>Dirancang untuk alur kerja Anda.</strong>
              <p>Estimasi pengembangan satu kali, dengan lingkup kerja yang disepakati sebelum proyek dimulai.</p>
            </div>
          </div>
        </section>

        <section className="pg-pricing" id="paket" aria-label="Paket pengembangan">
          <div className="pg-wrap">
            <div className="pg-cards">
              {PRICING_TIERS.map((tier) => (
                <article key={tier.id} className={tier.featured ? "pg-plan pg-pro" : "pg-plan"}>
                  <div className="pg-plan-head">
                    <p className="pg-plan-name">{tier.name}</p>
                    {tier.badge ? <span className="pg-pill">{tier.badge}</span> : null}
                  </div>
                  <h2>
                    {tier.titleLines[0]}
                    <br />
                    {tier.titleLines[1]}
                  </h2>
                  <div className="pg-amount-block">
                    <div className="pg-amount">
                      {tier.amountPrefix ? <span className="pg-prefix">{tier.amountPrefix}</span> : null}
                      {tier.amount}
                    </div>
                  </div>
                  <span className="pg-payment-type">{tier.paymentType}</span>
                  <p className="pg-plan-desc">{tier.description}</p>
                  <div className="pg-plan-rule" />
                  {tier.listLabel ? <p className="pg-plan-list-label">{tier.listLabel}</p> : null}
                  <ul className="pg-plan-list">
                    {tier.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                  <div className="pg-plan-spacer" />
                  <a
                    className={`pg-btn ${tier.variant === "dark" ? "pg-btn-dark" : "pg-btn-outline"}`}
                    href={buildKalsaraWhatsAppHref(tier.ctaMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {tier.ctaLabel}{" "}
                    <span className="pg-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                </article>
              ))}
            </div>
            <p className="pg-footnote">
              Harga merupakan estimasi awal pengembangan satu kali dan akan disesuaikan berdasarkan ruang lingkup proyek. Fitur
              lanjutan serta integrasi eksternal tersedia sebagai add-on terpisah.
            </p>
          </div>
        </section>

        <section className="pg-std" id="perbandingan">
          <div className="pg-wrap">
            <div className="pg-heading">
              <div>
                <div className="pg-small-label">Perbandingan</div>
                <h2>Pilih solusi yang tepat.</h2>
              </div>
              <p>Lihat perbedaan kapabilitas antar-paket dan tentukan kebutuhan yang menjadi prioritas bisnis Anda.</p>
            </div>
            <p className="pg-scroll-hint">Geser tabel ke samping untuk melihat seluruh paket →</p>
            <div className="pg-table-shell" role="region" aria-label="Tabel perbandingan paket" tabIndex={0}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">Kapabilitas</th>
                    <th scope="col">Essential</th>
                    <th scope="col">Professional</th>
                    <th scope="col">Advanced</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.capability}>
                      <th scope="row">{row.capability}</th>
                      {renderComparisonCell(row.essential)}
                      {renderComparisonCell(row.professional)}
                      {renderComparisonCell(row.advanced)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="pg-table-note">
              Essential menampilkan informasi jadwal keberangkatan. Professional mencakup pencatatan booking oleh admin,
              pengelolaan jadwal, dan cek status booking pelanggan dalam lingkup dasar. Booking checkout online, ketersediaan kursi
              real-time, otomatisasi pembayaran, serta modul operasional lanjutan termasuk dalam paket Advanced atau add-on terpisah.
            </p>
          </div>
        </section>

        <section className="pg-std" id="biaya">
          <div className="pg-wrap">
            <div className="pg-heading">
              <div>
                <div className="pg-small-label">Biaya &amp; pengembangan tambahan</div>
                <h2>Transparan sejak awal.</h2>
              </div>
              <p>Biaya layanan pihak ketiga dan operasional dipisahkan dari biaya pengembangan proyek.</p>
            </div>
            <div className="pg-cost-grid">
              <article className="pg-cost">
                <h3>Biaya rutin</h3>
                <p>Disesuaikan dengan infrastruktur dan penggunaan</p>
                <dl>
                  {RECURRING_COSTS.map((item) => (
                    <div key={item.label}>
                      <dt>{item.label}</dt>
                      <dd>{item.detail}</dd>
                    </div>
                  ))}
                </dl>
                <p className="pg-cost-note">
                  Domain dan server didaftarkan langsung atas nama Anda agar aset bisnis sepenuhnya milik Anda; kami membantu setup
                  awal hingga siap tayang.
                </p>
              </article>
              <article className="pg-cost">
                <h3>Add-ons &amp; layanan</h3>
                <p>Ditawarkan secara terpisah sesuai lingkup</p>
                <dl>
                  {ADDON_SERVICES.map((item) => (
                    <div key={item.label}>
                      <dt>{item.label}</dt>
                      <dd>{item.detail}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            </div>
            <p className="pg-table-note">
              Maintenance mencakup pemantauan dasar, backup berkala, dan perbaikan kendala teknis dalam lingkup sistem—tidak
              termasuk update konten rutin maupun pengembangan fitur baru. Estimasi biaya rutin dan layanan tambahan dicantumkan
              secara terpisah pada penawaran proyek.
            </p>
          </div>
        </section>

        <section className="pg-std">
          <div className="pg-wrap">
            <div className="pg-heading">
              <div>
                <div className="pg-small-label">Proses pengembangan</div>
                <h2>Dari kebutuhan hingga implementasi.</h2>
              </div>
            </div>
            <div className="pg-process-grid">
              {PROCESS_STEPS.map((step) => (
                <article key={step.title} className="pg-step">
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="pg-std">
          <div className="pg-wrap pg-faq-grid">
            <div className="pg-heading">
              <div className="pg-small-label">FAQ</div>
              <h2>Pertanyaan yang sering diajukan.</h2>
              <p>Hal yang perlu dipahami sebelum memulai pengembangan.</p>
            </div>
            <div className="pg-faq-list">
              {PRICING_FAQS.map((faq) => (
                <details key={faq.question}>
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="pg-final">
          <div className="pg-wrap pg-final-grid">
            <div>
              <h2>Mulai dari kebutuhan bisnis Anda.</h2>
              <p>
                Ceritakan bagaimana bisnis travel Anda berjalan saat ini. Kami akan membantu menentukan lingkup pengembangan
                yang sesuai.
              </p>
            </div>
            <a
              className="pg-btn pg-btn-light"
              href={buildKalsaraWhatsAppHref(WHATSAPP_MESSAGES.final)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Konsultasi via WhatsApp{" "}
              <span className="pg-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </div>
        </section>
      </main>

      <footer className="pg-footer">
        <div className="pg-wrap pg-footer-inner">
          <a href={KALSARA_WEBSITE_URL}>
            <Image
              className="pg-footer-logo"
              src={KALSARA_LOGO_SRC}
              alt="Kalsara Studio"
              width={KALSARA_LOGO_WIDTH}
              height={KALSARA_LOGO_HEIGHT}
              sizes="110px"
              loading="eager"
            />
          </a>
          <span>Your business. Your workflow. Your system.</span>
          <div className="pg-footer-links">
            <a href={`mailto:${KALSARA_EMAIL}`}>{KALSARA_EMAIL}</a>
            <a href={KALSARA_WEBSITE_URL}>kalsara.id</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
