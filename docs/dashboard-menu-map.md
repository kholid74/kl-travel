# Peta Menu Dashboard — NusaVista Journey

Dokumen ini memetakan seluruh menu dashboard operasional NusaVista Journey: tujuan tiap menu, journey pengguna langkah demi langkah, bentuk halaman (list/papan/detail), form dan dialog, aturan izin, serta gaya visual yang dipakai. Disusun dari kode aktual di `src/app/(dashboard)`, `src/features/*`, dan `src/components/dashboard` pada 10 November 2026.

Dokumen pendamping: [route-map.md](./route-map.md), [design-system.md](./design-system.md), [domain-model.md](./domain-model.md), [component-structure.md](./component-structure.md).

---

## 1. Ringkasan sistem

| Aspek | Kondisi di showcase |
|---|---|
| Framework | Next.js App Router, React Server Component untuk shell, halaman dashboard **client component** |
| Sumber data | Database demo di browser (`localStorage`), bukan server. Sinkron antar-tab, tidak antar-perangkat |
| Autentikasi | Tidak ada login. Persona dipilih lewat **“Lihat sebagai”** (pengganti login) |
| Otorisasi | Dicek per aksi dari role persona. Halaman tetap bisa dibuka semua persona; tombol aksi yang tidak berizin tampil **disabled + ikon gembok + tooltip alasan** (`PermissionButton`) |
| Mutasi | Semua perintah lewat service + `useCommand`: validasi domain, latency simulasi, toast sukses/gagal, audit activity |
| Reset | Data demo bisa di-reset ke kondisi awal (tanggal dihitung dari hari ini) dari panel Mode Demo atau Pengaturan → Data Demo |
| Tanggal acuan | **Seed Anchor**; seluruh tanggal demo relatif terhadap tanggal seed |
| Status pembayaran | Selalu dihitung ulang dari invoice, termin, dan payment terverifikasi — bukan diisi manual |

### 1.1 Shell dashboard

`src/components/dashboard/app-shell.tsx`, `nav-config.ts`, `sidebar-nav.tsx`

- Sidebar kiri gelap `ocean-950`, lebar **256 px**; bisa diciutkan menjadi **64 px** (ikon + tooltip).
- Logo di atas, grup menu berlabel kapital kecil, item aktif diberi latar terang dan garis aksen `lagoon-300` di kiri.
- Di layar < `lg`, sidebar berubah menjadi **Sheet** yang dibuka dari tombol menu.
- Topbar sticky 56 px: breadcrumb grup/menu, badge **Mode Demo** (popover berisi panduan demo + reset), tombol **Lihat website**, dan **PersonaSwitcher** (avatar, nama, role).
- Di bawah topbar: banner kesehatan data demo (jika data basi/versi lama/storage tidak tersedia) dan `JourneyTracker` yang mencatat kunjungan untuk panduan demo.
- Konten utama: maksimal **1440 px**, padding 16 px mobile / 24 px desktop.
- Toast global (`sonner`) di kanan bawah.

### 1.2 Lima pola halaman

1. **Halaman list/tabel** — `PageHeader` + filter bar + `DataTable` (tabel di ≥ `md`, kartu di mobile), pagination 20 baris (Costing 10).
2. **Halaman papan** — Kanban/board dengan kolom status atau kesiapan, drag-and-drop, plus menu alternatif yang ramah keyboard.
3. **Halaman detail** — `PageHeader` dengan back link, badge status, aksi; grid 2:1 antara konten utama dan sidebar; `SectionCard` dan `DescriptionList`.
4. **Halaman editor** — form besar dengan tab atau section card, tombol simpan di header, indikator “belum disimpan”, dan aturan publish.
5. **Halaman dashboard/analitik** — KPI card, chart, widget list, ringkasan teks, dan tabel alternatif agar tetap accessible.

### 1.3 State di URL

Filter, tab, dan view disimpan di query string lewat `useQueryParams` (replace, tanpa scroll). Pencarian di-debounce 250 ms (`useUrlSearchInput`). Tujuannya agar filter bisa dibagikan, di-refresh, dan di-back/forward.

---

## 2. Peta menu

| Grup | Menu | Route utama | Bentuk | Aksi kunci | Izin aksi |
|---|---|---|---|---|---|
| Ringkasan | Dashboard | `/dashboard` | KPI + widget + chart | Lihat periode 7/30/90, navigasi ke modul | — |
| Penjualan | Inquiry & Leads | `/dashboard/inquiries` | Papan Kanban / tabel | Inquiry manual, pindah tahap, penawaran, konversi | `inquiries.manage`, `bookings.manage` |
| Penjualan | Booking | `/dashboard/bookings` | Tabel + tab status | Booking manual, verifikasi, hold, selesai, batal | `bookings.manage`, `bookings.cancel`, `payments.record` |
| Penjualan | Pelanggan | `/dashboard/customers` | Tabel → profil | Edit kontak, catatan | `inquiries.manage` |
| Manajemen Trip | Paket Wisata | `/dashboard/packages` | Tabel → editor tab | Buat/edit paket, publikasi, arsip | `packages.manage`, `packages.publish` |
| Manajemen Trip | Destinasi | `/dashboard/destinations` | Tabel → editor | Buat/edit destinasi, publikasi | `packages.manage`, `packages.publish` |
| Manajemen Trip | Keberangkatan | `/dashboard/departures` | Tabel / kalender | Jadwalkan, atur kursi, guide, tutup penjualan, batal | `departures.manage` |
| Manajemen Trip | Operasional Trip | `/dashboard/operations` | Papan kesiapan 4 kolom → detail | Checklist, guide, vendor, manifest, cetak | `operations.manage`, `departures.manage` |
| Keuangan | Pembayaran | `/dashboard/payments` | KPI + tab + antrean | Catat, verifikasi, tolak, refund | `payments.record`, `payments.verify` |
| Keuangan | Invoice | `/dashboard/invoices` | Tabel → dokumen | Cetak/PDF, catat pembayaran | `payments.record` |
| Keuangan | HPP & Costing | `/dashboard/costing` | Pemilih sumber + simulator | Ubah komponen biaya, simpan estimasi, catat biaya aktual | `costing.manage` |
| Konten | Konten Website | `/dashboard/content` | Tab + section editor | Edit hero, promo, unggulan, FAQ, Tentang, Kontak | `content.manage` |
| Konten | Artikel | `/dashboard/articles` | Tabel → editor blok | Tulis, simpan draf, publikasi, hapus draf | `content.manage` |
| Konten | Testimoni | `/dashboard/testimonials` | Grid kartu | Tambah, edit, tampil/sembunyikan | `content.manage` |
| Analitik | Laporan | `/dashboard/reports` | KPI + 7 chart | Pilih periode 30/90/YTD/custom | `reports.view` (definisi peran) |
| Sistem | Tim & Peran | `/dashboard/team` | Daftar anggota + matriks | Undang, ubah peran, aktif/nonaktif, ubah izin | `team.manage` |
| Sistem | Pengaturan | `/dashboard/settings` | Tab form | Profil, aturan booking/pembayaran, invoice, data demo | `settings.manage` |

---

## 3. Bahasa visual bersama

### 3.1 Warna dan tipografi

Bersumber dari `docs/design-system.md` dan `src/app/globals.css`.

