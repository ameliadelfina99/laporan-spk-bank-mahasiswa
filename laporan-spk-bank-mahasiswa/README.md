# Laporan Web SPK Pemilihan Bank Terbaik bagi Mahasiswa (AHP & SAW)

Laporan berbasis website sekaligus aplikasi Sistem Pendukung Keputusan (SPK) interaktif untuk mata kuliah **Sistem Pendukung Keputusan** — Program Studi Sistem Informasi, Fakultas Ilmu Komputer, **Universitas Pembangunan Nasional "Veteran" Jawa Timur (2026)**.

Disusun oleh:
- **Ishna Shetia Shahadatina** (23082010204)
- **Amelia Delfina Putri** (23082010215)
- **Adeline Angelique** (23082010229)

Dosen Pengampu: **Reisa Permatasari, S.T, M.Kom**

---

## Fitur Utama

- **Laporan Akademik Lengkap (Halaman Sampul, Bab 1–6, & Daftar Pustaka)** yang disusun sesuai struktur naskah PDF dan sinkron otomatis dengan perhitungan Excel.
- **Mode Data Ganda (`Excel 5 Responden` vs `Draf PDF 1 Responden`)**:
  - **Excel (5 Responden — GeoMean, default):** `CR = 0,0075`, mereproduksi seluruh formula pada workbook Excel (`1_Panduan_Kriteria` s.d. `7_Evaluasi_Keputusan`).
  - **Draf PDF (1 Responden — Resp. 1):** `CR = 0,0070`, mereproduksi angka pada naskah laporan PDF untuk verifikasi silang.
- **Perhitungan AHP & SAW Real-Time**:
  - Edit langsung 15 pasangan perbandingan Saaty untuk 1–5 responden & log identitas narasumber (tersimpan otomatis di `localStorage`).
  - Matriks Perbandingan Berpasangan 6×6, Matriks Normalisasi AHP, Bobot Prioritas (W), vektor Eigen (`A × W`, `λi`), `λmax`, `CI`, `CR`, dan indikator validitas.
  - Tiga tahap transparan SAW: **Tahap 1 (Matriks X & Min/Max)**, **Tahap 2 (Matriks Normalisasi R)**, dan **Tahap 3 (Matriks Terbobot W×R, Nilai Vi, Peringkat #1–#30)**.
- **Manajemen Data 30 Alternatif RIPLAY**: pencarian, filter jenis bank (Konvensional, Syariah, Digital), detail sumber RIPLAY resmi, tambah/edit/hapus alternatif, dan ekspor CSV.
- **Simulator Analisis Sensitivitas Interaktif**: preset Baseline + Skenario 1 (`C1 = 0,25`), Skenario 2 (`C4 = 0,35`), Skenario 3 (`C6 = 0,35`), serta slider bobot kustom dengan penyesuaian proporsional otomatis agar total bobot tepat `1,0000`.
- **Visualisasi SVG Interaktif & Siap Cetak PDF**: grafik vektor tajam dengan tooltip, serta stylesheet `@media print` untuk mencetak atau menyimpan sebagai PDF.
- **Zero-Build & Zero-Dependency**: dibangun dengan HTML5, CSS3, dan JavaScript murni sehingga dapat langsung dibuka di browser maupun dideploy ke Vercel tanpa proses build.

---

## Struktur Proyek

```text
laporan-spk-bank-mahasiswa/
├── index.html        # Halaman utama laporan web & aplikasi SPK
├── css/
│   └── styles.css    # Desain editorial akademik, responsif, & print CSS
├── js/
│   ├── data.js       # Data 30 RIPLAY resmi, 6 kriteria, AHP 5 responden, pustaka
│   ├── engine.js     # Mesin perhitungan AHP, SAW, kontribusi, & sensitivitas
│   ├── charts.js     # Grafik SVG interaktif dengan tooltip
│   ├── icons.js      # Koleksi ikon SVG inline
│   └── app.js        # Kontroler UI, navigasi, CRUD, CSV export, localStorage
├── vercel.json       # Konfigurasi deployment statis & header keamanan Vercel
├── .gitignore
└── README.md
```

---

## Cara Menjalankan Secara Lokal

Cukup jalankan server statis sederhana di dalam folder proyek:

```bash
python3 -m http.server 8080
```

Lalu buka [http://localhost:8080](http://localhost:8080) di browser.

---

## Cara Deploy ke Vercel

Karena proyek ini adalah website statis murni tanpa langkah build (`Output Directory: .`), Anda dapat memilih salah satu dari tiga cara berikut:

### Opsi 1 — Melalui GitHub + Dashboard Vercel (Disarankan)
1. Push folder proyek ini ke repository GitHub baru.
2. Masuk ke [vercel.com/new](https://vercel.com/new) dan klik **Import** pada repository tersebut.
3. Pada pengaturan project:
   - **Framework Preset:** `Other`
   - **Build Command:** *(kosongkan)*
   - **Output Directory:** *(kosongkan / `.`)*
4. Klik **Deploy**. Website langsung aktif dalam hitungan detik.

### Opsi 2 — Melalui Vercel CLI
```bash
npm i -g vercel
cd laporan-spk-bank-mahasiswa
vercel --prod
```

### Opsi 3 — Drag & Drop
Buka [vercel.com/new](https://vercel.com/new) dan seret (drag & drop) folder `laporan-spk-bank-mahasiswa` langsung ke area unggah Vercel (atau jalankan `vercel deploy` tanpa Git).
