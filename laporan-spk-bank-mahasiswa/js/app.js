/* ==========================================================================
   APP.JS — Kontroler Utama Laporan Web & Aplikasi SPK Interaktif
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'spk_bank_mahasiswa_state_v1';
  const SCREENSHOT_KEY = 'spk_bank_mahasiswa_shots_v1';
  const D = window.SPK_DATA;
  const E = window.SPK_ENGINE;
  const I = window.SPK_ICONS;
  const C = window.SPK_CHARTS;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function esc(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.banks) && Array.isArray(parsed.ahpResponses)) {
          return {
            mode: parsed.mode === 'pdf' ? 'pdf' : 'excel',
            banks: parsed.banks,
            ahpResponses: parsed.ahpResponses,
            respondents: Array.isArray(parsed.respondents) ? parsed.respondents : clone(D.defaultRespondents),
            dirty: Boolean(parsed.dirty)
          };
        }
      }
    } catch (_) {}
    return {
      mode: 'excel',
      banks: clone(D.defaultBanks),
      ahpResponses: clone(D.defaultAhpResponses),
      respondents: clone(D.defaultRespondents),
      dirty: false
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        mode: state.mode,
        banks: state.banks,
        ahpResponses: state.ahpResponses,
        respondents: state.respondents,
        dirty: state.dirty
      }));
    } catch (_) {}
  }

  function loadShots() {
    try {
      return JSON.parse(localStorage.getItem(SCREENSHOT_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  function saveShots(shots) {
    try {
      localStorage.setItem(SCREENSHOT_KEY, JSON.stringify(shots));
    } catch (_) {}
  }

  const state = Object.assign(loadState(), {
    search: '',
    filterJenis: 'Semua',
    sawTab: 'stage3',
    sawSort: 'rank',
    simPreset: 'base',
    simTargetIdx: null,
    simTargetVal: null,
    shots: loadShots(),
    pendingShotCode: null,
    detailIndex: -1
  });

  let ahp = null;
  let saw = null;
  let sensAll = null;
  let simActive = null;
  let toastTimer = null;

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  function jenisBadge(jenis) {
    if (jenis === 'Digital') return '<span class="badge badge-blue">Digital</span>';
    if (jenis === 'Syariah') return '<span class="badge badge-emerald">Syariah</span>';
    return '<span class="badge badge-slate">Konvensional</span>';
  }

  function jenisColor(jenis) {
    if (jenis === 'Digital') return '#2563EB';
    if (jenis === 'Syariah') return '#059669';
    return '#64748B';
  }

  function rankBadge(rank) {
    if (rank === 1) return '<span class="badge badge-gold">#1</span>';
    if (rank <= 3) return `<span class="badge badge-blue">#${rank}</span>`;
    if (rank <= 10) return `<span class="badge badge-slate">#${rank}</span>`;
    return `<span class="mono text-subtle">#${rank}</span>`;
  }

  function deltaHtml(d) {
    if (d > 0) return `<span class="delta-up">+${d}</span>`;
    if (d < 0) return `<span class="delta-down">${d}</span>`;
    return '<span class="delta-zero">0</span>';
  }

  function stabilityBadge(st) {
    const map = { emerald: 'badge-emerald', blue: 'badge-blue', amber: 'badge-amber', rose: 'badge-rose', neutral: 'badge-slate' };
    return `<span class="badge ${map[st.tone] || 'badge-slate'}">${esc(st.label)}</span>`;
  }

  /* ---------- Static Chrome & Icons ---------- */
  function initIcons() {
    document.getElementById('sidebar-crest').innerHTML = I.upnCrest(36);
    document.getElementById('mobile-crest').innerHTML = I.upnCrest(26);
    document.getElementById('cover-crest').innerHTML = I.upnCrest(96);
    document.getElementById('btn-open-sidebar').innerHTML = I.menu;
    document.getElementById('btn-close-sidebar').innerHTML = I.x;
    document.getElementById('btn-close-detail').innerHTML = I.x;
    document.getElementById('btn-close-bank').innerHTML = I.x;
    document.getElementById('btn-mobile-print').innerHTML = I.print + '<span>PDF</span>';
    document.getElementById('btn-print').innerHTML = I.print + '<span>Cetak / PDF</span>';
    document.getElementById('btn-export-all').innerHTML = I.download + '<span>CSV Hasil</span>';
    document.getElementById('btn-reset-all').innerHTML = I.rotate + '<span>Reset</span>';
    document.getElementById('btn-add-bank').innerHTML = I.plus + '<span>Tambah Bank</span>';
    document.getElementById('btn-csv-riplay').innerHTML = I.download + '<span>Unduh CSV</span>';
    document.getElementById('btn-csv-saw').innerHTML = I.download + '<span>Unduh CSV SAW</span>';
    document.getElementById('btn-csv-sens').innerHTML = I.download + '<span>Unduh CSV</span>';

    document.querySelectorAll('.ico-book').forEach(function (el) { el.innerHTML = I.book; });
    document.querySelectorAll('.ico-layers').forEach(function (el) { el.innerHTML = I.layers; });
    document.querySelectorAll('.ico-calc').forEach(function (el) { el.innerHTML = I.calc; });
    document.querySelectorAll('.ico-layout').forEach(function (el) { el.innerHTML = I.layout; });
    document.querySelectorAll('.ico-chart').forEach(function (el) { el.innerHTML = I.chart; });
    document.querySelectorAll('.ico-check, .ico-check-sm').forEach(function (el) { el.innerHTML = I.checkCircle; });
    document.querySelectorAll('.ico-file').forEach(function (el) { el.innerHTML = I.fileText; });
    document.querySelectorAll('.ico-search').forEach(function (el) { el.innerHTML = I.search; });
    document.querySelectorAll('.ico-arrow').forEach(function (el) { el.innerHTML = I.arrowRight; });
    document.querySelectorAll('.ico-alert-info').forEach(function (el) { el.innerHTML = I.alert; });

    // Static reference tables
    document.getElementById('tbl-scales').innerHTML = D.criteria.map(function (c) {
      return `<tr>
        <td class="mono fw-700">${c.code}</td>
        <td><strong>${esc(c.shortName)}</strong> <span class="text-subtle">(${c.type})</span></td>
        ${c.scales.map(function (s) { return `<td>${esc(s)}</td>`; }).join('')}
      </tr>`;
    }).join('');

    document.getElementById('tbl-saaty').innerHTML = D.saatyScale.map(function (s) {
      return `<tr>
        <td class="mono fw-700 text-center">${esc(s.value)}</td>
        <td class="fw-600">${esc(s.label)}</td>
        <td class="text-muted">${esc(s.desc)}</td>
      </tr>`;
    }).join('');

    document.getElementById('tbl-ri').innerHTML = D.randomIndexTable.map(function (r) {
      const cls = r.n === 6 ? 'row-total' : '';
      return `<tr class="${cls}">
        <td class="mono text-center">${r.n}</td>
        <td class="mono text-right">${E.fmt(r.ri, 2)}</td>
        <td>${r.note ? `<span class="badge badge-blue">${esc(r.note)}</span>` : '<span class="text-subtle">—</span>'}</td>
      </tr>`;
    }).join('');

    document.getElementById('list-references').innerHTML = D.references.map(function (ref) {
      return `<li>${esc(ref)}</li>`;
    }).join('');
  }

  /* ---------- Recompute All ---------- */
  function recompute() {
    ahp = E.computeAHP(state.ahpResponses, state.mode);
    saw = E.computeSAW(state.banks, ahp.weights);
    sensAll = E.computeAllSensitivity(saw, ahp.weights);
    updateSimActive();
  }

  function updateSimActive() {
    if (state.simPreset === 'base') {
      simActive = sensAll.base;
    } else if (state.simPreset === 's1') {
      simActive = sensAll.s1;
    } else if (state.simPreset === 's2') {
      simActive = sensAll.s2;
    } else if (state.simPreset === 's3') {
      simActive = sensAll.s3;
    } else if (state.simTargetIdx !== null && state.simTargetVal !== null) {
      const w = E.adjustWeights(ahp.weights, state.simTargetIdx, state.simTargetVal);
      simActive = E.evalScenarioWithWeights(saw, w);
    } else {
      simActive = sensAll.base;
    }
  }

  /* ---------- Render Sections ---------- */
  function renderModeUI() {
    const isExcel = state.mode === 'excel';
    document.getElementById('mode-excel').classList.toggle('active', isExcel);
    document.getElementById('mode-excel').setAttribute('aria-selected', String(isExcel));
    document.getElementById('mode-pdf').classList.toggle('active', !isExcel);
    document.getElementById('mode-pdf').setAttribute('aria-selected', String(!isExcel));

    document.getElementById('mode-hint').textContent = isExcel
      ? `Menggunakan Geometric Mean 5 responden dari workbook Excel (CR = ${E.fmt(ahp.cr, 4)}).`
      : `Menggunakan 1 responden (Resp. 1) sesuai draf laporan PDF (CR = ${E.fmt(ahp.cr, 4)}).`;

    const badge = document.getElementById('sidebar-cr-badge');
    badge.className = 'badge ' + (ahp.isValid ? 'badge-emerald' : 'badge-rose');
    badge.textContent = ahp.isValid ? `CR ${E.fmt(ahp.cr, 4)}` : `CR ${E.fmt(ahp.cr, 4)}!`;

    document.getElementById('dirty-bar').classList.toggle('show', state.dirty);

    document.getElementById('bab2-mode-badge').textContent = isExcel
      ? 'Mode: Excel (5 Responden — GeoMean)'
      : 'Mode: Draf PDF (1 Responden — Resp. 1)';

    const callout = document.getElementById('ahp-mode-callout');
    callout.innerHTML = I.alert + (isExcel
      ? `<div><strong>Catatan Sinkronisasi Data:</strong> Mode aktif saat ini adalah <strong>Workbook Excel (5 Responden — Geometric Mean)</strong> dengan <span class="mono">CR = ${E.fmt(ahp.cr, 4)}</span>. Data responden di Excel masih berlabel <em>[DUMMY]</em> sementara dan dapat langsung disunting di bawah. Untuk mencocokkan angka dengan naskah PDF (1 responden simulasi), beralih ke <strong>Draf PDF (1 Resp.)</strong> pada sidebar kiri.</div>`
      : `<div><strong>Mode Verifikasi Draf PDF:</strong> Saat ini aktif <strong>1 Responden (Resp. 1)</strong> dengan <span class="mono">CR = ${E.fmt(ahp.cr, 4)}</span> agar cocok dengan tabel pada naskah PDF. Kolom Resp. 2–5 dinonaktifkan sementara; beralih ke <strong>Excel (5 Resp.)</strong> di sidebar untuk mengaktifkan agregasi Geometric Mean 5 responden.</div>`);
  }

  function renderKPIs() {
    const total = state.banks.length;
    const conv = state.banks.filter(function (b) { return b.jenis === 'Konvensional'; }).length;
    const sya = state.banks.filter(function (b) { return b.jenis === 'Syariah'; }).length;
    const dig = state.banks.filter(function (b) { return b.jenis === 'Digital'; }).length;

    const tops = saw.sorted.filter(function (it) { return it.rank === 1; });
    const topLabel = tops.map(function (it) { return it.bank.produk.replace(/\s*\(.*\)/, ''); }).join(' & ');
    const topVi = tops[0] ? E.fmt(tops[0].vi, 4) : '—';
    const topCodes = tops.map(function (it) { return it.bank.code; }).join(', ');

    document.getElementById('kpi-grid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Total Alternatif RIPLAY</div>
        <div class="kpi-value num">${total} Produk</div>
        <div class="kpi-sub">${conv} Konv. &middot; ${sya} Syariah &middot; ${dig} Digital</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Kriteria Evaluasi</div>
        <div class="kpi-value num">6 Kriteria</div>
        <div class="kpi-sub">4 Cost (C1–C3, C5) &middot; 2 Benefit (C4, C6)</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Consistency Ratio (AHP)</div>
        <div class="kpi-value num">${E.fmt(ahp.cr, 4)}</div>
        <div class="kpi-sub">${ahp.isValid ? '<span class="badge badge-emerald">KONSISTEN (&le; 0,10)</span>' : '<span class="badge badge-rose">TIDAK KONSISTEN (&gt; 0,10)</span>'}</div>
      </div>
      <div class="kpi-card highlight">
        <div class="kpi-label">Rekomendasi Peringkat #1 ${tops.length > 1 ? '(Bersama)' : ''}</div>
        <div class="kpi-value">${esc(topLabel)}</div>
        <div class="kpi-sub"><span class="badge badge-gold">${esc(topCodes)}</span> Skor Vi = <strong class="mono">${topVi}</strong></div>
      </div>
    `;

    // Pillar cards in Bab 1.1
    const pctConv = total ? ((conv / total) * 100).toFixed(1).replace('.', ',') : '0';
    const pctSya = total ? ((sya / total) * 100).toFixed(1).replace('.', ',') : '0';
    const pctDig = total ? ((dig / total) * 100).toFixed(1).replace('.', ',') : '0';
    document.getElementById('pillar-grid').innerHTML = `
      <div class="pillar-card conv">
        <h4>Bank Konvensional <span class="badge badge-slate">${conv} (${pctConv}%)</span></h4>
        <p>Menawarkan keandalan infrastruktur fisik, jaringan ATM luas di sekitar kampus, dan kemudahan setor/tarik tunai, tetapi mayoritas produk regulernya mengenakan biaya administrasi bulanan Rp6.000–Rp14.000, setoran awal Rp50.000–Rp500.000, serta saldo minimum mengendap yang relatif besar.</p>
      </div>
      <div class="pillar-card dig">
        <h4>Bank Digital <span class="badge badge-blue">${dig} (${pctDig}%)</span></h4>
        <p>Menonjol melalui pembebasan biaya administrasi (Rp0), setoran awal Rp0, suku bunga kompetitif hingga 5%–6% p.a., dan kuota gratis transfer BI-FAST yang melimpah, tetapi sebagian produknya tidak menyediakan kartu debit fisik atau memiliki keterbatasan jaringan setor tunai.</p>
      </div>
      <div class="pillar-card sya">
        <h4>Bank Syariah <span class="badge badge-emerald">${sya} (${pctSya}%)</span></h4>
        <p>Memberikan alternatif transaksi bebas riba dengan akad <em>Wadiah</em> maupun <em>Mudharabah</em> serta biaya administrasi ringan pada produk tertentu, namun variasi kelengkapan fitur digital dan kuota gratis transfer antarbanknya berbeda-beda antar lembaga.</p>
      </div>
    `;

    document.getElementById('riplay-count-badge').textContent = `${total} / 30`;
    document.getElementById('riplay-intro').innerHTML = `Sebanyak <strong>${total} produk tabungan</strong> dihimpun langsung dari dokumen RIPLAY resmi yang dipublikasikan pada situs masing-masing bank per Desember 2026 (diakses 9 Desember 2026), mencakup <strong>${conv} bank konvensional (${pctConv}%)</strong>, <strong>${sya} bank syariah (${pctSya}%)</strong>, dan <strong>${dig} bank digital (${pctDig}%)</strong>.`;
  }

  function renderCriteriaTable() {
    document.getElementById('tbl-criteria').innerHTML = D.criteria.map(function (c, i) {
      const attrBadge = c.type === 'Cost'
        ? '<span class="badge badge-rose">Cost</span>'
        : '<span class="badge badge-emerald">Benefit</span>';
      return `<tr>
        <td class="mono fw-700">${c.code}</td>
        <td class="fw-600">${esc(c.name)}</td>
        <td>${attrBadge}</td>
        <td class="text-muted">${esc(c.unit)}</td>
        <td style="font-size:0.78rem;min-width:220px;">${esc(c.definition)}</td>
        <td class="mono text-right fw-700">${E.fmt(ahp.weights[i], 4)}</td>
        <td class="mono text-right">${E.fmtPct(ahp.weights[i], 2)}</td>
      </tr>`;
    }).join('');

    const sumW = ahp.weights.reduce(function (a, b) { return a + b; }, 0);
    document.getElementById('tbl-criteria-foot').innerHTML = `<tr>
      <td colspan="5">Total Bobot Prioritas AHP (wajib bernilai 1,0000 / 100%)</td>
      <td class="mono text-right">${E.fmt(sumW, 4)}</td>
      <td class="mono text-right">${E.fmtPct(sumW, 2)}</td>
    </tr>`;
  }

  function renderRiplay() {
    const counts = {
      Semua: state.banks.length,
      Konvensional: state.banks.filter(function (b) { return b.jenis === 'Konvensional'; }).length,
      Syariah: state.banks.filter(function (b) { return b.jenis === 'Syariah'; }).length,
      Digital: state.banks.filter(function (b) { return b.jenis === 'Digital'; }).length
    };

    document.getElementById('riplay-filters').innerHTML = ['Semua', 'Konvensional', 'Syariah', 'Digital'].map(function (f) {
      return `<button type="button" class="pill-btn ${state.filterJenis === f ? 'active' : ''}" data-filter="${f}">${f} (${counts[f]})</button>`;
    }).join('');

    const q = state.search.trim().toLowerCase();
    const filtered = state.banks
      .map(function (b, idx) { return { bank: b, idx: idx }; })
      .filter(function (item) {
        if (state.filterJenis !== 'Semua' && item.bank.jenis !== state.filterJenis) return false;
        if (!q) return true;
        const hay = `${item.bank.code} ${item.bank.bank} ${item.bank.produk} ${item.bank.jenis} ${item.bank.sumber}`.toLowerCase();
        return hay.includes(q);
      });

    if (filtered.length === 0) {
      document.getElementById('tbl-riplay').innerHTML = '<tr><td colspan="11" class="text-center text-subtle" style="padding:1.8rem;">Tidak ada produk bank yang cocok dengan filter pencarian.</td></tr>';
      return;
    }

    document.getElementById('tbl-riplay').innerHTML = filtered.map(function (item) {
      const b = item.bank;
      return `<tr class="clickable" data-detail-idx="${item.idx}">
        <td class="mono fw-700">${esc(b.code)}</td>
        <td>${jenisBadge(b.jenis)}</td>
        <td><strong>${esc(b.bank)}</strong><div class="text-muted" style="font-size:0.75rem;">${esc(b.produk)}</div></td>
        <td class="mono text-right">${E.fmtRp(b.c1)}</td>
        <td class="mono text-right">${E.fmtRp(b.c2)}</td>
        <td class="mono text-right">${E.fmtRp(b.c3)}</td>
        <td class="mono text-right">${E.fmtBunga(b.c4)}</td>
        <td class="mono text-center">${b.c5}</td>
        <td class="mono text-center">${b.c6}</td>
        <td class="source-cell">${esc(b.sumber || '—')}</td>
        <td class="text-center no-print" onclick="event.stopPropagation()">
          <button type="button" class="btn btn-ghost" data-edit-idx="${item.idx}" title="Edit">${I.edit}</button>
          <button type="button" class="btn btn-ghost btn-danger" data-del-idx="${item.idx}" title="Hapus">${I.trash}</button>
        </td>
      </tr>`;
    }).join('');
  }

  function renderAHP() {
    const isPdf = state.mode === 'pdf';
    document.getElementById('tbl-ahp-pairs').innerHTML = D.ahpPairs.map(function (p, pIdx) {
      const cA = D.criteria[p.i];
      const cB = D.criteria[p.j];
      const row = state.ahpResponses[pIdx];
      const gm = ahp.geoMeans[pIdx];
      const interp = Math.abs(gm - 1) < 0.001
        ? 'Sama penting'
        : gm > 1
          ? `${p.a} lebih penting dari ${p.b}`
          : `${p.b} lebih penting dari ${p.a}`;

      const selects = [0, 1, 2, 3, 4].map(function (rIdx) {
        const disabled = isPdf && rIdx > 0 ? 'disabled' : '';
        const val = row[rIdx];
        const opts = D.saatyOptions.map(function (o) {
          const sel = Math.abs(o.val - val) < 0.003 ? 'selected' : '';
          return `<option value="${o.val}" ${sel}>${o.label}</option>`;
        }).join('');
        return `<td class="cell-input"><select class="saaty-select" data-pair="${pIdx}" data-resp="${rIdx}" ${disabled} aria-label="${p.a} vs ${p.b} Resp ${rIdx + 1}">${opts}</select></td>`;
      }).join('');

      return `<tr>
        <td class="mono text-center">${p.no}</td>
        <td><strong>${p.a}</strong> <span class="text-subtle" style="font-size:0.74rem;">${esc(cA.shortName)}</span></td>
        <td class="text-center text-subtle">vs</td>
        <td><strong>${p.b}</strong> <span class="text-subtle" style="font-size:0.74rem;">${esc(cB.shortName)}</span></td>
        ${selects}
        <td class="mono text-right fw-700" style="background:var(--surface-tint);color:var(--navy-900);">${E.fmt(gm, 3)}</td>
        <td style="font-size:0.74rem;color:var(--ink-muted);">${esc(interp)}</td>
      </tr>`;
    }).join('');

    // Respondent log
    document.getElementById('tbl-respondents').innerHTML = state.respondents.map(function (r, idx) {
      return `<tr>
        <td class="mono fw-700">${esc(r.id)}</td>
        <td class="cell-input"><input class="inline-input" data-rlog="${idx}" data-field="name" value="${esc(r.name)}" /></td>
        <td class="cell-input"><input class="inline-input" data-rlog="${idx}" data-field="prodi" value="${esc(r.prodi)}" /></td>
        <td class="cell-input"><input class="inline-input" type="date" data-rlog="${idx}" data-field="date" value="${esc(r.date)}" /></td>
        <td class="cell-input"><input class="inline-input" data-rlog="${idx}" data-field="bank" value="${esc(r.bank)}" /></td>
        <td class="cell-input"><input class="inline-input" data-rlog="${idx}" data-field="status" value="${esc(r.status)}" /></td>
      </tr>`;
    }).join('');

    // Pairwise matrix 6x6
    document.getElementById('tbl-ahp-matrix').innerHTML = D.criteria.map(function (c, i) {
      const cells = ahp.matrix[i].map(function (v, j) {
        const cls = i === j ? 'cell-diag' : j > i ? 'cell-upper' : '';
        return `<td class="mono text-right ${cls}">${E.fmt(v, 3)}</td>`;
      }).join('');
      return `<tr><td class="mono fw-700">${c.code}</td><td class="fw-600">${esc(c.name)}</td>${cells}</tr>`;
    }).join('');

    document.getElementById('tbl-ahp-matrix-foot').innerHTML = `<tr>
      <td colspan="2">Jumlah Kolom</td>
      ${ahp.colSums.map(function (s) { return `<td class="mono text-right">${E.fmt(s, 3)}</td>`; }).join('')}
    </tr>`;

    // Normalized matrix
    document.getElementById('tbl-ahp-norm').innerHTML = D.criteria.map(function (c, i) {
      const cells = ahp.norm[i].map(function (v) {
        return `<td class="mono text-right">${E.fmt(v, 3)}</td>`;
      }).join('');
      return `<tr>
        <td class="mono fw-700">${c.code}</td>
        ${cells}
        <td class="mono text-right">${E.fmt(ahp.rowSums[i], 4)}</td>
        <td class="mono text-right fw-700" style="background:var(--surface-tint);color:var(--navy-900);">${E.fmt(ahp.weights[i], 4)}</td>
        <td class="text-center">${rankBadge(ahp.ranks[i])}</td>
      </tr>`;
    }).join('');

    document.getElementById('tbl-ahp-norm-foot').innerHTML = `<tr>
      <td>Total</td>
      ${Array(6).fill('<td class="mono text-right">1,000</td>').join('')}
      <td class="mono text-right">6,0000</td>
      <td class="mono text-right">1,0000</td>
      <td class="text-center">—</td>
    </tr>`;

    // Eigen
    document.getElementById('tbl-ahp-eigen').innerHTML = D.criteria.map(function (c, i) {
      return `<tr>
        <td class="mono fw-700">${c.code}</td>
        <td>${esc(c.shortName)}</td>
        <td class="mono text-right">${E.fmt(ahp.weights[i], 4)}</td>
        <td class="mono text-right">${E.fmt(ahp.aw[i], 4)}</td>
        <td class="mono text-right fw-600">${E.fmt(ahp.eigen[i], 4)}</td>
      </tr>`;
    }).join('');

    // CR summary
    document.getElementById('tbl-ahp-cr').innerHTML = `
      <tr><td class="fw-600">Jumlah Kriteria (n)</td><td class="mono text-subtle">—</td><td class="mono text-right fw-700">6</td><td class="text-muted">6 kriteria evaluasi</td></tr>
      <tr><td class="fw-600">Lambda Maksimum (&lambda;max)</td><td class="mono">(&Sigma; &lambda;i) / n</td><td class="mono text-right fw-700">${E.fmt(ahp.lambdaMax, 4)}</td><td class="text-muted">Mendekati ideal n = 6</td></tr>
      <tr><td class="fw-600">Consistency Index (CI)</td><td class="mono">(&lambda;max &minus; n)/(n &minus; 1)</td><td class="mono text-right fw-700">${E.fmt(ahp.ci, 4)}</td><td class="text-muted">Penyimpangan minimal</td></tr>
      <tr><td class="fw-600">Random Index (RI)</td><td class="mono">Tabel Saaty (n=6)</td><td class="mono text-right fw-700">1,2400</td><td class="text-muted">Konstanta baku</td></tr>
      <tr class="row-total"><td>Consistency Ratio (CR)</td><td class="mono">CI / RI</td><td class="mono text-right">${E.fmt(ahp.cr, 4)}</td><td>${ahp.isValid ? '<span class="badge badge-emerald">VALID</span>' : '<span class="badge badge-rose">REVISI</span>'}</td></tr>
    `;

    document.getElementById('cr-status-callout').innerHTML = ahp.isValid
      ? `<div class="callout callout-emerald">${I.checkCircle}<div><strong>KONSISTEN / VALID (CR = ${E.fmt(ahp.cr, 4)} &le; 0,10).</strong> Penilaian perbandingan berpasangan bebas dari kontradiksi logis dan sah digunakan pada metode SAW.</div></div>`
      : `<div class="callout callout-rose">${I.alert}<div><strong>TIDAK KONSISTEN (CR = ${E.fmt(ahp.cr, 4)} &gt; 0,10).</strong> Mohon tinjau kembali input perbandingan berpasangan pada tabel 2.1 hingga CR &le; 0,10.</div></div>`;

    // AHP Weights Chart
    document.getElementById('chart-ahp-title').textContent = state.mode === 'excel'
      ? 'Distribusi Bobot Prioritas 6 Kriteria (AHP — 5 Responden Excel)'
      : 'Distribusi Bobot Prioritas 6 Kriteria (AHP — 1 Responden Draf PDF)';

    const palette = ['#0F2442', '#64748B', '#475569', '#94A3B8', '#2563EB', '#0284C7'];
    const chartData = D.criteria.map(function (c, i) {
      return {
        label: `${c.code} ${c.shortName}`,
        fullLabel: `${c.code} — ${c.name} (${c.type})`,
        value: ahp.weights[i] * 100,
        valueLabel: E.fmtPct(ahp.weights[i], 2),
        color: palette[i],
        bold: ahp.ranks[i] <= 3,
        tip: `<strong>${c.code} — ${c.name}</strong><br/>Bobot (W): ${E.fmt(ahp.weights[i], 4)} (${E.fmtPct(ahp.weights[i], 2)})<br/>Peringkat Kriteria: #${ahp.ranks[i]}`
      };
    });
    const maxPct = Math.ceil(Math.max.apply(null, chartData.map(function (d) { return d.value; })) / 10) * 10;
    C.renderHorizontalBars('chart-ahp-weights', chartData, {
      labelWidth: 145,
      rightPad: 68,
      maxVal: Math.max(40, maxPct),
      ticks: 4,
      formatTick: function (v) { return Math.round(v) + '%'; },
      xAxisLabel: 'Bobot Prioritas AHP (%)'
    });
  }

  function renderSAW() {
    // Weights strip
    document.getElementById('saw-weights-strip').innerHTML = 'Bobot AHP Aktif: ' + D.criteria.map(function (c, i) {
      return `<strong>W${i + 1}</strong>=${E.fmt(ahp.weights[i], 4)}`;
    }).join(' &nbsp;|&nbsp; ') + ' &nbsp;&rarr;&nbsp; V<sub>i</sub> = &Sigma;(W<sub>j</sub> &times; r<sub>ij</sub>)';

    // Stage 1: X
    document.getElementById('tbl-saw-x').innerHTML = saw.items.map(function (it) {
      return `<tr class="clickable" data-detail-idx="${it.index}">
        <td class="mono fw-700">${esc(it.bank.code)}</td>
        <td>${jenisBadge(it.bank.jenis)}</td>
        <td>${esc(it.fullName)}</td>
        ${it.x.map(function (v) { return `<td class="mono text-center">${v}</td>`; }).join('')}
      </tr>`;
    }).join('');
    document.getElementById('tbl-saw-x-foot').innerHTML = `
      <tr><td colspan="3">Nilai Minimum (Min) — Pembilang Normalisasi Cost</td>${saw.mins.map(function (v) { return `<td class="mono text-center">${v}</td>`; }).join('')}</tr>
      <tr><td colspan="3">Nilai Maksimum (Max) — Penyebut Normalisasi Benefit</td>${saw.maxs.map(function (v) { return `<td class="mono text-center">${v}</td>`; }).join('')}</tr>
    `;

    // Stage 2: R
    document.getElementById('tbl-saw-r').innerHTML = saw.items.map(function (it) {
      return `<tr class="clickable" data-detail-idx="${it.index}">
        <td class="mono fw-700">${esc(it.bank.code)}</td>
        <td>${esc(it.fullName)}</td>
        ${it.r.map(function (v) { return `<td class="mono text-right">${E.fmt(v, 3)}</td>`; }).join('')}
      </tr>`;
    }).join('');

    // Stage 3: W x R
    const list = state.sawSort === 'rank' ? saw.sorted : saw.items;
    document.getElementById('btn-saw-sort').textContent = state.sawSort === 'rank'
      ? `Urut: Peringkat (#1–#${state.banks.length})`
      : `Urut: Kode (A1–A${state.banks.length})`;

    document.getElementById('tbl-saw-w').innerHTML = list.map(function (it) {
      const cls = it.rank === 1 ? 'row-top' : it.rank === state.banks.length ? 'row-bottom' : '';
      const recBadge = it.rank <= 3
        ? '<span class="badge badge-gold">Top 3</span>'
        : it.rank <= 10
          ? '<span class="badge badge-blue">Baik</span>'
          : '<span class="text-subtle" style="font-size:0.72rem;">Lainnya</span>';
      return `<tr class="clickable ${cls}" data-detail-idx="${it.index}">
        <td class="text-center">${rankBadge(it.rank)}</td>
        <td class="mono fw-700">${esc(it.bank.code)}</td>
        <td>${jenisBadge(it.bank.jenis)}</td>
        <td><strong>${esc(it.bank.bank)}</strong> <span class="text-muted">— ${esc(it.bank.produk)}</span></td>
        ${it.wr.map(function (v) { return `<td class="mono text-right">${E.fmt(v, 4)}</td>`; }).join('')}
        <td class="mono text-right fw-700" style="color:var(--navy-900);">${E.fmt(it.vi, 4)}</td>
        <td>${recBadge}</td>
      </tr>`;
    }).join('');

    // Top 10 Chart
    const top10 = saw.sorted.slice(0, 10).map(function (it) {
      return {
        label: `#${it.rank} ${it.bank.code} — ${it.bank.produk}`,
        fullLabel: `#${it.rank} ${it.bank.code} — ${it.fullName}`,
        value: it.vi,
        valueLabel: E.fmt(it.vi, 4),
        color: it.rank === 1 ? '#0F2442' : jenisColor(it.bank.jenis),
        bold: it.rank <= 3,
        tip: `<strong>#${it.rank} ${it.bank.code} — ${it.fullName}</strong><br/>Kategori: ${it.bank.jenis}<br/>Nilai Preferensi (Vi): <strong>${E.fmt(it.vi, 4)}</strong>`
      };
    });
    C.renderHorizontalBars('chart-top10', top10, {
      width: 720,
      labelWidth: 235,
      rightPad: 68,
      maxVal: 1.0,
      ticks: 5,
      formatTick: function (v) { return v.toFixed(1).replace('.', ','); },
      xAxisLabel: 'Nilai Preferensi SAW (Vi)'
    });
  }

  function renderModules() {
    document.getElementById('module-grid').innerHTML = D.appModules.map(function (m, idx) {
      const shot = state.shots[m.code];
      const wire = `
        <div class="mock-wire">
          <div class="mock-bar" style="width:${40 + (idx % 3) * 18}%"></div>
          <div class="mock-row">
            <div class="mock-cell gold"></div>
            <div class="mock-cell accent"></div>
            <div class="mock-cell"></div>
          </div>
          <div class="mock-lines">
            <div class="mock-line" style="width:94%"></div>
            <div class="mock-line" style="width:78%"></div>
            <div class="mock-line" style="width:86%"></div>
          </div>
        </div>
        <span style="font-size:0.68rem;color:#475569;margin-top:0.5rem;font-weight:600;">${esc(m.placeholder)}</span>`;
      return `
        <div class="module-card">
          <div class="module-preview">
            ${shot ? `<img src="${shot}" alt="Screenshot ${esc(m.title)}" />` : wire}
          </div>
          <div class="module-body">
            <div class="module-meta">
              <span class="mono fw-700" style="font-size:0.75rem;color:var(--gold-dark);">${m.code}</span>
              <span class="badge badge-slate">${esc(m.badge)}</span>
            </div>
            <h4>${esc(m.title)}</h4>
            <p>${esc(m.desc)}</p>
            <div class="module-actions">
              <a href="${m.target}" class="btn btn-primary btn-sm">Buka Modul ${I.arrowRight}</a>
              <button type="button" class="btn btn-sm" data-upload-shot="${m.code}">${I.upload} ${shot ? 'Ganti Foto' : 'Unggah Foto'}</button>
              ${shot ? `<button type="button" class="btn btn-ghost btn-sm btn-danger" data-clear-shot="${m.code}">Hapus</button>` : ''}
            </div>
          </div>
        </div>`;
    }).join('');
  }

  function renderEvaluation() {
    const top5 = saw.sorted.slice(0, 5);
    const bot5 = saw.sorted.slice(-5);

    const rowsHtml = top5.map(function (it) {
      return `<tr class="clickable ${it.rank === 1 ? 'row-top' : ''}" data-detail-idx="${it.index}">
        <td><span class="badge badge-emerald">Top #${it.rank}</span></td>
        <td class="mono fw-700">${esc(it.bank.code)}</td>
        <td>${jenisBadge(it.bank.jenis)}</td>
        <td>${esc(it.fullName)}</td>
        <td class="mono text-right">${E.fmt(it.wr[0], 4)}</td>
        <td class="mono text-right">${E.fmt(it.wr[2], 4)}</td>
        <td class="mono text-right">${E.fmt(it.wr[4], 4)}</td>
        <td class="mono text-right">${E.fmt(it.wr[5], 4)}</td>
        <td class="mono text-right fw-700">${E.fmt(it.vi, 4)}</td>
      </tr>`;
    }).concat(bot5.map(function (it) {
      return `<tr class="clickable row-bottom" data-detail-idx="${it.index}">
        <td><span class="badge badge-rose">Bawah #${it.rank}</span></td>
        <td class="mono fw-700">${esc(it.bank.code)}</td>
        <td>${jenisBadge(it.bank.jenis)}</td>
        <td>${esc(it.fullName)}</td>
        <td class="mono text-right">${E.fmt(it.wr[0], 4)}</td>
        <td class="mono text-right">${E.fmt(it.wr[2], 4)}</td>
        <td class="mono text-right">${E.fmt(it.wr[4], 4)}</td>
        <td class="mono text-right">${E.fmt(it.wr[5], 4)}</td>
        <td class="mono text-right fw-700">${E.fmt(it.vi, 4)}</td>
      </tr>`;
    })).join('');
    document.getElementById('tbl-top-bottom').innerHTML = rowsHtml;

    // Dynamic E.1 narrative
    const t1 = top5[0];
    const t2 = top5[1];
    const t3 = top5[2];
    const t4 = top5[3];
    const t5 = top5[4];
    const bLast = bot5[bot5.length - 1];
    document.getElementById('eval-e1-narrative').innerHTML = `
      <ul>
        <li><strong>Analisis Peringkat Tertinggi (#${t1 ? t1.rank : 1} ${t1 && t2 && t1.rank === t2.rank ? 'bersama' : ''} &mdash; Vi = ${t1 ? E.fmt(t1.vi, 4) : '—'}):</strong> <strong>${t1 ? esc(t1.bank.produk) : ''} (${t1 ? t1.bank.code : ''})</strong>${t1 && t2 && t1.rank === t2.rank ? ` dan <strong>${esc(t2.bank.bank)} (${t2.bank.code})</strong>` : ''} menempati posisi puncak karena memperoleh nilai normalisasi sempurna (R = 1,000) pada lima kriteria sekaligus, yaitu bebas biaya administrasi (C1 = Rp0), tanpa setoran awal (C2 = Rp0), tanpa saldo mengendap (C3 = Rp0), kuota gratis transfer antarbank &ge;10x/bulan (C5 = 1), serta kelengkapan fitur &amp; aksesibilitas maksimal (C6 = 5). Keduanya hanya kehilangan poin pada C4 (suku bunga 0%) yang memiliki bobot paling kecil (${E.fmtPct(ahp.weights[3], 2)}).</li>
        <li><strong>Analisis Peringkat #3–#5:</strong> Pada mode aktif saat ini, posisi #3 ditempati oleh <strong>${t3 ? esc(t3.fullName) : ''} (${t3 ? t3.bank.code : ''}, Vi = ${t3 ? E.fmt(t3.vi, 4) : ''})</strong>, diikuti oleh <strong>${t4 ? esc(t4.fullName) : ''} (${t4 ? t4.bank.code : ''}, Vi = ${t4 ? E.fmt(t4.vi, 4) : ''})</strong> dan <strong>${t5 ? esc(t5.fullName) : ''} (${t5 ? t5.bank.code : ''}, Vi = ${t5 ? E.fmt(t5.vi, 4) : ''})</strong>. Produk seperti Superbank (A22) dan Krom Bank (A25) unggul berkat suku bunga 5%–6% p.a. namun tertahan di C6 = 3 (belum memiliki kartu debit fisik/ATM seluas bank lain), sedangkan bluAccount (A23) unggul pada fitur skala 5 (akses ATM BCA) dengan saldo minimum sangat ringan (Rp1.000).</li>
        <li><strong>Analisis Peringkat Terendah (#${bLast ? bLast.rank : 30} &mdash; Vi = ${bLast ? E.fmt(bLast.vi, 4) : '—'}):</strong> <strong>${bLast ? esc(bLast.fullName) : ''} (${bLast ? bLast.bank.code : ''})</strong> menempati peringkat paling bawah, diikuti Mandiri Tabungan Rupiah (A7), BRI BritAma Umum (A30), dan Tahapan BCA (A2). Seluruh produk di zona terbawah merupakan tabungan reguler bank konvensional yang membebankan biaya admin Rp11.000–Rp14.000/bulan, setoran awal Rp250.000–Rp500.000, saldo mengendap Rp50.000–Rp150.000, serta tarif transfer antarbank reguler tanpa kuota gratis.</li>
      </ul>`;

    // E.2 Contributions
    const sortedContrib = saw.contributions.slice().sort(function (a, b) { return b.share - a.share; });
    document.getElementById('tbl-contrib').innerHTML = sortedContrib.map(function (c) {
      return `<tr>
        <td class="mono fw-700">${c.code}</td>
        <td class="fw-600">${esc(c.shortName)}</td>
        <td class="mono text-right">${E.fmt(c.weight, 4)}</td>
        <td class="mono text-right">${E.fmt(c.meanWR, 4)}</td>
        <td class="mono text-right fw-700">${E.fmtPct(c.share, 2)}</td>
        <td style="font-size:0.74rem;color:var(--ink-muted);">${esc(c.role)}</td>
      </tr>`;
    }).join('');

    const top3Share = sortedContrib.slice(0, 3).reduce(function (a, b) { return a + b.share; }, 0);
    document.getElementById('tbl-contrib-foot').innerHTML = `<tr>
      <td colspan="2">Total / Rata-rata Vi</td>
      <td class="mono text-right">1,0000</td>
      <td class="mono text-right">${E.fmt(saw.avgVi, 4)}</td>
      <td class="mono text-right">100,00%</td>
      <td style="font-size:0.73rem;">${sortedContrib.slice(0, 3).map(function (c) { return c.code; }).join(' + ')} menyumbang ${E.fmtPct(top3Share, 2)}</td>
    </tr>`;

    C.renderGroupedBars('chart-contrib', saw.contributions.map(function (c) {
      return {
        code: c.code,
        name: c.name,
        shortName: c.shortName,
        v1: c.weight,
        v2: c.meanWR,
        v1Label: E.fmt(c.weight, 4),
        v2Label: E.fmt(c.meanWR, 4),
        shareLabel: E.fmtPct(c.share, 2)
      };
    }));

    // E.2 By Bank Type
    const typeDesc = {
      Digital: 'Dominan berkat biaya Rp0, gratis transfer tinggi, dan bunga 0,5%–6%.',
      Syariah: 'Bervariasi; produk syariah digital (A18, A11) jauh lebih unggul dari cabang tradisional.',
      Konvensional: 'Hanya produk berbasis onboarding digital (A9, A16, A8) yang kompetitif bagi mahasiswa.'
    };
    document.getElementById('tbl-by-type').innerHTML = saw.byType.map(function (t) {
      return `<tr>
        <td>${jenisBadge(t.jenis)}</td>
        <td class="mono text-center">${t.count}</td>
        <td class="mono text-right fw-700">${E.fmt(t.avgVi, 4)}</td>
        <td style="font-size:0.76rem;"><strong>${t.top5Count} produk</strong> ${t.top5Codes.length ? `(${t.top5Codes.join(', ')})` : ''}</td>
        <td style="font-size:0.74rem;color:var(--ink-muted);">${typeDesc[t.jenis]}</td>
      </tr>`;
    }).join('');

    C.renderVerticalBars('chart-by-type', saw.byType.map(function (t) {
      return {
        label: 'Bank ' + t.jenis,
        subLabel: `${t.count} Produk · ${t.top5Count} Top 5`,
        value: t.avgVi,
        valueLabel: E.fmt(t.avgVi, 4),
        color: jenisColor(t.jenis),
        tip: `<strong>Bank ${t.jenis}</strong><br/>Jumlah Produk: ${t.count}<br/>Rata-rata Vi: ${E.fmt(t.avgVi, 4)}<br/>Masuk Top 5: ${t.top5Count} (${t.top5Codes.join(', ') || '-'})`
      };
    }));

    // E.4 Grid
    const digType = saw.byType.find(function (t) { return t.jenis === 'Digital'; });
    const syaType = saw.byType.find(function (t) { return t.jenis === 'Syariah'; });
    const conType = saw.byType.find(function (t) { return t.jenis === 'Konvensional'; });
    const e4Items = [
      {
        title: '1. Kesesuaian Top 3 dengan Profil Mahasiswa',
        badge: 'Sangat Selaras',
        tone: 'badge-emerald',
        text: `Top 3 (${top5.slice(0, 3).map(function (x) { return x.bank.produk.replace(/\s*\(.*\)/, ''); }).join(', ')}; diikuti ${top5.slice(3, 5).map(function (x) { return x.bank.bank; }).join(' & ')}) sangat selaras dengan kebutuhan mahasiswa yang mengutamakan transaksi harian bebas biaya admin (Rp0), setoran awal & saldo minimum Rp0–Rp1.000, QRIS, kartu debit fisik, serta gratis transfer BI-FAST ≥10x/bulan.`
      },
      {
        title: '2. Perbandingan Bank Digital vs. Konvensional',
        badge: 'Digital Unggul',
        tone: 'badge-blue',
        text: `Bank Digital unggul signifikan dengan rata-rata Vi ${digType ? E.fmt(digType.avgVi, 4) : '—'} (${digType ? digType.top5Count : 0} produk di Top 5) dibanding Bank Syariah (${syaType ? E.fmt(syaType.avgVi, 4) : '—'}; ${syaType ? syaType.top5Count : 0} di Top 5) dan Bank Konvensional (${conType ? E.fmt(conType.avgVi, 4) : '—'}; ${conType ? conType.top5Count : 0} di Top 5) berkat efisiensi struktur biaya.`
      },
      {
        title: '3. Dampak Uji Sensitivitas terhadap Rekomendasi',
        badge: 'Robus di C1',
        tone: 'badge-amber',
        text: `Model ${sensAll.s1.stability.label} saat bobot C1 diturunkan ke 0,25 (${sensAll.s1.changed}/${sensAll.s1.total} rank berubah, Top 1 tetap A9 & A18) dan ${sensAll.s3.stability.label} saat C6 dinaikkan ke 0,35 (${sensAll.s3.changed}/${sensAll.s3.total} berubah), namun ${sensAll.s2.stability.label} saat C4 dinaikkan ke 0,35 (${sensAll.s2.changed}/${sensAll.s2.total} berubah; Superbank A22 & Krom Bank A25 naik ke #1).`
      },
      {
        title: '4. Keterbatasan & Rekomendasi Pengembangan SPK',
        badge: 'Catatan Studi',
        tone: 'badge-slate',
        text: `(1) Bobot AHP bawaan pada Excel/PDF masih berasal dari responden simulasi dummy sehingga wajib digantikan oleh hasil agregasi Geometric Mean dari 5 wawancara mahasiswa asli + foto dokumentasi; (2) ketentuan kuota gratis transfer BI-FAST dan syarat bebas biaya admin beberapa bank bersifat dinamis pasca Desember 2026.`
      }
    ];
    document.getElementById('eval-e4-grid').innerHTML = e4Items.map(function (it) {
      return `<div class="card">
        <div class="card-header mb-sm"><h4 class="card-title">${esc(it.title)}</h4><span class="badge ${it.tone}">${esc(it.badge)}</span></div>
        <p class="text-muted mb-0" style="font-size:0.82rem;text-align:justify;">${esc(it.text)}</p>
      </div>`;
    }).join('');
  }

  function renderSensitivity() {
    // Presets
    document.getElementById('sim-presets').innerHTML = D.sensitivityPresets.map(function (pr) {
      return `<button type="button" class="pill-btn ${state.simPreset === pr.id ? 'active' : ''}" data-preset="${pr.id}" title="${esc(pr.desc)}">${esc(pr.label)}</button>`;
    }).join('') + (state.simPreset === 'custom' ? '<span class="badge badge-blue">Mode Kustom</span>' : '');

    // Sliders
    const w = simActive.weights;
    const sumW = w.reduce(function (a, b) { return a + b; }, 0);
    document.getElementById('sim-total-badge').textContent = 'Total: ' + E.fmt(sumW, 4);

    const activeTargetIdx = state.simPreset === 's1' ? 0
      : state.simPreset === 's2' ? 3
        : state.simPreset === 's3' ? 5
          : state.simPreset === 'custom' ? state.simTargetIdx : null;

    const slidersEl = document.getElementById('sim-sliders');
    const existingSliders = slidersEl.querySelectorAll('.slider-item');
    if (existingSliders.length === D.criteria.length) {
      D.criteria.forEach(function (c, i) {
        const item = existingSliders[i];
        const isTarget = activeTargetIdx === i;
        item.classList.toggle('is-target', isTarget);
        item.querySelector('.slider-head span').textContent = E.fmt(w[i], 4);
        const inp = item.querySelector('input[type="range"]');
        if (document.activeElement !== inp) inp.value = w[i].toFixed(2);
        const spans = item.querySelectorAll('.slider-base span');
        spans[0].textContent = 'Base: ' + E.fmt(ahp.weights[i], 4);
        spans[1].textContent = (w[i] * 100).toFixed(2).replace('.', ',') + '%';
      });
    } else {
      slidersEl.innerHTML = D.criteria.map(function (c, i) {
        const isTarget = activeTargetIdx === i;
        const pct = (w[i] * 100).toFixed(2).replace('.', ',') + '%';
        return `<div class="slider-item ${isTarget ? 'is-target' : ''}">
          <div class="slider-head">
            <strong>${c.code} &mdash; ${esc(c.shortName)}</strong>
            <span>${E.fmt(w[i], 4)}</span>
          </div>
          <input type="range" min="0.01" max="0.75" step="0.01" value="${w[i].toFixed(2)}" data-slider="${i}" aria-label="Ubah bobot ${c.code}" />
          <div class="slider-base">
            <span>Base: ${E.fmt(ahp.weights[i], 4)}</span>
            <span>${pct}</span>
          </div>
        </div>`;
      }).join('');
    }

    // Sim KPIs
    const simTops = simActive.rows.filter(function (r) { return r.rank === 1; });
    const simTopNames = simTops.map(function (r) { return r.code; }).join(' & ');
    const simTopVi = simTops[0] ? E.fmt(simTops[0].vi, 4) : '—';
    const maxUp = Math.max.apply(null, simActive.deltas.concat([0]));
    const maxDn = Math.min.apply(null, simActive.deltas.concat([0]));
    document.getElementById('sim-kpi-grid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Peringkat Berubah</div>
        <div class="kpi-value num">${simActive.changed} / ${simActive.total}</div>
        <div class="kpi-sub">Alternatif mengalami &Delta; Rank &ne; 0</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Status Stabilitas</div>
        <div class="kpi-value" style="font-size:1.15rem;">${esc(simActive.stability.label)}</div>
        <div class="kpi-sub">${stabilityBadge(simActive.stability)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Peringkat #1 Uji Aktif</div>
        <div class="kpi-value num" style="font-size:1.25rem;">${esc(simTopNames)}</div>
        <div class="kpi-sub">Skor Vi = <strong class="mono">${simTopVi}</strong></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Rentang Pergeseran</div>
        <div class="kpi-value num" style="font-size:1.25rem;"><span class="delta-up">+${maxUp}</span> / <span class="delta-down">${maxDn}</span></div>
        <div class="kpi-sub">Lonjakan naik &amp; turun terbesar</div>
      </div>
    `;

    // Weights table
    document.getElementById('tbl-sens-weights').innerHTML = D.criteria.map(function (c, i) {
      return `<tr>
        <td class="mono fw-700">${c.code}</td>
        <td>${esc(c.shortName)}</td>
        <td class="mono text-right">${E.fmt(ahp.weights[i], 4)}</td>
        <td class="mono text-right ${i === 0 ? 'fw-700 cell-upper' : ''}">${E.fmt(sensAll.s1.weights[i], 4)}</td>
        <td class="mono text-right ${i === 3 ? 'fw-700 cell-upper' : ''}">${E.fmt(sensAll.s2.weights[i], 4)}</td>
        <td class="mono text-right ${i === 5 ? 'fw-700 cell-upper' : ''}">${E.fmt(sensAll.s3.weights[i], 4)}</td>
      </tr>`;
    }).join('');
    document.getElementById('tbl-sens-weights-foot').innerHTML = `<tr>
      <td colspan="2">Total Bobot</td>
      <td class="mono text-right">1,0000</td>
      <td class="mono text-right">1,0000</td>
      <td class="mono text-right">1,0000</td>
      <td class="mono text-right">1,0000</td>
    </tr>`;

    // Delta Chart (top movers by abs delta)
    const movers = simActive.rows
      .filter(function (r) { return r.delta !== 0; })
      .sort(function (a, b) { return Math.abs(b.delta) - Math.abs(a.delta) || b.delta - a.delta; })
      .slice(0, 12)
      .map(function (r, idx) {
        const b = state.banks[saw.items.findIndex(function (x) { return x.bank.code === r.code; })];
        return {
          code: r.code,
          shortName: b ? b.produk.replace(/\s*\(.*\)/, '') : r.fullName,
          fullName: r.fullName,
          baseRank: r.baseRank,
          rank: r.rank,
          delta: r.delta
        };
      });
    const presetObj = D.sensitivityPresets.find(function (p) { return p.id === state.simPreset; });
    document.getElementById('chart-delta-desc').textContent = presetObj
      ? `${presetObj.label} — ${simActive.changed} dari ${simActive.total} alternatif berubah peringkat.`
      : `Simulasi Kustom — ${simActive.changed} dari ${simActive.total} alternatif berubah peringkat.`;
    C.renderDeltaBars('chart-delta', movers);

    // 30-row sensitivity table
    const thCustom = document.getElementById('th-sim-custom');
    const showCustom = state.simPreset === 'custom';
    thCustom.style.display = showCustom ? '' : 'none';

    document.getElementById('tbl-sens-rows').innerHTML = saw.items.map(function (it, i) {
      const r1 = sensAll.s1.rows[i];
      const r2 = sensAll.s2.rows[i];
      const r3 = sensAll.s3.rows[i];
      const rc = simActive.rows[i];
      return `<tr class="clickable" data-detail-idx="${i}">
        <td class="mono fw-700">${esc(it.bank.code)}</td>
        <td>${esc(it.fullName)}</td>
        <td class="mono text-right">${E.fmt(it.vi, 4)}</td>
        <td class="mono text-center fw-700">#${it.rank}</td>
        <td class="mono text-center">#${r1.rank} (${deltaHtml(r1.delta)})</td>
        <td class="mono text-center">#${r2.rank} (${deltaHtml(r2.delta)})</td>
        <td class="mono text-center">#${r3.rank} (${deltaHtml(r3.delta)})</td>
        ${showCustom ? `<td class="mono text-center" style="background:#F8FBFF;">#${rc.rank} (${deltaHtml(rc.delta)})</td>` : ''}
      </tr>`;
    }).join('');

    // E.3 narrative
    const s1A9 = sensAll.s1.rows.find(function (r) { return r.code === 'A9'; });
    const s2A22 = sensAll.s2.rows.find(function (r) { return r.code === 'A22'; });
    const s2A9 = sensAll.s2.rows.find(function (r) { return r.code === 'A9'; });
    const s3A9 = sensAll.s3.rows.find(function (r) { return r.code === 'A9'; });
    const s3A29 = sensAll.s3.rows.find(function (r) { return r.code === 'A29'; });
    document.getElementById('eval-e3-narrative').innerHTML = `
      <h4 class="card-title mb-sm">Interpretasi Hasil Uji Sensitivitas</h4>
      <ol>
        <li><strong>Skenario 1 (C1 diturunkan dari ${E.fmtPct(ahp.weights[0], 2)} menjadi 25,00%) &mdash; ${sensAll.s1.stability.label} (${sensAll.s1.changed} dari ${sensAll.s1.total} alternatif berubah):</strong> Posisi Top 1 hingga Top 10 tidak mengalami perubahan sama sekali (A9 PermataME dan A18 Jago Syariah tetap #1 dengan skor ${s1A9 ? E.fmt(s1A9.vi, 4) : '—'}). Pergeseran terbatas pada papan tengah (seperti A24 Jenius naik +3 dan A17 OCBC Nyala naik +3 karena penalti biaya admin Rp10.000 berkurang).</li>
        <li><strong>Skenario 2 (C4 Suku Bunga dinaikkan drastis dari ${E.fmtPct(ahp.weights[3], 2)} menjadi 35,00%) &mdash; ${sensAll.s2.stability.label} (${sensAll.s2.changed} dari ${sensAll.s2.total} alternatif berubah):</strong> Terjadi perubahan pucuk pimpinan; Superbank (A22, bunga 5%) dan Krom Bank (A25, bunga 6%) melesat naik ke peringkat #1 (${s2A22 ? E.fmt(s2A22.vi, 4) : '—'}), diikuti SeaBank &amp; Neo NOW (#3), sementara A9 dan A18 yang berbunga 0% turun drastis ke posisi #${s2A9 ? s2A9.rank : 7} (${s2A9 ? s2A9.delta : -6}). Ini membuktikan bahwa jika mahasiswa berorientasi pada <em>return</em> tabungan/investasi, preferensi beralih ke bank digital berbunga tinggi.</li>
        <li><strong>Skenario 3 (C6 Fitur &amp; Aksesibilitas dinaikkan dari ${E.fmtPct(ahp.weights[5], 2)} menjadi 35,00%) &mdash; ${sensAll.s3.stability.label} (${sensAll.s3.changed} dari ${sensAll.s3.total} alternatif berubah):</strong> Peringkat #1 tetap bertahan pada A9 dan A18 (${s3A9 ? E.fmt(s3A9.vi, 4) : '—'}), namun produk dengan skor fitur sempurna (5) mengalami lonjakan kuat &mdash; bluAccount (A23) berada di #3 dan LINE Bank (A29) naik ke posisi #${s3A29 ? s3A29.rank : 4}, menggeser Superbank dan Krom Bank ke posisi #7.</li>
      </ol>`;
  }

  function renderKesimpulan() {
    const modeLabel = state.mode === 'excel' ? '5 responden Excel (Geometric Mean)' : '1 responden simulasi draf PDF';
    const dig = saw.byType.find(function (t) { return t.jenis === 'Digital'; });
    const sya = saw.byType.find(function (t) { return t.jenis === 'Syariah'; });
    const con = saw.byType.find(function (t) { return t.jenis === 'Konvensional'; });
    const t = saw.sorted;
    const last = t[t.length - 1];
    document.getElementById('list-kesimpulan').innerHTML = `
      <li>Integrasi metode <em>Analytical Hierarchy Process</em> (AHP) dan <em>Simple Additive Weighting</em> (SAW) berhasil diimplementasikan secara terstruktur baik dalam MS Excel maupun aplikasi web SPK ini untuk mengevaluasi <strong>${state.banks.length} alternatif produk tabungan bank</strong> di Indonesia berdasarkan 6 kriteria yang bersumber dari dokumen resmi RIPLAY.</li>
      <li>Pada tahap pembobotan AHP (${modeLabel}), kriteria dengan bobot tertinggi adalah <strong>Biaya Admin Bulanan (C1, ${E.fmtPct(ahp.weights[0], 2)})</strong>, diikuti <strong>Biaya Transfer Antarbank (C5, ${E.fmtPct(ahp.weights[4], 2)})</strong> dan <strong>Fitur &amp; Aksesibilitas (C6, ${E.fmtPct(ahp.weights[5], 2)})</strong>, dengan nilai <strong>Consistency Ratio (CR) = ${E.fmt(ahp.cr, 4)} ${ahp.isValid ? '&le; 0,10' : '&gt; 0,10'}</strong> sehingga matriks perbandingan dinyatakan ${ahp.isValid ? 'konsisten dan sah digunakan' : 'perlu direvisi'}.</li>
      <li>Hasil pemeringkatan SAW menempatkan <strong>${t[0] ? esc(t[0].bank.produk) : ''} (${t[0] ? t[0].bank.code : ''})</strong> dan <strong>${t[1] ? esc(t[1].bank.bank) : ''} (${t[1] ? t[1].bank.code : ''})</strong> pada peringkat tertinggi (<strong>Vi = ${t[0] ? E.fmt(t[0].vi, 4) : '—'}</strong>), diikuti <strong>${t[2] ? esc(t[2].fullName) : ''} (${t[2] ? t[2].bank.code : ''}, Vi = ${t[2] ? E.fmt(t[2].vi, 4) : '—'})</strong>, <strong>${t[3] ? esc(t[3].bank.bank) : ''} (${t[3] ? t[3].bank.code : ''})</strong>, dan <strong>${t[4] ? esc(t[4].bank.bank) : ''} (${t[4] ? t[4].bank.code : ''})</strong> (Vi = ${t[3] ? E.fmt(t[3].vi, 4) : '—'}), sedangkan <strong>${last ? esc(last.fullName) : ''} (${last ? last.bank.code : ''})</strong> berada di peringkat terendah (<strong>Vi = ${last ? E.fmt(last.vi, 4) : '—'}</strong>).</li>
      <li>Secara kategori, <strong>Bank Digital</strong> unggul signifikan dengan rata-rata <strong>Vi = ${dig ? E.fmt(dig.avgVi, 4) : '—'}</strong>, diikuti Bank Syariah (${sya ? E.fmt(sya.avgVi, 4) : '—'}) dan Bank Konvensional (${con ? E.fmt(con.avgVi, 4) : '—'}). Pengujian sensitivitas membuktikan bahwa rekomendasi utama ${sensAll.s1.stability.label.toLowerCase()} terhadap perubahan bobot C1 (${sensAll.s1.changed} perubahan peringkat) dan ${sensAll.s3.stability.label.toLowerCase()} terhadap C6 (${sensAll.s3.changed} perubahan), namun ${sensAll.s2.stability.label.toLowerCase()} terhadap kenaikan bobot C4 (${sensAll.s2.changed} perubahan) yang menempatkan bank digital berbunga tinggi (5%–6%) di posisi pertama.</li>
    `;
  }

  function renderAll() {
    recompute();
    renderModeUI();
    renderKPIs();
    renderCriteriaTable();
    renderRiplay();
    renderAHP();
    renderSAW();
    renderModules();
    renderEvaluation();
    renderSensitivity();
    renderKesimpulan();
  }

  /* ---------- Modals ---------- */
  function openDetail(idx) {
    const it = saw.items[idx];
    if (!it) return;
    state.detailIndex = idx;
    const b = it.bank;
    document.getElementById('detail-title').textContent = `${b.code} — ${b.bank}`;
    document.getElementById('detail-subtitle').innerHTML = `${esc(b.produk)} &nbsp; ${jenisBadge(b.jenis)} &nbsp; ${rankBadge(it.rank)}`;
    document.getElementById('detail-body').innerHTML = `
      <div class="detail-grid">
        <div class="detail-stat"><div class="lbl">Nilai Preferensi (Vi)</div><div class="val mono">${E.fmt(it.vi, 4)}</div></div>
        <div class="detail-stat"><div class="lbl">Peringkat Akhir</div><div class="val mono">#${it.rank} / ${state.banks.length}</div></div>
        <div class="detail-stat"><div class="lbl">Kategori</div><div class="val" style="font-size:0.82rem;">${esc(it.recommendation)}</div></div>
      </div>
      <h4 class="card-title mb-sm">Komposisi Kontribusi Skor (W &times; R)</h4>
      <div class="chart-box mb-md" id="chart-detail-stack"></div>
      <div class="table-wrap mb-md">
        <table>
          <thead>
            <tr>
              <th>Kriteria</th>
              <th>Data Mentah RIPLAY</th>
              <th class="text-center">Skala X</th>
              <th class="text-right">Norm. R</th>
              <th class="text-right">W &times; R</th>
            </tr>
          </thead>
          <tbody>
            ${D.criteria.map(function (c, j) {
              const rawVal = j === 0 ? E.fmtRp(b.c1)
                : j === 1 ? E.fmtRp(b.c2)
                  : j === 2 ? E.fmtRp(b.c3)
                    : j === 3 ? E.fmtBunga(b.c4)
                      : j === 4 ? `Skala ${b.c5}`
                        : `Skala ${b.c6}`;
              return `<tr>
                <td><strong>${c.code}</strong> ${esc(c.shortName)}</td>
                <td class="mono">${rawVal}</td>
                <td class="mono text-center">${it.x[j]}</td>
                <td class="mono text-right">${E.fmt(it.r[j], 3)}</td>
                <td class="mono text-right fw-700">${E.fmt(it.wr[j], 4)}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
      <div class="callout" style="font-size:0.78rem;">
        <div><strong>Sumber RIPLAY Resmi:</strong> ${esc(b.sumber || 'Tidak dicantumkan')}<br/><span class="text-subtle">Tanggal Akses: ${esc(b.tgl || '—')}</span></div>
      </div>
    `;
    document.getElementById('modal-detail').classList.add('open');
    C.renderStackedContrib('chart-detail-stack', it.wr, it.vi);
  }

  function closeDetail() {
    document.getElementById('modal-detail').classList.remove('open');
  }

  function openBankModal(idx) {
    const isEdit = idx >= 0 && state.banks[idx];
    document.getElementById('bank-modal-title').textContent = isEdit ? `Edit ${state.banks[idx].code} — ${state.banks[idx].bank}` : 'Tambah Alternatif Bank';
    document.getElementById('f-index').value = isEdit ? String(idx) : '-1';
    if (isEdit) {
      const b = state.banks[idx];
      document.getElementById('f-code').value = b.code;
      document.getElementById('f-jenis').value = b.jenis;
      document.getElementById('f-bank').value = b.bank;
      document.getElementById('f-produk').value = b.produk;
      document.getElementById('f-c1').value = b.c1;
      document.getElementById('f-c2').value = b.c2;
      document.getElementById('f-c3').value = b.c3;
      document.getElementById('f-c4').value = b.c4;
      document.getElementById('f-c5').value = b.c5;
      document.getElementById('f-c6').value = b.c6;
      document.getElementById('f-tgl').value = b.tgl || '2026-12-09';
      document.getElementById('f-sumber').value = b.sumber || '';
    } else {
      document.getElementById('form-bank').reset();
      document.getElementById('f-code').value = 'A' + (state.banks.length + 1);
      document.getElementById('f-tgl').value = '2026-12-09';
    }
    document.getElementById('modal-bank').classList.add('open');
  }

  function closeBankModal() {
    document.getElementById('modal-bank').classList.remove('open');
  }

  /* ---------- CSV Exports ---------- */
  function exportRiplayCSV() {
    const headers = ['Kode', 'Jenis', 'Nama Bank', 'Nama Produk', 'C1 Admin (Rp)', 'C2 Setoran (Rp)', 'C3 Saldo Min (Rp)', 'C4 Bunga (% p.a.)', 'C5 Transfer (1-4)', 'C6 Fitur (1-5)', 'Tgl Akses', 'Sumber RIPLAY'];
    const rows = state.banks.map(function (b) {
      return [b.code, b.jenis, b.bank, b.produk, b.c1, b.c2, b.c3, b.c4, b.c5, b.c6, b.tgl, b.sumber];
    });
    E.downloadCSV('data_riplay_30_bank.csv', headers, rows);
    showToast('Data RIPLAY berhasil diunduh (CSV).');
  }

  function exportSawCSV() {
    const headers = ['Rank', 'Kode', 'Jenis', 'Nama Produk', 'X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'W1*R1', 'W2*R2', 'W3*R3', 'W4*R4', 'W5*R5', 'W6*R6', 'Nilai Vi', 'Kategori'];
    const rows = saw.sorted.map(function (it) {
      return [it.rank, it.bank.code, it.bank.jenis, it.fullName]
        .concat(it.x)
        .concat(it.r.map(function (v) { return v.toFixed(4); }))
        .concat(it.wr.map(function (v) { return v.toFixed(4); }))
        .concat([it.vi.toFixed(4), it.recommendation]);
    });
    E.downloadCSV(`hasil_saw_${state.mode}.csv`, headers, rows);
    showToast('Hasil lengkap perhitungan SAW berhasil diunduh (CSV).');
  }

  function exportSensCSV() {
    const headers = ['Kode', 'Nama Produk', 'Base Vi', 'Base Rank', 'S1 Vi', 'S1 Rank', 'Delta S1', 'S2 Vi', 'S2 Rank', 'Delta S2', 'S3 Vi', 'S3 Rank', 'Delta S3'];
    const rows = saw.items.map(function (it, i) {
      const r1 = sensAll.s1.rows[i];
      const r2 = sensAll.s2.rows[i];
      const r3 = sensAll.s3.rows[i];
      return [it.bank.code, it.fullName, it.vi.toFixed(4), it.rank, r1.vi.toFixed(4), r1.rank, r1.delta, r2.vi.toFixed(4), r2.rank, r2.delta, r3.vi.toFixed(4), r3.rank, r3.delta];
    });
    E.downloadCSV(`analisis_sensitivitas_${state.mode}.csv`, headers, rows);
    showToast('Data analisis sensitivitas berhasil diunduh (CSV).');
  }

  /* ---------- Events ---------- */
  function bindEvents() {
    // Sidebar mobile
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    function closeSidebar() {
      sidebar.classList.remove('open');
      backdrop.classList.remove('open');
    }
    document.getElementById('btn-open-sidebar').addEventListener('click', function () {
      sidebar.classList.add('open');
      backdrop.classList.add('open');
    });
    document.getElementById('btn-close-sidebar').addEventListener('click', closeSidebar);
    backdrop.addEventListener('click', closeSidebar);
    document.querySelectorAll('#sidebar-nav a').forEach(function (a) {
      a.addEventListener('click', closeSidebar);
    });

    // Mode toggle
    document.getElementById('mode-excel').addEventListener('click', function () {
      state.mode = 'excel';
      saveState();
      renderAll();
      showToast('Beralih ke bobot Excel (5 Responden — GeoMean).');
    });
    document.getElementById('mode-pdf').addEventListener('click', function () {
      state.mode = 'pdf';
      saveState();
      renderAll();
      showToast('Beralih ke bobot Draf PDF (1 Responden — Resp. 1).');
    });

    // Reset all
    document.getElementById('btn-reset-all').addEventListener('click', function () {
      if (!confirm('Kembalikan seluruh data bank, input AHP, dan log responden ke nilai bawaan?')) return;
      state.banks = clone(D.defaultBanks);
      state.ahpResponses = clone(D.defaultAhpResponses);
      state.respondents = clone(D.defaultRespondents);
      state.dirty = false;
      state.simPreset = 'base';
      saveState();
      renderAll();
      showToast('Data dikembalikan ke nilai bawaan.');
    });

    // Print & export
    document.getElementById('btn-print').addEventListener('click', function () { window.print(); });
    document.getElementById('btn-mobile-print').addEventListener('click', function () { window.print(); });
    document.getElementById('btn-export-all').addEventListener('click', exportSawCSV);
    document.getElementById('btn-csv-riplay').addEventListener('click', exportRiplayCSV);
    document.getElementById('btn-csv-saw').addEventListener('click', exportSawCSV);
    document.getElementById('btn-csv-sens').addEventListener('click', exportSensCSV);

    // Search & filter RIPLAY
    document.getElementById('riplay-search').addEventListener('input', function (e) {
      state.search = e.target.value;
      renderRiplay();
    });
    document.getElementById('riplay-filters').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      state.filterJenis = btn.getAttribute('data-filter');
      renderRiplay();
    });

    // Add / Edit / Delete Bank
    document.getElementById('btn-add-bank').addEventListener('click', function () { openBankModal(-1); });
    document.getElementById('btn-close-bank').addEventListener('click', closeBankModal);
    document.getElementById('btn-cancel-bank').addEventListener('click', closeBankModal);
    document.getElementById('form-bank').addEventListener('submit', function (e) {
      e.preventDefault();
      const idx = parseInt(document.getElementById('f-index').value, 10);
      const entry = {
        code: document.getElementById('f-code').value.trim(),
        jenis: document.getElementById('f-jenis').value,
        bank: document.getElementById('f-bank').value.trim(),
        produk: document.getElementById('f-produk').value.trim(),
        c1: Number(document.getElementById('f-c1').value) || 0,
        c2: Number(document.getElementById('f-c2').value) || 0,
        c3: Number(document.getElementById('f-c3').value) || 0,
        c4: Number(document.getElementById('f-c4').value) || 0,
        c5: Number(document.getElementById('f-c5').value) || 1,
        c6: Number(document.getElementById('f-c6').value) || 1,
        tgl: document.getElementById('f-tgl').value || '2026-12-09',
        sumber: document.getElementById('f-sumber').value.trim()
      };
      if (idx >= 0) {
        state.banks[idx] = entry;
        showToast(`${entry.code} berhasil diperbarui.`);
      } else {
        state.banks.push(entry);
        showToast(`${entry.code} berhasil ditambahkan.`);
      }
      state.dirty = true;
      saveState();
      closeBankModal();
      renderAll();
    });

    // Global delegated clicks (detail modal, edit, delete, screenshots)
    document.addEventListener('click', function (e) {
      const editBtn = e.target.closest('[data-edit-idx]');
      if (editBtn) {
        openBankModal(parseInt(editBtn.getAttribute('data-edit-idx'), 10));
        return;
      }
      const delBtn = e.target.closest('[data-del-idx]');
      if (delBtn) {
        const idx = parseInt(delBtn.getAttribute('data-del-idx'), 10);
        const b = state.banks[idx];
        if (b && state.banks.length > 2 && confirm(`Hapus alternatif ${b.code} — ${b.bank} (${b.produk})?`)) {
          state.banks.splice(idx, 1);
          state.dirty = true;
          saveState();
          renderAll();
          showToast(`${b.code} dihapus.`);
        }
        return;
      }
      const row = e.target.closest('[data-detail-idx]');
      if (row) {
        openDetail(parseInt(row.getAttribute('data-detail-idx'), 10));
        return;
      }
      const upBtn = e.target.closest('[data-upload-shot]');
      if (upBtn) {
        state.pendingShotCode = upBtn.getAttribute('data-upload-shot');
        document.getElementById('screenshot-upload').click();
        return;
      }
      const clrBtn = e.target.closest('[data-clear-shot]');
      if (clrBtn) {
        const code = clrBtn.getAttribute('data-clear-shot');
        delete state.shots[code];
        saveShots(state.shots);
        renderModules();
        showToast('Screenshot dihapus.');
        return;
      }
    });

    // Detail modal buttons
    document.getElementById('btn-close-detail').addEventListener('click', closeDetail);
    document.getElementById('btn-detail-ok').addEventListener('click', closeDetail);
    document.getElementById('btn-detail-edit').addEventListener('click', function () {
      const idx = state.detailIndex;
      closeDetail();
      if (idx >= 0) openBankModal(idx);
    });
    document.getElementById('modal-detail').addEventListener('click', function (e) {
      if (e.target === this) closeDetail();
    });
    document.getElementById('modal-bank').addEventListener('click', function (e) {
      if (e.target === this) closeBankModal();
    });

    // Screenshot upload
    document.getElementById('screenshot-upload').addEventListener('change', function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file || !state.pendingShotCode) return;
      const reader = new FileReader();
      reader.onload = function () {
        state.shots[state.pendingShotCode] = reader.result;
        saveShots(state.shots);
        renderModules();
        showToast(`Screenshot modul ${state.pendingShotCode} tersimpan.`);
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });

    // AHP select changes
    document.getElementById('tbl-ahp-pairs').addEventListener('change', function (e) {
      const sel = e.target.closest('.saaty-select');
      if (!sel) return;
      const pIdx = parseInt(sel.getAttribute('data-pair'), 10);
      const rIdx = parseInt(sel.getAttribute('data-resp'), 10);
      state.ahpResponses[pIdx][rIdx] = parseFloat(sel.value);
      state.dirty = true;
      saveState();
      renderAll();
    });

    // Respondent log inline edits
    document.getElementById('tbl-respondents').addEventListener('input', function (e) {
      const inp = e.target.closest('[data-rlog]');
      if (!inp) return;
      const idx = parseInt(inp.getAttribute('data-rlog'), 10);
      const field = inp.getAttribute('data-field');
      state.respondents[idx][field] = inp.value;
      state.dirty = true;
      saveState();
      document.getElementById('dirty-bar').classList.add('show');
    });

    // SAW sub-tabs
    document.querySelectorAll('[data-saw-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const tab = btn.getAttribute('data-saw-tab');
        state.sawTab = tab;
        document.querySelectorAll('[data-saw-tab]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        document.querySelectorAll('.tab-panel').forEach(function (p) {
          p.classList.toggle('active', p.id === 'panel-' + tab);
        });
      });
    });

    // SAW sort toggle
    document.getElementById('btn-saw-sort').addEventListener('click', function () {
      state.sawSort = state.sawSort === 'rank' ? 'code' : 'rank';
      renderSAW();
    });

    // Sensitivity presets
    document.getElementById('sim-presets').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-preset]');
      if (!btn) return;
      state.simPreset = btn.getAttribute('data-preset');
      state.simTargetIdx = null;
      state.simTargetVal = null;
      updateSimActive();
      renderSensitivity();
    });

    // Sensitivity sliders
    document.getElementById('sim-sliders').addEventListener('input', function (e) {
      const sl = e.target.closest('[data-slider]');
      if (!sl) return;
      state.simPreset = 'custom';
      state.simTargetIdx = parseInt(sl.getAttribute('data-slider'), 10);
      state.simTargetVal = parseFloat(sl.value);
      updateSimActive();
      renderSensitivity();
    });

    // Scroll-spy
    const sections = Array.from(document.querySelectorAll('section[id], div.subsection[id]'));
    const navLinks = Array.from(document.querySelectorAll('#sidebar-nav a[data-section]'));
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach(function (a) {
              a.classList.toggle('active', a.getAttribute('data-section') === id);
            });
          }
        });
      }, { rootMargin: '-18% 0px -70% 0px', threshold: 0 });
      sections.forEach(function (s) { observer.observe(s); });
    }

    // ESC closes modals
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeDetail();
        closeBankModal();
        closeSidebar();
      }
    });
  }

  /* ---------- Init ---------- */
  initIcons();
  renderAll();
  bindEvents();
})();