- Dashboard memakai latar **`canvas` `#F6F7F9`**, kartu putih, garis `border-subtle` `#E4E7EC`, teks utama `#101828`, teks sekunder `#475467`, teks samar `#667085`.
- Primer aksi: **`ocean-800` `#12355A`**; focus ring dan aksen: **`lagoon-600` `#2F7F7A`**.
- Nada status: `neutral`, `info`, `warning`, `success`, `danger`, `accent` — selalu teks gelap di latar lembut + titik warna (`StatusBadge`), tidak pernah warna saja.
- Typeface UI: **Plus Jakarta Sans**; judul halaman 22/28 semibold, judul section 16/24, body 14/20, tabel 13,5/20, caption 12/16, KPI 28/32. Angka memakai `tabular-nums`.
- Radius kartu 8 px, input/tombol 6 px; bayangan hanya `shadow-xs` pada kartu dan `shadow-lg` pada dialog/popover.
- Ikon Lucide stroke 1,75; ukuran 16 px di dashboard; tombol ikon selalu punya `aria-label`.

### 3.2 Komponen kunci yang berulang

| Komponen | Perilaku |
|---|---|
| `PageHeader` | Judul + deskripsi + badge meta + back link + slot aksi |
| `SectionCard` | Panel putih berjudul, deskripsi, slot aksi, body |
| `DescriptionList` | Grid label/nilai; varian `stacked` untuk sidebar |
| `DataTable` | Sortable per kolom, klik baris membuka detail, kolom `wide` disembunyikan < `xl`, pagination, tabel di ≥ `md` dan kartu di < `md` |
| `FilterBar` + `SearchField` + `FilterSelect` | Baris filter wrap; “Reset filter” muncul hanya saat ada filter aktif |
| `ViewToggle` | Kontrol segmented untuk Papan/Tabel atau Tabel/Kalender |
| `KpiCard` | Label, nilai besar, perubahan vs periode sebelumnya, hint; bisa menjadi link |
| `StatusBadge` | Pill bertitik dengan 6 nada |
| `SeatMeter` | Bar kapasitas: terkonfirmasi (ocean), ditahan (sand), sisa (muted), plus teks ARIA |
| `EmptyState` | Ikon garis, judul, satu kalimat, satu aksi |
| `PageSkeleton` | Skeleton mengikuti bentuk list/detail/overview |
| `ConfirmDialog` | Konfirmasi aksi berkonsekuensi; children bisa berisi field tambahan |
| `DemoNotice` / `SimulatedTag` | Pengingat bahwa aksi/uang adalah simulasi |
| `PermissionButton` | Tombol disabled + gembok + tooltip alasan izin |
| `ActivityTimeline` | Log aktivitas per entitas, ikon berbeda untuk user/customer/sistem |

### 3.3 State loading, kosong, dan error

- Data dashboard baru tersedia setelah hidrasi; setiap halaman menampilkan `PageSkeleton` sampai `useLive()` siap.
- Entitas yang tidak ditemukan (ID tidak ada di data demo) menampilkan `NotFoundPanel` dengan tombol kembali ke daftar.
- `error.tsx` dashboard menampilkan “Modul ini tidak dapat dimuat” + tombol coba lagi + saran reset data demo.
- Route dashboard yang tidak dikenal ditangani `[...missing]` → `notFound()` di dalam shell.

---

## 4. Journey per menu

### 4.1 Ringkasan — Dashboard

- **Route:** `/dashboard` · **Kode:** `src/features/overview/components/overview-page.tsx`
- **Tujuan:** Ringkasan operasional harian: penjualan, pipeline, pembayaran, keberangkatan, profitabilitas, dan hal yang perlu ditindaklanjuti.

**Journey**
1. Persona membuka Dashboard → skeleton → KPI dihitung dari data booking, inquiry, dan pembayaran.
2. Persona memilih periode **7 / 30 / 90 hari** (default 30). Pilihan masuk ke `?periode=`; perubahan memengaruhi tiga KPI pertama dan label pembanding.
3. Persona memindai 6 KPI: Total booking, Nilai booking, Inquiry baru, Keberangkatan mendatang, Pembayaran tertunda, Estimasi profitabilitas. Klik kartu membuka modul terkait dengan filter yang relevan (mis. pembayaran tertunda → `/dashboard/bookings?bayar=belum-lunas`).
4. Persona menelusuri widget: tren booking 12 minggu, paket terpopuler 90 hari, inquiry perlu follow-up, pembayaran jatuh tempo 7 hari, keberangkatan 30 hari (dengan seat meter dan status kesiapan), data peserta belum lengkap, aktivitas terbaru, dan chip jumlah booking per status.
5. Klik baris/widget membuka detail entitas. “Lihat semua” membuka modul terkait.

**Bentuk halaman**
- Grid KPI 1/2/3 kolom (`sm`/`xl`).
- Grid widget 12 kolom: tren 8 kolom, paket populer 4; inquiry 6, pembayaran 6; keberangkatan 8, peserta belum lengkap 4; aktivitas 12.
- Grafik tren memakai Recharts yang di-*dynamic import*; disertai ringkasan teks dan `<details>` berisi tabel data (aksesibel tanpa grafik).

**Form/aksi:** tidak ada form. Hanya pemilih periode dan navigasi.

**Gaya visual:** kartu KPI dengan badge “Estimasi” untuk profit; widget list memakai pembatas tipis; angka `tabular-nums`; status kesiapan memakai badge; keberangkatan mendatang memakai `SeatMeter` mini.

---

### 4.2 Penjualan — Inquiry & Leads

- **Route:** `/dashboard/inquiries`, `/dashboard/inquiries/[id]` · **Kode:** `inquiry-list.tsx`, `inquiry-board.tsx`, `inquiry-detail.tsx`, `manual-inquiry-sheet.tsx`, `quotation-builder.tsx`, `convert-dialog.tsx`, `stage-mover.tsx`
- **Tujuan:** Mengelola lead Private/Custom/umum dari semua kanal, dari tahap **Baru → Dihubungi → Penawaran Dikirim → Negosiasi → Berhasil/Gagal**, membuat penawaran berversi, dan mengonversi lead berhasil menjadi booking.

**Journey**
1. Buka menu → default **Papan Kanban** 6 kolom. Pilihan tampilan disimpan di preferensi UI dan `?view=board|list`.
2. Cari (nama, kode, paket) dan filter jenis, sumber, penanggung jawab; filter tahap hanya muncul di tampilan tabel. Filter aktif memunculkan “Reset filter”.
3. Klik kartu → detail inquiry. Dari kartu juga bisa membuka menu **Pindahkan ke…**.
4. Di detail: catat follow-up (kanal WhatsApp/telepon/email + isi + tanggal berikutnya), tugaskan penanggung jawab, atur tanggal follow-up (input tanggal atau tombol +1/+3/+7 hari).
5. Buat penawaran (sheet): judul, tanggal, durasi, jumlah peserta, rincian harga, diskon, ringkasan itinerary (wajib untuk custom), masa berlaku. Simpan draf atau kirim (simulasi). Revisi membuat **versi baru**; versi lama tetap tersimpan.
6. Tandai respons pelanggan: **Disetujui** atau **Ditolak** pada penawaran berstatus terkirim. Penawaran lewat masa berlaku otomatis tampil “Kedaluwarsa”.
7. Pindahkan tahap. Aturan: tahap Baru hanya bisa ke Dihubungi; Penawaran Dikirim membutuhkan penawaran terkirim/diterima; Negosiasi hanya dari Penawaran Dikirim; Berhasil membutuhkan penawaran disetujui (kecuali inquiry umum); Gagal wajib memilih alasan; lead Gagal hanya bisa dibuka ke Dihubungi; lead Berhasil hanya bisa kembali ke Negosiasi. Setelah dikonversi, inquiry terkunci.
8. Jika Berhasil, tombol **Konversi ke booking** membuka dialog. Untuk inquiry umum: pilih jadwal open trip dengan sisa kursi cukup. Untuk private/custom: memakai penawaran yang disetujui dan membuat keberangkatan privat otomatis.
9. Setelah konversi, tombol berubah menjadi **Lihat booking {kode}** dan seluruh aksi inquiry terkunci.

