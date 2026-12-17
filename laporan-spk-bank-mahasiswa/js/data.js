/* ==========================================================================
   DATA.JS — Sumber Data Resmi Laporan & Workbook Excel SPK Bank Mahasiswa
   ========================================================================== */

window.SPK_DATA = {
  meta: {
    title: 'Sistem Pendukung Keputusan Pemilihan Bank Terbaik bagi Mahasiswa',
    subtitle: 'Menggunakan Metode Analytical Hierarchy Process (AHP) dan Simple Additive Weighting (SAW)',
    course: 'Sistem Pendukung Keputusan',
    lecturer: 'Reisa Permatasari, S.T, M.Kom',
    program: 'Program Studi Sistem Informasi',
    faculty: 'Fakultas Ilmu Komputer',
    university: 'Universitas Pembangunan Nasional “Veteran” Jawa Timur',
    year: '2026',
    period: 'Desember 2026',
    authors: [
      { name: 'Ishna Shetia Shahadatina', npm: '23082010204' },
      { name: 'Amelia Delfina Putri', npm: '23082010215' },
      { name: 'Adeline Angelique', npm: '23082010229' }
    ]
  },

  criteria: [
    {
      code: 'C1',
      name: 'Biaya Admin Bulanan',
      shortName: 'Biaya Admin',
      type: 'Cost',
      unit: 'Rp / bulan',
      definition: 'Tarif biaya administrasi rutin bulanan (termasuk biaya kartu standar bila dipisahkan di RIPLAY). Semakin rendah semakin menguntungkan mahasiswa.',
      excelNote: 'Tarif biaya administrasi bulanan berdasarkan dokumen RIPLAY. Semakin kecil semakin baik.',
      role: 'Penentu paling dominan; memisahkan bank gratis admin vs berbayar.',
      scales: ['Rp0 (Gratis)', 'Rp1 – Rp5.000', 'Rp5.001 – Rp10.000', 'Rp10.001 – Rp15.000', '> Rp15.000']
    },
    {
      code: 'C2',
      name: 'Setoran Awal Minimum',
      shortName: 'Setoran Awal',
      type: 'Cost',
      unit: 'Rp',
      definition: 'Nominal dana awal yang wajib disetorkan saat pembukaan rekening baru. Semakin kecil semakin mudah diakses mahasiswa.',
      excelNote: 'Nominal minimal saat pembukaan rekening baru berdasarkan RIPLAY. Semakin kecil semakin baik.',
      role: 'Berpengaruh moderat saat pembukaan rekening awal.',
      scales: ['Rp0 (Tanpa Min.)', 'Rp1 – Rp50.000', 'Rp50.001 – Rp100.000', 'Rp100.001 – Rp250.000', '> Rp250.000']
    },
    {
      code: 'C3',
      name: 'Saldo Minimum Mengendap',
      shortName: 'Saldo Min.',
      type: 'Cost',
      unit: 'Rp',
      definition: 'Nominal saldo tertahan yang tidak dapat ditarik selama rekening aktif. Semakin rendah semakin fleksibel arus kas mahasiswa.',
      excelNote: 'Saldo minimum yang ditahan di rekening berdasarkan RIPLAY. Semakin kecil semakin baik.',
      role: 'Memberi penalti pada tabungan berencana/reguler bersaldo tinggi.',
      scales: ['Rp0 (Tanpa Tahan)', 'Rp1 – Rp10.000', 'Rp10.001 – Rp25.000', 'Rp25.001 – Rp50.000', '> Rp50.000']
    },
    {
      code: 'C4',
      name: 'Suku Bunga / Bagi Hasil',
      shortName: 'Suku Bunga',
      type: 'Benefit',
      unit: '% p.a.',
      definition: 'Imbal hasil tahunan tabungan pada tier saldo mahasiswa (acuan simulasi saldo Rp1.000.000 sesuai RIPLAY). Semakin tinggi semakin baik.',
      excelNote: 'Suku bunga/nisbah tahunan pada tier saldo mahasiswa (misal Rp1.000.000) di RIPLAY. Semakin tinggi semakin baik.',
      role: 'Kontribusi terkecil pada profil mahasiswa yang fokus transaksi harian.',
      scales: ['0% (Tanpa Bunga)', '0,01% – 0,50%', '0,51% – 2,00%', '2,01% – 4,00%', '> 4,00%']
    },
    {
      code: 'C5',
      name: 'Biaya Transfer Antarbank',
      shortName: 'Biaya Transfer',
      type: 'Cost',
      unit: 'Skala 1–4',
      definition: 'Efisiensi biaya transfer ke bank lain berdasarkan tarif BI-FAST dan ketersediaan kuota gratis transfer per bulan.',
      excelNote: 'Tarif BI-FAST / kuota bebas biaya transfer antarbank per bulan sesuai RIPLAY. Skala 1 (paling hemat) s.d. 4.',
      role: 'Menguntungkan bank dengan kuota gratis BI-FAST ≥10x/bulan.',
      scales: ['Gratis (≥10x/bln)', 'Gratis (1–9x/bln)', 'BI-FAST Rp2.500', '> Rp2.500', '(Skala 1–4)']
    },
    {
      code: 'C6',
      name: 'Fitur & Aksesibilitas Transaksi',
      shortName: 'Fitur & Akses',
      type: 'Benefit',
      unit: 'Skala 1–5',
      definition: 'Kelengkapan layanan mobile banking, pembayaran QRIS, ketersediaan kartu debit fisik, serta kemudahan setor/tarik tunai ATM/cabang.',
      excelNote: 'Kelengkapan QRIS, kartu debit fisik, setor/tarik tunai ATM/cabang sesuai RIPLAY. Skala 1 (terbatas) s.d. 5 (sangat lengkap).',
      role: 'Pembeda utama antar bank digital (punya kartu/ATM vs app-only).',
      scales: ['Sangat Terbatas', 'Dasar (Transfer)', 'Cukup (QRIS + Tf)', 'Lengkap (QRIS + ATM)', 'Sangat Lengkap']
    }
  ],

  saatyScale: [
    { value: '1', label: 'Sama penting', desc: 'Kedua kriteria sama pentingnya' },
    { value: '3', label: 'Sedikit lebih penting', desc: 'Kriteria A sedikit lebih penting dari B' },
    { value: '5', label: 'Lebih penting', desc: 'Kriteria A jelas lebih penting dari B' },
    { value: '7', label: 'Sangat lebih penting', desc: 'Kriteria A sangat dominan dari B' },
    { value: '9', label: 'Mutlak lebih penting', desc: 'Kriteria A mutlak lebih penting dari B' },
    { value: '2, 4, 6, 8', label: 'Nilai antara', desc: 'Kompromi di antara dua nilai berdekatan' },
    { value: '1/3, 1/5, dst.', label: 'Nilai kebalikan', desc: 'Jika kriteria B lebih penting dari A' }
  ],

  randomIndexTable: [
    { n: 1, ri: 0.00, note: '' },
    { n: 2, ri: 0.00, note: '' },
    { n: 3, ri: 0.58, note: '' },
    { n: 4, ri: 0.90, note: '' },
    { n: 5, ri: 1.12, note: '' },
    { n: 6, ri: 1.24, note: 'Dipakai (n = 6)' },
    { n: 7, ri: 1.32, note: '' }
  ],

  ahpPairs: [
    { no: 1, i: 0, j: 1, a: 'C1', b: 'C2' },
    { no: 2, i: 0, j: 2, a: 'C1', b: 'C3' },
    { no: 3, i: 0, j: 3, a: 'C1', b: 'C4' },
    { no: 4, i: 0, j: 4, a: 'C1', b: 'C5' },
    { no: 5, i: 0, j: 5, a: 'C1', b: 'C6' },
    { no: 6, i: 1, j: 2, a: 'C2', b: 'C3' },
    { no: 7, i: 1, j: 3, a: 'C2', b: 'C4' },
    { no: 8, i: 1, j: 4, a: 'C2', b: 'C5' },
    { no: 9, i: 1, j: 5, a: 'C2', b: 'C6' },
    { no: 10, i: 2, j: 3, a: 'C3', b: 'C4' },
    { no: 11, i: 2, j: 4, a: 'C3', b: 'C5' },
    { no: 12, i: 2, j: 5, a: 'C3', b: 'C6' },
    { no: 13, i: 3, j: 4, a: 'C4', b: 'C5' },
    { no: 14, i: 3, j: 5, a: 'C4', b: 'C6' },
    { no: 15, i: 4, j: 5, a: 'C5', b: 'C6' }
  ],

  // 15 pairs x 5 respondents — exact values from Excel sheet 2_Wawancara_AHP
  // Note: Resp. 1 alone reproduces the PDF draft (1 respondent simulation)
  defaultAhpResponses: [
    [5, 4, 5, 6, 5],
    [4, 4, 5, 3, 4],
    [7, 6, 7, 7, 8],
    [2, 2, 3, 2, 2],
    [2, 3, 2, 2, 3],
    [0.5, 1, 0.5, 1, 0.5],
    [2, 2, 3, 2, 2],
    [1 / 3, 1 / 3, 0.25, 1 / 3, 1 / 3],
    [1 / 3, 1 / 3, 1 / 3, 0.25, 1 / 3],
    [3, 2, 3, 3, 2],
    [0.5, 1 / 3, 0.5, 0.5, 1 / 3],
    [0.5, 0.5, 1 / 3, 0.5, 0.5],
    [0.2, 0.25, 0.2, 0.2, 0.25],
    [0.25, 0.2, 0.25, 0.2, 0.25],
    [1, 1, 2, 1, 1]
  ],

  defaultRespondents: [
    { id: 'Resp. 1', name: '[DUMMY] Responden Mahasiswa 1', prodi: 'Sistem Informasi (Dummy)', date: '2026-12-09', bank: 'Simulasi Sementara', status: 'BELUM ADA (Ganti Asli + Foto)' },
    { id: 'Resp. 2', name: '[DUMMY] Responden Mahasiswa 2', prodi: 'Sistem Informasi (Dummy)', date: '2026-12-09', bank: 'Simulasi Sementara', status: 'BELUM ADA (Ganti Asli + Foto)' },
    { id: 'Resp. 3', name: '[DUMMY] Responden Mahasiswa 3', prodi: 'Sistem Informasi (Dummy)', date: '2026-12-09', bank: 'Simulasi Sementara', status: 'BELUM ADA (Ganti Asli + Foto)' },
    { id: 'Resp. 4', name: '[DUMMY] Responden Mahasiswa 4', prodi: 'Sistem Informasi (Dummy)', date: '2026-12-09', bank: 'Simulasi Sementara', status: 'BELUM ADA (Ganti Asli + Foto)' },
    { id: 'Resp. 5', name: '[DUMMY] Responden Mahasiswa 5', prodi: 'Sistem Informasi (Dummy)', date: '2026-12-09', bank: 'Simulasi Sementara', status: 'BELUM ADA (Ganti Asli + Foto)' }
  ],

  // 30 Bank Products (A1–A30) — exact values & citations from Excel sheet 4_Data_RIPLAY
  defaultBanks: [
    { code: 'A1', jenis: 'Konvensional', bank: 'BCA', produk: 'Tahapan Xpresi', c1: 10000, c2: 50000, c3: 10000, c4: 0.03, c5: 3, c6: 4, tgl: '2026-12-09', sumber: 'RIPLAY Tahapan Xpresi BCA (9 Jan 2026) - bca.co.id' },
    { code: 'A2', jenis: 'Konvensional', bank: 'BCA', produk: 'Tahapan BCA', c1: 14000, c2: 500000, c3: 50000, c4: 0.01, c5: 3, c6: 4, tgl: '2026-12-09', sumber: 'RIPLAY Tahapan BCA Paspor Blue GPN (12 Nov 2025) - bca.co.id' },
    { code: 'A3', jenis: 'Konvensional', bank: 'BRI', produk: 'Tabungan BritAma Rencana', c1: 0, c2: 100000, c3: 1000000, c4: 2.00, c5: 4, c6: 2, tgl: '2026-12-09', sumber: 'RIPLAY Personal BRI BritAma Rencana - bri.co.id' },
    { code: 'A4', jenis: 'Konvensional', bank: 'BRI', produk: 'Tabungan Simpedes Reguler', c1: 6500, c2: 50000, c3: 25000, c4: 0.00, c5: 3, c6: 4, tgl: '2026-12-09', sumber: 'RIPLAY Umum BRI Simpedes Reguler - bri.co.id' },
    { code: 'A5', jenis: 'Konvensional', bank: 'BNI', produk: 'BNI Taplus', c1: 11000, c2: 250000, c3: 150000, c4: 0.10, c5: 4, c6: 4, tgl: '2026-12-09', sumber: 'RIPLAY Umum BNI Taplus (Nov 2023, Non-Jabodetabek) - bni.co.id' },
    { code: 'A6', jenis: 'Konvensional', bank: 'Bank Mandiri', produk: 'Mandiri Tabungan NOW', c1: 6000, c2: 100000, c3: 25000, c4: 0.00, c5: 3, c6: 4, tgl: '2026-12-09', sumber: 'RIPLAY Umum Mandiri Tabungan NOW - bankmandiri.co.id' },
    { code: 'A7', jenis: 'Konvensional', bank: 'Bank Mandiri', produk: 'Mandiri Tabungan Rupiah', c1: 13000, c2: 500000, c3: 100000, c4: 0.00, c5: 3, c6: 4, tgl: '2026-12-09', sumber: 'RIPLAY Umum Mandiri Tabungan Rupiah - bankmandiri.co.id' },
    { code: 'A8', jenis: 'Konvensional', bank: 'CIMB Niaga', produk: 'OCTO Savers', c1: 0, c2: 100000, c3: 50000, c4: 0.00, c5: 1, c6: 4, tgl: '2026-12-09', sumber: 'RIPLAY Personal OCTO Savers (Kartu Digital, 1 Okt 2025) - cimbniaga.co.id' },
    { code: 'A9', jenis: 'Konvensional', bank: 'Permata Bank', produk: 'PermataME', c1: 0, c2: 0, c3: 0, c4: 0.00, c5: 1, c6: 5, tgl: '2026-12-09', sumber: 'RIPLAY Umum PermataME (Online Onboarding) - permatabank.com' },
    { code: 'A10', jenis: 'Digital', bank: 'SeaBank', produk: 'Tabungan SeaBank', c1: 0, c2: 0, c3: 0, c4: 2.50, c5: 1, c6: 3, tgl: '2026-12-09', sumber: 'RIPLAY Umum Tabungan Digital SeaBank (12 Okt 2026) - seabank.co.id' },
    { code: 'A11', jenis: 'Syariah', bank: 'Bank Aladin Syariah', produk: 'Tabungan Ala Dompet', c1: 0, c2: 0, c3: 1000, c4: 0.60, c5: 2, c6: 4, tgl: '2026-12-09', sumber: 'RIPLAY Ala Dompet (4 Mar 2025; Nisbah 6% x ERG 10%) - aladinbank.id' },
    { code: 'A12', jenis: 'Konvensional', bank: 'Hibank', produk: 'TabunganKu', c1: 0, c2: 20000, c3: 20000, c4: 1.00, c5: 4, c6: 1, tgl: '2026-12-09', sumber: 'RIPLAY Umum TabunganKu Hibank (25 Mei 2026) - hibank.co.id' },
    { code: 'A13', jenis: 'Konvensional', bank: 'BNI', produk: 'BNI Taplus Muda', c1: 5000, c2: 100000, c3: 0, c4: 0.25, c5: 4, c6: 4, tgl: '2026-12-09', sumber: 'RIPLAY Umum BNI Taplus Muda (25 Mar 2026; tier ≥1 Jt–10 Jt) - bni.co.id' },
    { code: 'A14', jenis: 'Syariah', bank: 'BSI', produk: 'BSI Easy Wadiah', c1: 0, c2: 100000, c3: 50000, c4: 0.00, c5: 4, c6: 4, tgl: '2026-12-09', sumber: 'RIPLAY Personal BSI Tabungan Easy Wadiah (12 Mei 2026) - bankbsi.co.id' },
    { code: 'A15', jenis: 'Syariah', bank: 'BSI', produk: 'BSI Easy Mudharabah', c1: 10000, c2: 100000, c3: 50000, c4: 0.09, c5: 4, c6: 4, tgl: '2026-12-09', sumber: 'RIPLAY Umum BSI Easy Mudharabah (Simulasi ER 0,0899%, Nisbah 1%) - bankbsi.co.id' },
    { code: 'A16', jenis: 'Konvensional', bank: 'Bank Danamon', produk: 'Danamon Save (D-Save)', c1: 0, c2: 0, c3: 0, c4: 0.10, c5: 2, c6: 5, tgl: '2026-12-09', sumber: 'RIPLAY Umum Danamon Save (1 Sep 2026; tier ≥500rb) - bdi.co.id' },
    { code: 'A17', jenis: 'Konvensional', bank: 'OCBC', produk: 'Tabungan Nyala', c1: 10000, c2: 200000, c3: 1000000, c4: 0.00, c5: 1, c6: 5, tgl: '2026-12-09', sumber: 'RIPLAY Layanan Nyala (Ver.2026-07) + Ketentuan Tanda 360 Plus Digital - ocbc.id' },
    { code: 'A18', jenis: 'Syariah', bank: 'Bank Jago Syariah', produk: 'Aplikasi Jago Syariah (Kantong Nabung/Bayar)', c1: 0, c2: 0, c3: 0, c4: 0.00, c5: 1, c6: 5, tgl: '2026-12-09', sumber: 'RIPLAY Umum Aplikasi Jago Syariah (29 Mei 2026) + Manfaat Akun Jagoan - jago.com' },
    { code: 'A19', jenis: 'Digital', bank: 'Bank Neo Commerce', produk: 'Tabungan NOW', c1: 0, c2: 0, c3: 0, c4: 4.00, c5: 1, c6: 3, tgl: '2026-12-09', sumber: 'RIPLAY Personal Tabungan NOW (Jul 2026) - bankneocommerce.co.id' },
    { code: 'A20', jenis: 'Digital', bank: 'Bank Jago', produk: 'Kantong Jago (Nabung/Bayar)', c1: 0, c2: 0, c3: 0, c4: 0.50, c5: 2, c6: 5, tgl: '2026-12-09', sumber: 'RIPLAY Personal Kantong Jago (17 Nov 2026; Kantong Utama 0,5%) - jago.com' },
    { code: 'A21', jenis: 'Syariah', bank: 'BTN', produk: 'Tabungan BTN Batara iB', c1: 5000, c2: 100000, c3: 100000, c4: 0.00, c5: 3, c6: 4, tgl: '2026-12-09', sumber: 'RIPLAY Umum Tabungan BTN Batara iB (Jan 2024; Wadiah) - btn.co.id' },
    { code: 'A22', jenis: 'Digital', bank: 'Superbank', produk: 'Tabungan Utama', c1: 0, c2: 0, c3: 0, c4: 5.00, c5: 1, c6: 3, tgl: '2026-12-09', sumber: 'RIPLAY Umum Superbank Tabungan Digital (14 Sep 2026; gratis 200x/bln) - superbank.id' },
    { code: 'A23', jenis: 'Digital', bank: 'BCA Digital (blu)', produk: 'bluAccount', c1: 0, c2: 0, c3: 1000, c4: 0.50, c5: 1, c6: 5, tgl: '2026-12-09', sumber: 'RIPLAY bluAccount v2 + blubybcadigital.id/info/fees-rates (bluNewbie 10x BI-FAST)' },
    { code: 'A24', jenis: 'Digital', bank: 'SMBC Indonesia (Jenius)', produk: 'Tabungan Jenius', c1: 10000, c2: 0, c3: 0, c4: 0.00, c5: 1, c6: 5, tgl: '2026-12-09', sumber: 'RIPLAY Tabungan Jenius v7.0 (14 Sep 2026) + jenius.com/rates-and-limits (Feesible 10rb; Green Club BI-FAST gratis)' },
    { code: 'A25', jenis: 'Digital', bank: 'Krom Bank Indonesia', produk: 'Kantong Tabungan', c1: 0, c2: 0, c3: 0, c4: 6.00, c5: 1, c6: 3, tgl: '2026-12-09', sumber: 'RIPLAY Umum Kantong Tabungan Krom Bank (9 Jul 2026; bunga 6%, gratis transfer 100x/bln)' },
    { code: 'A26', jenis: 'Konvensional', bank: 'Bank Mandiri', produk: 'Mandiri TabunganKU', c1: 0, c2: 20000, c3: 20000, c4: 0.01, c5: 4, c6: 2, tgl: '2026-12-09', sumber: 'RIPLAY Mandiri TabunganKU (bunga simulasi 0,01%, Livin hanya inquiry saldo)' },
    { code: 'A27', jenis: 'Syariah', bank: 'Bank Jatim', produk: 'Tabungan Santri', c1: 1500, c2: 5000, c3: 5000, c4: 0.00, c5: 3, c6: 4, tgl: '2026-12-09', sumber: 'RIPLAY Tabungan Santri Bank Jatim (19 Jan 2026; Akad Wadiah, admin kartu ATM Rp1.500/bln)' },
    { code: 'A28', jenis: 'Syariah', bank: 'Maybank Indonesia', produk: 'Maybank Tabungan U iB', c1: 0, c2: 50000, c3: 50000, c4: 0.00, c5: 2, c6: 5, tgl: '2026-12-09', sumber: 'RIPLAY Umum Maybank Tabungan U iB (Feb 2024; Akad Mudharabah, gratis transfer 10x bersyarat saldo ≥500rb) - maybank.co.id' },
    { code: 'A29', jenis: 'Digital', bank: 'LINE Bank (Hana Bank)', produk: 'Tabungan LINE Bank', c1: 0, c2: 0, c3: 1000, c4: 0.00, c5: 1, c6: 5, tgl: '2026-12-09', sumber: 'RIPLAY Umum Tabungan LINE Bank (bunga <1jt 0%, ≥1jt 0,50%; gratis BI-FAST 1.000x/bln) - linebank.co.id' },
    { code: 'A30', jenis: 'Konvensional', bank: 'BRI', produk: 'Tabungan BritAma Umum', c1: 12000, c2: 250000, c3: 50000, c4: 0.00, c5: 3, c6: 4, tgl: '2026-12-09', sumber: 'RIPLAY Umum BRI Tabungan BritAma Umum (admin Rp12rb + kartu mulai Rp3,5rb; bunga 0% <50jt) - bri.co.id' }
  ],

  sensitivityPresets: [
    { id: 'base', label: 'Baseline (AHP)', shortLabel: 'Baseline', targetIdx: null, value: null, desc: 'Bobot prioritas asli hasil perhitungan AHP saat ini.' },
    { id: 's1', label: 'Skenario 1 — Uji C1 = 0,25', shortLabel: 'S1 (C1=0,25)', targetIdx: 0, value: 0.25, desc: 'Menurunkan bobot Biaya Admin Bulanan (C1) menjadi 25,00%.' },
    { id: 's2', label: 'Skenario 2 — Uji C4 = 0,35', shortLabel: 'S2 (C4=0,35)', targetIdx: 3, value: 0.35, desc: 'Menaikkan drastis bobot Suku Bunga / Bagi Hasil (C4) menjadi 35,00%.' },
    { id: 's3', label: 'Skenario 3 — Uji C6 = 0,35', shortLabel: 'S3 (C6=0,35)', targetIdx: 5, value: 0.35, desc: 'Menaikkan bobot Fitur & Aksesibilitas (C6) menjadi 35,00%.' }
  ],

  appModules: [
    {
      code: '3.2.1',
      title: 'Menu Utama (Dashboard)',
      target: '#sampul',
      badge: 'Ringkasan',
      placeholder: 'Tab Menu Utama — KPI Cards, Peringkat #1, & Grafik Ringkasan',
      desc: 'Ringkasan 30 alternatif, 6 kriteria, status validitas CR, rekomendasi #1, serta grafik perbandingan visual.'
    },
    {
      code: '3.2.2',
      title: 'Data Kriteria & 30 RIPLAY',
      target: '#sec-1-3',
      badge: 'CRUD & Filter',
      placeholder: 'Tab Data RIPLAY (30) — Filter, Pencarian, & Modal Edit',
      desc: 'Daftar definisi 6 kriteria, skala 1–5, tabel 30 bank dengan filter jenis bank, dan formulir tambah/edit alternatif.'
    },
    {
      code: '3.2.3',
      title: 'Menu Perhitungan AHP',
      target: '#sec-2-1',
      badge: 'Matriks 6×6',
      placeholder: 'Tab Perhitungan AHP — Input 5 Responden, Matriks, & Uji CR',
      desc: 'Input 15 pasangan Saaty untuk 1–5 responden, Geometric Mean, matriks pairwise/normalisasi, dan indikator CR ≤ 0,10.'
    },
    {
      code: '3.2.4',
      title: 'Menu Perhitungan SAW',
      target: '#sec-2-3',
      badge: 'X · R · W×R',
      placeholder: 'Tab Perhitungan SAW — Tahap 1 (X), Tahap 2 (R), & Tahap 3 (W×R)',
      desc: 'Penelusuran transparan ketiga tahap SAW untuk 30 alternatif lengkap dengan tombol unduh CSV.'
    },
    {
      code: '3.2.5',
      title: 'Evaluasi & Sensitivitas',
      target: '#sec-4-3',
      badge: 'Simulator',
      placeholder: 'Tab Evaluasi & Sensitivitas — Slider Bobot & Tabel Δ Rank',
      desc: 'Dashboard evaluasi Poin E.1–E.4 beserta simulasi pergeseran bobot kriteria dan status stabilitas model.'
    }
  ],

  references: [
    'Saaty, T. L. (1980). The Analytic Hierarchy Process: Planning, Priority Setting, Resource Allocation. New York: McGraw-Hill.',
    'Saaty, T. L. (2008). Decision making with the analytic hierarchy process. International Journal of Services Sciences, 1(1), 83–98.',
    'Fishburn, P. C. (1967). Additive Utilities with Incomplete Product Sets: Application to Priorities and Assignments. Operations Research, 15(3), 537–542.',
    'MacCrimmon, K. R. (1968). Decisionmaking among Multiple-Attribute Alternatives: A Survey and Consolidated Approach. RAND Memorandum, RM-4823-ARPA.',
    'Kusumadewi, S., Hartati, S., Harjoko, A., & Wardoyo, R. (2006). Fuzzy Multi-Attribute Decision Making (FUZZY MADM). Yogyakarta: Graha Ilmu.',
    'Otoritas Jasa Keuangan (OJK). (2023). Peraturan OJK Nomor 22 Tahun 2023 tentang Pelindungan Konsumen dan Masyarakat di Sektor Jasa Keuangan (Ketentuan Ringkasan Informasi Produk dan Layanan / RIPLAY). Jakarta: OJK.',
    'Bank Indonesia. (2021). Kebijakan Sistem Pembayaran Ritel Nasional: BI-FAST dan Quick Response Code Indonesian Standard (QRIS). Jakarta: Bank Indonesia.',
    'Dokumen Ringkasan Informasi Produk dan Layanan (RIPLAY) Resmi 21 Bank di Indonesia (30 Produk Tabungan): bca.co.id, bri.co.id, bni.co.id, bankmandiri.co.id, cimbniaga.co.id, permatabank.com, seabank.co.id, aladinbank.id, hibank.co.id, bankbsi.co.id, bdi.co.id, ocbc.id, jago.com, bankneocommerce.co.id, btn.co.id, superbank.id, blubybcadigital.id, jenius.com, krom.id, bankjatim.co.id, maybank.co.id, dan linebank.co.id. Diakses 9 Desember 2026.'
  ],

  saatyOptions: [
    { val: 1 / 9, label: '1/9 (0,111)' },
    { val: 1 / 8, label: '1/8 (0,125)' },
    { val: 1 / 7, label: '1/7 (0,143)' },
    { val: 1 / 6, label: '1/6 (0,167)' },
    { val: 1 / 5, label: '1/5 (0,200)' },
    { val: 1 / 4, label: '1/4 (0,250)' },
    { val: 1 / 3, label: '1/3 (0,333)' },
    { val: 0.5, label: '1/2 (0,500)' },
    { val: 1, label: '1 (Sama)' },
    { val: 2, label: '2' },
    { val: 3, label: '3' },
    { val: 4, label: '4' },
    { val: 5, label: '5' },
    { val: 6, label: '6' },
    { val: 7, label: '7' },
    { val: 8, label: '8' },
    { val: 9, label: '9' }
  ]
};