**Halaman list/papan**
- Papan: 6 kolom masing-masing 280 px, horizontal scroll; header badge tahap + jumlah kartu; kolom kosong bertuliskan “Kosong”.
- Kartu: nama, kode, paket/destinasi, badge jenis, jumlah peserta, estimasi, tanggal follow-up (merah bila lewat, kuning bila hari ini), avatar inisial penanggung jawab, atau “Belum ditugaskan”. Kartu dengan follow-up lewat diberi garis kiri merah. Kartu hasil konversi bertuliskan “Sudah jadi booking” dan tidak bisa di-drag.
- Drag-and-drop memakai `@dnd-kit` dengan sensor pointer dan touch; ada `DragOverlay`. Menu “Pindahkan ke…” menjadi alternatif keyboard.
- Tabel: kolom Lead, Kebutuhan, Estimasi, Tahap, Follow-up, Penanggung jawab (`wide`), Sumber (`wide`); sortable.

**Form — Inquiry manual (Sheet kanan, `sm:max-w-lg`)**
- Field: Jenis (Private/Custom/Umum), Sumber (non-website), data kontak (nama, telepon, email), Paket (Private/Umum) **atau** chip Destinasi (Custom), tanggal berangkat (opsional), jumlah peserta (stepper 1–40), catatan/pertanyaan.
- Validasi: Private wajib paket; Custom wajib minimal satu destinasi; Umum wajib pesan. Pelanggan lama dikenali dari telepon/email.
- Submit → inquiry dibuat → redirect ke detail.

**Form — Penawaran (Sheet kanan, `sm:max-w-2xl`)**
- Field: Judul, Paket private (opsional), tanggal berangkat, durasi 1–30 hari, peserta 1–60, baris harga (keterangan, jumlah, harga satuan; minimal satu baris berisi), diskon, ringkasan itinerary per hari untuk custom, masa berlaku 1–60 hari.
- Aksi footer: **Simpan draf** atau **Kirim penawaran (simulasi)**. Total dihitung langsung.

**Dialog konversi:** berisi ringkasan penawaran yang disetujui (kode, tanggal, peserta, total) atau pemilih jadwal untuk inquiry umum; tombol konfirmasi disabled bila syarat belum terpenuhi.

**Gaya visual:** papan pipeline menjadi fokus; badge tahap memakai nada `accent` untuk Penawaran Dikirim/Negosiasi, `success` untuk Berhasil, `danger` untuk Gagal; detail memakai layout 2:1, riwayat penawaran berbentuk daftar berdivider, form penawaran berupa sheet lebar dengan footer aksi sticky.

---

### 4.3 Penjualan — Booking

- **Routes:** `/dashboard/bookings`, `/dashboard/bookings/new`, `/dashboard/bookings/[id]`
- **Kode:** `booking-list.tsx`, `manual-booking-form.tsx`, `booking-detail.tsx`, `traveler-editor.tsx`, `cancel-booking-dialog.tsx`
- **Tujuan:** Memantau seluruh booking dari website dan kanal manual, memverifikasi booking, menerbitkan invoice, mencatat pembayaran, melengkapi data peserta, dan menyelesaikan/membatalkan booking.

**Journey**
1. Buka Booking → tab status dengan jumlah: Semua, Menunggu Verifikasi, Menunggu Pembayaran, Terkonfirmasi, Selesai, Dibatalkan.
2. Cari/filter status pembayaran (termasuk “Belum lunas (semua)”), jenis trip, sumber, dan keberangkatan (jika datang dari tautan keberangkatan, muncul chip filter yang bisa dihapus).
3. Klik baris → detail booking. Klik **Booking manual** → form booking dari kanal non-website.
4. Detail booking menampilkan status booking + status pembayaran, info perjalanan, peserta, jadwal termin, riwayat pembayaran, timeline, pelanggan, hitung mundur hold, rincian harga, dan tautan ke halaman status publik.
5. Aksi sesuai status:
   - **Menunggu Verifikasi:** Verifikasi & terbitkan invoice (menampilkan pratinjau termin), Perpanjang hold 24 jam (maksimal 2 kali), Batalkan.
   - **Menunggu Pembayaran:** Perpanjang hold, Catat pembayaran, Batalkan.
   - **Terkonfirmasi:** Tandai selesai (hanya jika trip sudah berakhir, lunas, dan checklist operasional lengkap), Catat pembayaran, Batalkan.
   - **Selesai/Dibatalkan:** tidak ada aksi status.
6. **Lengkapi data peserta** membuka sheet berisi semua peserta; status “Lengkap” bila nama, jenis kelamin, tanggal lahir, dan kontak darurat terisi.
7. **Batalkan** membuka dialog: alasan (permintaan pelanggan/lainnya), catatan, serta perhitungan otomatis jarak hari, biaya pembatalan sesuai kebijakan paket, sudah dibayar, dan refund.
8. Verifikasi booking menerbitkan invoice dan mengubah status menjadi Menunggu Pembayaran; pembayaran DP yang menutup termin pertama mengonfirmasi booking dan mengalokasikan kursi.

**Halaman list**
- Tab status dengan count; tabel kolom Booking (kode + tanggal), Pelanggan, Paket & keberangkatan, Pax, Total, Status, Pembayaran (+ penanda “Perlu verifikasi”), Sumber (`wide`). Default sort kode terbaru.
- Mobile: kartu berisi nama pelanggan, kode/pax, total, paket/tanggal, dua badge status.

**Form — Booking manual (halaman penuh, 2:1)**
- Bagian **Paket & jadwal**: sumber (WhatsApp/Instagram/referral/walk-in dsb.), paket open trip (non-arsip), keberangkatan yang bisa dipesan (menampilkan sisa kursi + harga), jumlah peserta (stepper dibatasi sisa kursi dan `maxPaxPerBooking`).
- Bagian **Pemesan**: nama, telepon, email; deteksi pelanggan lama dari nomor/email; checkbox “Pemesan ikut sebagai peserta”.
- Bagian **Nama peserta**: satu input per peserta; peserta pertama otomatis memakai nama pemesan bila checkbox aktif; permintaan khusus.
- Sidebar sticky **Ringkasan**: harga per orang, peserta, total, checkbox “Langsung verifikasi dan terbitkan invoice” (jika tidak dicentang → booking Menunggu Verifikasi + hold 24 jam), tombol Simpan.
- Validasi Zod; error ditampilkan di bawah field; submit → redirect ke detail booking.

**Gaya visual:** tab underline dengan pill count; badge status booking dan pembayaran berdampingan; detail memakai kartu ringkasan angka 4 kolom; timeline dengan ikon per aktor; dialog pembatalan menampilkan konsekuensi finansial sebelum konfirmasi.

---

### 4.4 Penjualan — Pelanggan

- **Routes:** `/dashboard/customers`, `/dashboard/customers/[id]` · **Kode:** `customer-list.tsx`, `customer-profile.tsx`
- **Tujuan:** Basis data pelanggan yang dikenali unik dari telepon/email, dengan tahap Prospek/Pelanggan/Repeat dan riwayat transaksi.

**Journey**
1. Buka Pelanggan → daftar + ringkasan jumlah tiap tahap di deskripsi.
2. Cari nama/telepon/email; filter tahap (dengan count) dan sumber akuisisi.
3. Klik pelanggan → profil: kontak, riwayat booking, riwayat inquiry, catatan, ringkasan nilai.
4. **Edit kontak** (dialog): nama, telepon, email, kota, preferensi kontak. Nomor/email harus unik.
5. Tambah **catatan** dari form di bawah daftar catatan; catatan sistem dan catatan tim dibedakan.

**Halaman list**
- Kolom: Pelanggan (nama, kode, kota), Kontak (telepon, email), Tahap, Booking (jumlah), Nilai, Aktivitas terakhir, Sumber awal (`wide`). Default sort aktivitas terbaru.
- Tidak ada tombol tambah; pelanggan terbentuk dari booking/inquiry.

**Profil**
- Header: badge tahap, kode, “Pelanggan sejak …”, asal akuisisi, tombol Edit kontak.
- Konten: Riwayat booking, Riwayat inquiry, Catatan (dengan composer).
- Sidebar: Kontak dan Ringkasan (booking aktif & selesai, selesai, nilai booking, peserta terdaftar) + penjelasan “Repeat = minimal dua booking selesai”.

**Gaya visual:** badge tahap `Prospek` netral, `Pelanggan` info, `Repeat` sukses; daftar riwayat berupa baris ringkas dengan tautan entitas; catatan memakai blok latar `canvas`.

---

### 4.5 Manajemen Trip — Paket Wisata

- **Routes:** `/dashboard/packages`, `/dashboard/packages/new`, `/dashboard/packages/[id]`
- **Kode:** `package-list.tsx`, `package-editor.tsx`, `itinerary-builder.tsx`, `pricing-editor.tsx`
- **Tujuan:** Mengelola katalog paket Open/Private/Custom: konten, itinerary, fasilitas, galeri, harga, kebijakan pembatalan, dan status publikasi.

**Journey**
1. Buka Paket Wisata → tabel paket dengan thumbnail, jenis, durasi, harga mulai, jadwal mendatang, jumlah booking, status.
2. Cari/filter jenis, status, destinasi.
3. **Buat paket** → editor paket baru (langsung tersimpan sebagai draf). Paket lama dibuka dari baris tabel.
4. Editor memiliki 5 tab: **Dasar**, **Itinerary**, **Fasilitas & syarat**, **Galeri**, **Harga & kebijakan**. Error validasi otomatis memindahkan tab ke bagian yang bermasalah.
5. Simpan perubahan (tombol disabled bila tidak ada perubahan). Setelah tersimpan:
   - **Publikasikan** (dari draf) atau **Jadikan draf** (dari terbit) — membutuhkan izin publish dan tidak ada perubahan belum disimpan.
   - **Arsipkan** / **Kembalikan ke draf**.
   - **Lihat di website** bila sudah terbit dan ada di katalog.
6. Banner “Sebelum bisa dipublikasikan” menampilkan blocker: minimal satu hari itinerary, foto sampul, harga valid, destinasi sudah terbit.
7. Sidebar menampilkan **Keberangkatan** paket (dengan seat meter + status) dan tombol **Jadwalkan** untuk paket open trip; untuk paket baru berisi langkah berikutnya.

**Form — tab Dasar**
- Judul, slug (otomatis dari judul sampai diubah manual), jenis trip (tidak bisa diubah setelah dibuat), destinasi, hari & malam, ringkasan (maks. 240 karakter), deskripsi (satu paragraf per blok), sorotan (satu per baris), grup min/maks, tag, dan switch “Bisa dijadikan dasar Custom Trip” untuk private trip.

**Form — tab Itinerary**
- Kartu per hari: nomor hari, tombol naik/turun/hapus, judul, deskripsi, aktivitas (satu per baris), checkbox makan (sarapan/makan siang/makan malam), akomodasi. Tombol **Tambah hari**.

**Form — tab Fasilitas & syarat**
- Sudah termasuk / belum termasuk (satu item per baris), titik kumpul, waktu kumpul, alamat, catatan titik kumpul, tingkat aktivitas, usia minimal, syarat lain (satu per baris), ketentuan (satu per baris), FAQ berulang (pertanyaan + jawaban).

**Form — tab Galeri**
- `MediaPicker`: filter chip per destinasi, grid foto 4:3; klik untuk masuk/keluar galeri, tombol bintang untuk menjadikan sampul. Tidak ada upload; memilih dari katalog foto statis.

**Form — tab Harga & kebijakan**
- Open trip: harga per orang.
- Private trip: tabel tingkat harga (min pax, max pax, harga/pax), tidak boleh tumpang tindih.
- Custom: harga berasal dari penawaran, bukan diisi di sini.
- DP (%) dan pelunasan (hari sebelum berangkat).
- Kebijakan pembatalan berulang: minimal X hari sebelum berangkat → biaya Y%.

**Gaya visual:** tabel dengan thumbnail kecil; editor dengan tab pill yang aktif berwarna `ocean-800`; kartu hari bernomor lingkaran; footer aksi di header; sidebar panel keberangkatan; banner peringatan bernada `warning`; tombol simpan selalu di kanan atas.

---

### 4.6 Manajemen Trip — Destinasi

- **Routes:** `/dashboard/destinations`, `/dashboard/destinations/new`, `/dashboard/destinations/[id]` · **Kode:** `destination-admin.tsx`
- **Tujuan:** Mengelola destinasi yang tampil di website beserta paket-paketnya.

**Journey**
1. Buka Destinasi → tabel: Destinasi (thumbnail, nama, provinsi), Wilayah, Kategori (`wide`), Paket terbit (n dari total), Status.
2. Cari nama/provinsi; filter wilayah dan status.
3. **Buat destinasi** → form; simpan sebagai draf; setelah tersimpan, URL berubah ke halaman edit.
4. Lengkapi konten dan foto, simpan perubahan, lalu **Publikasikan** / **Jadikan draf**. Tautan “Lihat di website” muncul saat terbit.
5. Sidebar menampilkan daftar paket di destinasi tersebut beserta status.

**Form**
- Informasi: nama, slug otomatis, wilayah (Bali & Nusa Tenggara / Jawa / Sumatra & Kepulauan / Papua & Maluku), provinsi, kategori (chip multi-pilih: bahari, pulau, pegunungan, budaya, dll.), tagline, ringkasan (maks. 180 karakter), deskripsi (paragraf), sorotan (satu per baris), waktu terbaik, cara menuju.
- Foto: sampul + galeri dari katalog media.
- Validasi: nama minimal 2 karakter, slug valid & unik, minimal satu kategori, ringkasan ≤ 180 karakter.

**Gaya visual:** form 2:1; chip kategori; editor foto grid; badge status draf/terbit; tombol publikasi dengan ikon mata.

---

### 4.7 Manajemen Trip — Keberangkatan

- **Routes:** `/dashboard/departures`, `/dashboard/departures/[id]` · **Kode:** `departure-list.tsx`, `departure-form-sheet.tsx`, `departure-detail.tsx`, `month-calendar.tsx`
- **Tujuan:** Mengelola kejadian operasional per tanggal: kursi, harga, guide, booking, manifest, dan status penjualan.

**Journey**
1. Buka Keberangkatan → default **Tabel**; toggle **Kalender**. Pilihan disimpan dan masuk `?view=`.
2. Filter waktu (mendatang & berjalan default, sudah lewat, semua), paket, status, jenis (jadwal open trip/privat). Di kalender, filter bulan lewat panah/bulan ini.
3. **Jadwalkan keberangkatan** (sheet) untuk paket open trip; setelah dibuat → redirect ke detail. Template biaya paket dan checklist operasional disalin otomatis.
4. Klik baris → detail keberangkatan.
5. Di detail: lihat statistik kursi (kapasitas, terkonfirmasi, ditahan, sisa), ubah kapasitas & peserta minimum (batas bawah = kursi terpakai/ditahan), lihat booking dan manifest, tugaskan guide, lihat estimasi laba, lihat riwayat.
6. Aksi: buka/tutup penjualan (wajib alasan; alasan tampil di website), batalkan keberangkatan (wajib alasan; booking aktif ikut batal tanpa biaya dan dana menjadi refund), tugaskan guide.

**Halaman list**
- Kolom: Tanggal (rentang + kode), Paket (open/privat), Kursi (`SeatMeter` + angka terisi/ditahan), Booking, Guide (`wide`), Status. Status “Kursi terbatas” menampilkan sisa kursi; badge tambahan “Pasti berangkat” bila mencapai minimum peserta.
- Kalender: grid Senin–Minggu, sel tanggal dengan chip paket berwarna sesuai status (tersedia/terbatas/penuh/ditutup/berlangsung/selesai/batal/privat); tanggal hari ini dilingkari `ocean-800`; bisa geser bulan.

**Form — Keberangkatan baru (Sheet kanan, `sm:max-w-md`)**
- Paket open trip (terkunci bila dibuka dari editor paket), tanggal berangkat (minimal besok), kapasitas kursi (1–60), peserta minimum (≤ kapasitas), harga khusus per orang (opsional), guide (opsional; bentrok tanggal langsung ditolak), catatan internal.
- Validasi Zod + pengecekan bentrok guide sebelum submit; tombol disabled saat bentrok.

**Gaya visual:** `SeatMeter` menjadi elemen identitas; kalender dengan chip status berwarna lembut; detail 2:1 dengan kartu statistik 4 kolom; dialog konfirmasi menegaskan jumlah booking/peserta yang terdampak.

---

### 4.8 Manajemen Trip — Operasional Trip

- **Routes:** `/dashboard/operations`, `/dashboard/operations/[departureId]` · **Kode:** `operations-board.tsx`, `operations-detail.tsx`, `manifest-table.tsx`
- **Tujuan:** Memantau kesiapan setiap keberangkatan yang belum selesai: checklist, guide, vendor, manifest, dan data peserta.

**Journey**
1. Buka Operasional Trip → papan kesiapan 4 kolom: **Belum disiapkan, Dalam persiapan, Siap berangkat, Berlangsung**. Papan hanya menampilkan trip yang relevan.
2. Cari paket/kode/guide; filter rentang 30/60 hari; switch **Perlu perhatian** dengan jumlah trip berisiko.
3. Kartu trip menampilkan tanggal, jarak hari, progres checklist (bar + n/total), peserta terkonfirmasi, guide, vendor, dan jumlah data peserta kurang. Kartu berisiko diberi border merah + daftar alasan.
4. Klik kartu → detail operasional.
5. Di detail: centang checklist (item tertentu terkunci sampai syaratnya terpenuhi), tambah catatan per item, tugaskan guide, minta/konfirmasi/batalkan vendor, lihat manifest, cetak manifest, buka HPP, buka detail keberangkatan, simpan catatan operasional.
6. Item checklist yang syaratnya berubah (mis. vendor dibatalkan) ditandai “Perlu dicek ulang”.

**Aturan checklist (domain)**
- Transportasi: butuh vendor transportasi/kapal terkonfirmasi.
- Akomodasi: butuh vendor akomodasi/kapal terkonfirmasi.
- Verifikasi data peserta: butuh peserta terkonfirmasi dan semua data lengkap.
- Konfirmasi guide: butuh guide ditugaskan.
- Finalisasi manifest: butuh verifikasi data peserta selesai dan tidak ada kursi ditahan.
- Item lain bebas. Status “Perlu perhatian” muncul bila H-7 persiapan < 75% atau H-45 peserta belum mencapai minimum.

**Halaman detail**
- Header: badge kesiapan, badge “Perlu perhatian”, deskripsi tanggal/kode/relatif hari/peserta, aksi Detail keberangkatan, HPP, Cetak manifest.
- Konten: banner risiko, checklist dengan progress bar dan catatan, manifest.
- Sidebar: Guide (select; guide bentrok dinonaktifkan), Vendor (daftar + aksi), Catatan operasional.

**Gaya visual:** papan 4 kolom (2 kolom di `lg`, 4 di layar sangat lebar); kartu trip dengan progress bar bernada merah/hijau; detail 2:1; checklist berupa baris dengan checkbox, alasan terkunci, waktu & pelaku penyelesaian, dan catatan.

---

### 4.9 Keuangan — Pembayaran

- **Route:** `/dashboard/payments` · **Kode:** `payments-page.tsx`, `record-payment-dialog.tsx`, `payment-review-dialog.tsx`, `refund-dialog.tsx`
- **Tujuan:** Mencatat pembayaran manual, memverifikasi pembayaran yang dilaporkan pelanggan, menolak dengan alasan, dan mencatat refund.

**Journey**
1. Buka Pembayaran → 4 KPI: Menunggu verifikasi (jumlah + nominal), Diterima 30 hari, Sisa tagihan aktif, Refund tertunda.
2. Tab **Perlu verifikasi** (default): kartu antrean berisi kode, asal (website/tim), pelanggan, booking & paket, nominal, metode, efek verifikasi, lama menunggu, tombol **Tinjau**.
3. Tab **Semua pembayaran**: tabel dengan pencarian dan filter status/arah/metode.
4. Tab **Refund**: daftar refund tertunda + riwayat refund.
5. **Catat pembayaran** (header atau dari booking/invoice): pilih booking yang masih punya sisa tagihan (atau booking terpilih), isi nominal (ada tombol cepat termin berikutnya / lunasi), metode, tanggal bayar, referensi, catatan. Bila persona punya izin verifikasi, pembayaran langsung terverifikasi; bila tidak, masuk antrean.
6. **Tinjau** pembayaran: cocokkan booking, nominal & metode, pengirim, referensi, tagihan, ilustrasi bukti transfer (bertanda CONTOH). Sistem menampilkan efek verifikasi (mengonfirmasi booking, melunasi, atau peringatan bila melebihi sisa/booking batal). Aksi: **Verifikasi** atau **Tolak…** (wajib alasan).
7. **Catat refund** pada booking batal: menampilkan sudah dibayar, biaya pembatalan, refund sesuai kebijakan, belum ditransfer; isi nominal (boleh bertahap) dan referensi.

**Gaya visual:** 4 KPI di atas; tab underline dengan count; antrean verifikasi berupa kartu 2 kolom; dialog dengan ringkasan angka dan `DemoNotice`; label **Simulasi** di header; semua nominal memakai `tabular-nums`.

**Izin:** `payments.record` untuk mencatat; `payments.verify` untuk verifikasi, penolakan, dan refund. Sales bisa mencatat, Finance bisa mencatat & memverifikasi.

---

### 4.10 Keuangan — Invoice

- **Routes:** `/dashboard/invoices`, `/dashboard/invoices/[id]` · **Kode:** `invoice-list.tsx`, `invoice-detail.tsx`, `invoice-document.tsx`
- **Tujuan:** Daftar tagihan resmi per booking, status pelunasan, jatuh tempo berikutnya, dokumen siap cetak, dan pencatatan pembayaran.

**Journey**
1. Buka Invoice → tabel: Invoice (nomor + tanggal), Pelanggan (+ kode booking), Perjalanan (`wide`), Tagihan (total + sisa/lunas), Jatuh tempo berikutnya (+ status), Status.
2. Cari nomor/booking/pelanggan/paket; filter status termasuk “Belum lunas (semua)”, “Terlambat”, “Dibayar sebagian”, “Belum dibayar”, “Lunas”, “Dibatalkan”.
3. Klik invoice → detail berisi **dokumen invoice** (kop, identitas pelanggan, perjalanan, rincian baris, total, jadwal termin, pembayaran tercatat, ringkasan tagihan, rekening, catatan kaki) dan sidebar booking + semua pembayaran.
4. **Cetak / PDF** membuka `/print/invoices/[id]` (A4).
5. **Catat pembayaran** membuka dialog yang sama dengan modul Pembayaran, terikat ke booking invoice.

**Gaya visual:** daftar tabel dengan status pembayaran; detail menampilkan dokumen putih bergaya kertas di dalam kartu besar; cap “Lunas” / “Dibatalkan” / “Lewat jatuh tempo” miring; tipografi dokumen lebih kecil dan padat; print page tanpa chrome.

---

### 4.11 Keuangan — HPP & Costing

- **Route:** `/dashboard/costing` · **Kode:** `costing-page.tsx`, `cost-simulator.tsx`, `actual-costs.tsx`, `costing-charts.tsx`
- **Tujuan:** Menghitung HPP, margin, markup, titik impas, dan laba kotor per keberangkatan atau template paket; membandingkan estimasi dengan realisasi.

**Journey**
1. Buka HPP & Costing → pemilih sumber **“Hitung untuk”**: kelompok keberangkatan mendatang/berlangsung/selesai, atau template biaya paket. Default: keberangkatan terdekat yang sudah punya peserta.
2. Simulator: geser jumlah peserta (1–kapasitas atau rentang grup) dan ubah harga jual (default harga paket/keberangkatan). Angka simulasi **tidak disimpan**.
3. Baca 7 metrik: HPP total, HPP per peserta, pendapatan, laba kotor, margin, markup, titik impas. Angka negatif berwarna bahaya.
4. Dua chart: garis pendapatan vs HPP per jumlah peserta; komposisi HPP per kategori. Keduanya punya ringkasan teks dan tabel alternatif.
5. Edit tabel **Komponen biaya**: kategori, nama komponen, dasar (tetap/trip atau per peserta), biaya satuan, jumlah, subtotal. Tambah/hapus baris. Simpan sebagai estimasi (izin `costing.manage`) atau kembalikan.
6. Jika keberangkatan sudah dimulai/selesai, panel **Estimasi vs realisasi** muncul: isi biaya aktual per komponen, lihat selisih, total rencana vs aktual, ringkasan laba estimasi dan realisasi, lalu simpan biaya aktual.
7. Bagian bawah: tabel **Estimasi vs realisasi per keberangkatan** (fase, pax, pendapatan, laba estimasi + margin, laba realisasi + margin), filter fase, 10 baris per halaman. Klik baris mengganti sumber simulasi.

**Gaya visual:** pemilih sumber lebar; kartu simulator dengan slider dan 7 kotak metrik; chart Recharts dalam `ChartFrame` (legend, ringkasan, tabel); tabel komponen biaya padat dengan input inline; badge “Estimasi” dan “Simulasi” untuk membedakan angka rencana dari realisasi.

**Izin:** `costing.manage` untuk menyimpan komponen biaya dan biaya aktual. Melihat tetap terbuka untuk semua persona.

---

### 4.12 Analitik — Laporan

- **Route:** `/dashboard/reports` · **Kode:** `reports-page.tsx`, `report-charts.tsx`
- **Tujuan:** Laporan penjualan, pemasaran, operasional, dan profitabilitas dari data yang sama dengan modul lain.

**Journey**
1. Buka Laporan → filter periode: 30 hari, 90 hari, tahun ini, atau rentang khusus (dari–sampai). Rentang tidak valid menampilkan peringatan dan fallback 30 hari.
2. Baca 4 KPI: booking baru (+ batal + nilai terkonfirmasi), konversi inquiry, okupansi open trip, laba kotor estimasi.
3. Telusuri 7 section: tren booking, penjualan per paket, destinasi populer, konversi inquiry (funnel + per sumber), umur tagihan, okupansi keberangkatan, estimasi vs realisasi profit.
4. Setiap chart punya ringkasan naratif dan tabel data alternatif; baris tabel menaut ke booking/departure/costing.

**Gaya visual:** grid 2 kolom untuk chart (tren dan profit full-width); `KpiCard`; horizontal bar chart dan column chart dengan palet kategori; tabel di dalam `ChartFrame`; label singkat nominal (Rp tanpa “Rp” di chart).

**Izin:** `reports.view` didefinisikan untuk role Owner/Sales/Operasional/Finance, tetapi halaman laporan tidak memiliki aksi yang digerbangi; semua persona dapat membuka laporan.

---

### 4.13 Konten — Konten Website

- **Route:** `/dashboard/content` · **Kode:** `site-content-editor.tsx`
- **Tujuan:** Mengedit teks dan pilihan yang tampil di website publik tanpa deploy.

**Journey**
1. Buka Konten Website → tab **Beranda**, **Tentang**, **Kontak**.
2. Beranda berisi section: **Hero**, **Banner promo**, **Paket & destinasi unggulan**, **Kenapa bersama kami**, **FAQ beranda**.
3. Ubah nilai pada satu section → muncul status “Ada perubahan yang belum disimpan”; tombol **Batalkan perubahan** dan **Simpan** aktif.
4. Simpan → toast “Konten disimpan dan langsung tampil di website”; draft lokal disinkronkan dengan nilai tersimpan.
5. Tombol **Lihat di website** membuka halaman publik sesuai tab.

**Form per section**
- **Hero:** label kecil, judul, subjudul, label tombol, foto hero.
- **Banner promo:** switch tampil/sembunyi, pesan, label tautan, tujuan tautan; pratinjau pita langsung.
- **Unggulan:** dua `PickList` — open trip pilihan dan destinasi unggulan; urutkan naik/turun, hapus, tambah dari dropdown; batas maksimum; item yang tidak lagi terbit ditandai peringatan.
- **Kenapa bersama kami:** 2–6 item; ikon (dropdown), judul, deskripsi; urutkan/hapus/tambah.
- **FAQ:** maksimal 10 pertanyaan; pertanyaan + jawaban; kosongkan semua untuk menyembunyikan FAQ.
- **Tentang:** judul, pengantar, cerita (paragraf), nilai (maks. 6), dua foto.
- **Kontak:** alamat, email, WhatsApp, jam operasional.

**Gaya visual:** tab halaman; section card terpisah per blok; save bar di bawah setiap section; repeat list dengan tombol panah atas/bawah; `PhotoField` untuk satu foto, `MediaPicker` tidak dipakai di sini.

**Izin:** `content.manage` untuk menyimpan.

---

### 4.14 Konten — Artikel

- **Routes:** `/dashboard/articles`, `/dashboard/articles/new`, `/dashboard/articles/[id]` · **Kode:** `article-list.tsx`, `article-editor.tsx`
- **Tujuan:** Menulis dan mempublikasikan jurnal perjalanan di website.

**Journey**
1. Buka Artikel → tabel: Artikel (thumbnail, judul, slug), Kategori, Destinasi (`wide`), Status, Diperbarui.
2. Cari judul/ringkasan/destinasi; filter status dan kategori (Panduan/Inspirasi/Tips).
3. **Artikel baru** → editor draf; URL berubah ke `/dashboard/articles/[id]` setelah simpan pertama.
4. Susun isi dari blok: paragraf, subjudul, daftar, kutipan, gambar (dengan caption). Blok bisa dinaikkan/diturunkan/dihapus.
5. Sidebar **Syarat publikasi** menampilkan blocker: judul ≥ 5 karakter, ringkasan, foto sampul, minimal satu paragraf.
6. Simpan draf → **Publikasikan** (bila blocker kosong dan tidak ada perubahan belum disimpan) atau **Jadikan draf**. Draf bisa dihapus; artikel terbit tidak bisa dihapus langsung.
7. **Lihat di website** membuka `/jurnal/[slug]`.

**Form**
- Utama: judul (slug otomatis), ringkasan.
- Isi: block editor.
- Detail sidebar: kategori, destinasi terkait (opsional), penulis, slug, foto sampul.

**Gaya visual:** editor dua kolom 2:1; blok isi berupa kartu dengan label jenis dan tombol urut/hapus; panel syarat publikasi di sidebar; badge status draf/terbit; aksi publikasi di header.

**Izin:** `content.manage`.

---

### 4.15 Konten — Testimoni

- **Route:** `/dashboard/testimonials` · **Kode:** `testimonial-admin.tsx`
- **Tujuan:** Mengelola testimoni yang tampil di halaman Tentang; semua testimoni diberi label ilustrasi.

**Journey**
1. Buka Testimoni → grid kartu 1/2/3 kolom, diurutkan yang tampil lebih dulu.
2. Filter status: semua, tampil, disembunyikan.
3. **Tambah testimoni** / **Edit** membuka dialog: isi testimoni (maks. 400 karakter), nama & kota, paket (opsional), bulan trip (opsional).
4. Switch **Tampil/Disembunyikan** langsung menyimpan; testimoni baru default disembunyikan.
5. Banner `DemoNotice` menjelaskan bahwa semua testimoni adalah ilustrasi.

**Gaya visual:** kartu kutipan dengan ikon quote `sand-500`, teks kutipan, nama penulis, paket/bulan; footer kartu berisi switch dan tombol edit; grid rapi tanpa foto.

**Izin:** `content.manage`.

---

### 4.16 Sistem — Tim & Peran

- **Route:** `/dashboard/team` · **Kode:** `team-page.tsx`
- **Tujuan:** Melihat anggota tim fiktif, mengubah peran/status, mengundang anggota (simulasi), dan mengatur matriks izin per peran.

**Journey**
1. Buka Tim & Peran → daftar anggota diurutkan berdasarkan peran (Owner, Sales, Operasional, Finance, Content).
2. Setiap baris: nama + badge status (Aktif/Diundang/Nonaktif) + badge “Persona aktif” bila sedang dipakai, jabatan & email, select peran, dan aksi sesuai status:
   - Aktif: **Lihat sebagai** (ganti persona) dan **Nonaktifkan**.
   - Diundang: **Tandai undangan diterima**.
   - Nonaktif: **Aktifkan kembali**.
3. **Undang anggota** (dialog): nama, email (domain fiktif), jabatan, peran. Anggota baru berstatus Diundang; tidak ada email yang dikirim.
4. Matriks izin: 14 izin × 5 peran, checkbox per sel; Owner terkunci dan selalu semua izin. Perubahan langsung berlaku karena izin dicek setiap aksi.

**Gaya visual:** daftar anggota bergaya baris 3 kolom; badge status; matriks tabel dengan sel tercentang berlatar hijau lembut; ikon gembok di kolom Owner; dialog undangan dengan `DemoNotice`.

**Izin:** `team.manage` untuk undang, ubah peran, aktif/nonaktif, dan ubah izin.

---

### 4.17 Sistem — Pengaturan

- **Route:** `/dashboard/settings` · **Kode:** `settings-page.tsx`
- **Tujuan:** Mengatur profil perusahaan, aturan booking/pembayaran, format invoice, dan data demo.

**Journey**
1. Buka Pengaturan → tab **Perusahaan**, **Booking & Pembayaran**, **Invoice**, **Data Demo**.
2. Ubah nilai → muncul status “Ada perubahan yang belum disimpan”; simpan per section dengan izin `settings.manage`.
3. Booking & Pembayaran memuat dua section terpisah: aturan booking dan pembayaran/rekening.
4. Data Demo menampilkan umur data, media penyimpanan, ukuran data, versi skema/seed, tombol reset, simulasi jaringan lambat, gagal simpan berikutnya, dan ringkasan kesehatan data (jumlah entitas, status booking, pelanggaran invarian).

**Form**
- **Perusahaan:** nama, tagline, alamat, email, telepon.
- **Aturan booking:** hold menunggu verifikasi (jam), batas pembayaran DP (jam), tutup penjualan (hari), ambang “sisa sedikit” (kursi), maksimal peserta per booking.
- **Pembayaran:** DP default (%), pelunasan default (hari), bank/nomor rekening/atas nama (fiktif).
- **Invoice:** prefix nomor (contoh nomor berikutnya ditampilkan), catatan kaki invoice.
- **Data Demo:** switch jaringan lambat, switch gagal simpan berikutnya, reset data.

**Gaya visual:** tab underline; form grid 2–3 kolom; input angka dengan sufiks; save bar per section; `DemoNotice` untuk rekening fiktif; panel data demo memakai statistik dan `DataHealth`.

---

## 5. Journey lintas modul

### 5.1 Dari lead menjadi booking dan uang masuk

```
Website / WhatsApp
  → Inquiry (Baru)
  → Follow-up (Dihubungi)
  → Penawaran Dikirim
  → Negosiasi
  → Penawaran disetujui
  → Berhasil
  → Konversi ke booking
  → Booking Menunggu Pembayaran + Invoice
  → Pembayaran DP diverifikasi
  → Booking Terkonfirmasi (kursi dialokasikan)
  → Trip berjalan
  → Booking Selesai
  → Laporan & Costing realisasi
```

### 5.2 Booking website Open Trip

```
/paket/[slug]/pesan (publik)
  → Booking Menunggu Verifikasi (kursi ditahan)
  → Dashboard Booking: Verifikasi & terbitkan invoice
  → Menunggu Pembayaran
  → Pelanggan melaporkan transfer di /konfirmasi/booking/[code]
  → Pembayaran: Tinjau → Verifikasi
  → Terkonfirmasi
  → Operasional Trip: checklist & manifest
  → Tandai selesai (setelah trip berakhir, lunas, checklist lengkap)
```

### 5.3 Persiapan operasional

```
Keberangkatan
  → Operasional Trip (papan kesiapan)
  → Tugaskan guide / minta vendor
  → Checklist terbuka bertahap (vendor → transportasi/akomodasi; guide → konfirmasi guide)
  → Lengkapi data peserta dari Booking
  → Verifikasi data peserta → Finalisasi manifest
  → Cetak manifest
  → Siap berangkat / Berlangsung
```

### 5.4 Konten ke website publik

```
Konten Website / Artikel / Testimoni / Paket / Destinasi
  → Simpan (draf)
  → Penuhi syarat publikasi
  → Publikasikan
  → Tampil di website publik (beranda, jurnal, tentang, katalog)
```

---

## 6. Matriks izin per menu

Izin yang dicek UI (`PermissionButton`) dan service. Halaman sendiri tidak digerbangi; persona tanpa izin tetap bisa melihat data, tetapi tombol aksi disabled dengan tooltip alasan.

| Menu / aksi | Owner | Sales | Operasional | Finance | Content |
|---|:---:|:---:|:---:|:---:|:---:|
| Dashboard (lihat) | ✓ | ✓ | ✓ | ✓ | ✓ |
| Inquiry — kelola, follow-up, penawaran, pindah tahap | ✓ | ✓ | — | — | — |
| Inquiry — konversi ke booking (`bookings.manage`) | ✓ | ✓ | — | — | — |
| Booking — kelola & verifikasi (`bookings.manage`) | ✓ | ✓ | — | — | — |
| Booking — batalkan (`bookings.cancel`) | ✓ | — | — | ✓ | — |
| Booking — catat pembayaran (`payments.record`) | ✓ | ✓ | — | ✓ | — |
| Pelanggan — edit kontak & catatan (`inquiries.manage`) | ✓ | ✓ | — | — | — |
| Paket & Destinasi — kelola (`packages.manage`) | ✓ | — | ✓ | — | ✓ |
| Paket & Destinasi — publikasi (`packages.publish`) | ✓ | — | — | — | ✓ |
| Keberangkatan — kelola (`departures.manage`) | ✓ | — | ✓ | — | — |
| Operasional — checklist & vendor (`operations.manage`) | ✓ | — | ✓ | — | — |
| Operasional — guide & catatan (`departures.manage`) | ✓ | — | ✓ | — | — |
| Pembayaran — catat (`payments.record`) | ✓ | ✓ | — | ✓ | — |
| Pembayaran — verifikasi & refund (`payments.verify`) | ✓ | — | — | ✓ | — |
| Invoice — catat pembayaran (`payments.record`) | ✓ | ✓ | — | ✓ | — |
| HPP & Costing — ubah & simpan (`costing.manage`) | ✓ | — | ✓ | ✓ | — |
| Laporan — lihat (`reports.view`, definisi peran) | ✓ | ✓ | ✓ | ✓ | — |
| Konten Website / Artikel / Testimoni (`content.manage`) | ✓ | — | — | — | ✓ |
| Tim & Peran (`team.manage`) | ✓ | — | — | — | — |
| Pengaturan (`settings.manage`) | ✓ | — | — | — | — |

Catatan: `reports.view` saat ini hanya didefinisikan di data peran dan label; halaman Laporan tidak memakai `PermissionButton`, sehingga seluruh persona dapat membukanya.

---

## 7. Referensi route, query, dan komponen

### 7.1 Route dashboard

| Route | Komponen utama |
|---|---|
| `/dashboard` | `OverviewPage` |
| `/dashboard/inquiries` | `InquiryList` + `InquiryBoard` |
| `/dashboard/inquiries/[id]` | `InquiryDetail` |
| `/dashboard/bookings` | `BookingList` |
| `/dashboard/bookings/new` | `ManualBookingForm` |
| `/dashboard/bookings/[id]` | `BookingDetail` |
| `/dashboard/customers` | `CustomerList` |
| `/dashboard/customers/[id]` | `CustomerProfile` |
| `/dashboard/packages` | `PackageList` |
| `/dashboard/packages/new` · `[id]` | `PackageEditor` |
| `/dashboard/destinations` | `DestinationList` |
| `/dashboard/destinations/new` · `[id]` | `DestinationEditor` |
| `/dashboard/departures` | `DepartureList` + `MonthCalendar` |
| `/dashboard/departures/[id]` | `DepartureDetail` |
| `/dashboard/operations` | `OperationsBoard` |
| `/dashboard/operations/[departureId]` | `OperationsDetail` |
| `/dashboard/payments` | `PaymentsPage` |
| `/dashboard/invoices` | `InvoiceList` |
| `/dashboard/invoices/[id]` | `InvoiceDetail` + `InvoiceDocument` |
| `/dashboard/costing` | `CostingPage` + `CostSimulator` |
| `/dashboard/reports` | `ReportsPage` |
| `/dashboard/content` | `SiteContentEditor` |
| `/dashboard/articles` | `ArticleList` |
| `/dashboard/articles/new` · `[id]` | `ArticleEditor` |
| `/dashboard/testimonials` | `TestimonialAdmin` |
| `/dashboard/team` | `TeamPage` |
| `/dashboard/settings` | `SettingsPage` |
| `/print/invoices/[id]` | `InvoicePrint` |
| `/print/manifest/[departureId]` | `ManifestPrint` |

### 7.2 Query string yang dipakai

| Halaman | Parameter |
|---|---|
| Dashboard | `periode=7\|30\|90` |
| Inquiry | `view=board\|list`, `q`, `tahap`, `jenis`, `sumber`, `pj` |
| Booking | `q`, `status`, `bayar`, `jenis`, `sumber`, `keberangkatan` |
| Pelanggan | `q`, `tahap`, `sumber` |
| Paket | `q`, `jenis`, `status`, `destinasi` |
| Destinasi | `q`, `wilayah`, `status` |
| Keberangkatan | `view=list\|calendar`, `bulan`, `paket`, `status`, `jenis`, `waktu` |
| Operasional | `q`, `rentang=30\|60`, `perhatian` |
| Pembayaran | `tab=verifikasi\|semua\|refund`, `q`, `status`, `arah`, `metode` |
| Invoice | `q`, `status` |
| Costing | `departure`, `package`, `fase` |
| Laporan | `range=30d\|90d\|ytd\|custom`, `from`, `to` |
| Konten | `tab=beranda\|tentang\|kontak` |
| Artikel | `q`, `status`, `kategori` |
| Testimoni | `status` |
| Pengaturan | `tab=perusahaan\|booking\|invoice\|demo` |

### 7.3 Komponen dashboard yang dapat dipakai ulang

`app-shell`, `sidebar-nav`, `nav-config`, `page-header`, `section-card` + `DescriptionList`, `data-table`, `filters` (`FilterBar`, `SearchField`, `FilterSelect`, `ViewToggle`), `kpi-card`, `activity-timeline`, `confirm-dialog`, `permission-button`, `persona-switcher`, `page-skeleton` + `NotFoundPanel`, `media-picker`, `photo-field`, `list-textarea`, `charts/chart-frame` + `chart-theme`.

Komponen shared: `status-badge`, `seat-meter`, `demo-notice`, `states` (`EmptyState`, `ErrorState`), `field`, `choice` (`ChipToggle`, `QuantityStepper`), `money-input`, `smart-image`, `logo`.

---

## 8. Catatan implementasi dan pengamatan

1. **Semua menu terbuka untuk semua persona.** Yang dibatasi adalah aksi, bukan navigasi. Ini konsisten dengan konsep showcase: pengunjung bisa melihat seluruh dashboard, tetapi mencoba aksi dengan peran berbeda.
2. **Papan vs tabel.** Inquiry, Keberangkatan, dan pembayaran memakai URL state agar tampilan bisa dibagikan. Preferensi terakhir juga disimpan di `ui-store`.
3. **Mobile-first.** `DataTable` otomatis berubah menjadi daftar kartu di bawah `md`; filter wrap; papan bisa di-scroll horizontal; sidebar menjadi sheet.
4. **Aksesibilitas.** Setiap chart punya ringkasan teks + tabel; tombol ikon punya `aria-label`; drag-and-drop punya alternatif menu; status tidak hanya warna; dialog memakai komponen Radix.
5. **Simulasi jujur.** Pembayaran, refund, WhatsApp, email undangan, dan pesan vendor selalu diberi label simulasi/data fiktif.
6. **Data demo.** Semua perubahan tersimpan di `localStorage` dan bisa hilang jika storage tidak tersedia; banner dan panel demo memberi tahu kondisi ini.
7. **Konsistensi istilah.** Label UI mengikuti `CONTEXT.md`: Inquiry, Penawaran, Booking, Keberangkatan, Pelanggan, Peserta, Termin, DP, Pelunasan, HPP, Estimasi laba kotor, Realisasi, Manifest, Guide, Vendor.
8. **Titik perbaikan yang terlihat dari kode:** `reports.view` belum benar-benar menggerbangi halaman Laporan; menu Laporan bisa dibuka Content meskipun perannya tidak memiliki izin tersebut. Jika ingin konsisten, tambahkan gate tampilan atau samakan definisi peran.
