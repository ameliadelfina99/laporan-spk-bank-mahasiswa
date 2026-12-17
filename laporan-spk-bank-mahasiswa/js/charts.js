/* ==========================================================================
   CHARTS.JS — Grafik SVG Vektor Interaktif (Zero-Dependency, Siap Cetak)
   ========================================================================== */

window.SPK_CHARTS = (function () {
  'use strict';

  let tooltipEl = null;

  function getTooltip() {
    if (!tooltipEl) {
      tooltipEl = document.createElement('div');
      tooltipEl.className = 'chart-tooltip';
      document.body.appendChild(tooltipEl);
    }
    return tooltipEl;
  }

  function bindTooltips(container) {
    const tip = getTooltip();
    const nodes = container.querySelectorAll('[data-tip]');
    nodes.forEach(function (el) {
      el.style.cursor = 'pointer';
      el.addEventListener('mouseenter', function () {
        tip.innerHTML = el.getAttribute('data-tip');
        tip.classList.add('visible');
      });
      el.addEventListener('mousemove', function (e) {
        const pad = 14;
        const w = tip.offsetWidth || 180;
        const h = tip.offsetHeight || 50;
        let x = e.clientX + pad;
        let y = e.clientY - h / 2;
        if (x + w > window.innerWidth - 10) x = e.clientX - w - pad;
        if (y < 10) y = 10;
        if (y + h > window.innerHeight - 10) y = window.innerHeight - h - 10;
        tip.style.left = x + 'px';
        tip.style.top = y + 'px';
      });
      el.addEventListener('mouseleave', function () {
        tip.classList.remove('visible');
      });
    });
  }

  function escAttr(str) {
    return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function escText(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function truncate(str, max) {
    if (str.length <= max) return str;
    return str.slice(0, max - 1) + '…';
  }

  /**
   * Horizontal Bar Chart (AHP Weights, Top 10 SAW)
   */
  function renderHorizontalBars(containerId, items, opts) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const o = Object.assign({
      width: 680,
      labelWidth: 210,
      rightPad: 72,
      rowHeight: 34,
      barHeight: 20,
      topPad: 14,
      bottomPad: 28,
      maxVal: null,
      ticks: 5,
      formatTick: function (v) { return String(v); },
      xAxisLabel: ''
    }, opts || {});

    const maxV = o.maxVal !== null ? o.maxVal : Math.max.apply(null, items.map(function (d) { return d.value; }).concat([1]));
    const plotW = o.width - o.labelWidth - o.rightPad;
    const plotH = items.length * o.rowHeight;
    const totalH = o.topPad + plotH + o.bottomPad + (o.xAxisLabel ? 18 : 0);

    let grid = '';
    for (let t = 0; t <= o.ticks; t++) {
      const val = (maxV / o.ticks) * t;
      const x = o.labelWidth + (plotW * t) / o.ticks;
      grid += `<line x1="${x.toFixed(1)}" y1="${o.topPad}" x2="${x.toFixed(1)}" y2="${o.topPad + plotH}" stroke="${t === 0 ? '#94A3B8' : '#E2E8F0'}" stroke-width="1"/>`;
      grid += `<text x="${x.toFixed(1)}" y="${o.topPad + plotH + 16}" text-anchor="middle" fill="#64748B" font-size="11" font-family="Plus Jakarta Sans, sans-serif">${escText(o.formatTick(val))}</text>`;
    }

    let bars = '';
    items.forEach(function (d, i) {
      const cy = o.topPad + i * o.rowHeight + o.rowHeight / 2;
      const by = cy - o.barHeight / 2;
      const bw = Math.max(2, (d.value / maxV) * plotW);
      const color = d.color || '#1B365D';
      const tip = d.tip || `<strong>${d.fullLabel || d.label}</strong><br/>Nilai: ${d.valueLabel}`;
      bars += `
        <g data-tip="${escAttr(tip)}">
          <rect x="0" y="${o.topPad + i * o.rowHeight}" width="${o.width}" height="${o.rowHeight}" fill="transparent"/>
          <text x="${o.labelWidth - 10}" y="${cy + 4}" text-anchor="end" fill="#1E293B" font-size="11.5" font-weight="${d.bold ? '700' : '500'}" font-family="Plus Jakarta Sans, sans-serif">${escText(truncate(d.label, 31))}</text>
          <rect x="${o.labelWidth}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${o.barHeight}" rx="4" fill="${color}"/>
          <text x="${(o.labelWidth + bw + 8).toFixed(1)}" y="${cy + 4}" text-anchor="start" fill="#0F2442" font-size="11.5" font-weight="700" font-family="JetBrains Mono, monospace">${escText(d.valueLabel)}</text>
        </g>`;
    });

    const axisTitle = o.xAxisLabel
      ? `<text x="${(o.labelWidth + plotW / 2).toFixed(1)}" y="${totalH - 3}" text-anchor="middle" fill="#475569" font-size="11" font-weight="600" font-family="Plus Jakarta Sans, sans-serif">${escText(o.xAxisLabel)}</text>`
      : '';

    el.innerHTML = `<svg viewBox="0 0 ${o.width} ${totalH}" role="img" aria-label="${escAttr(o.xAxisLabel || 'Grafik Batang')}">${grid}${bars}${axisTitle}</svg>`;
    bindTooltips(el);
  }

  /**
   * Vertical Bar Chart (Category Comparison)
   */
  function renderVerticalBars(containerId, items, opts) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const o = Object.assign({
      width: 480,
      height: 255,
      leftPad: 46,
      rightPad: 20,
      topPad: 26,
      bottomPad: 48,
      maxVal: 1.0,
      ticks: 5,
      formatTick: function (v) { return v.toFixed(1).replace('.', ','); }
    }, opts || {});

    const plotW = o.width - o.leftPad - o.rightPad;
    const plotH = o.height - o.topPad - o.bottomPad;
    const step = plotW / items.length;
    const barW = Math.min(72, step * 0.56);

    let grid = '';
    for (let t = 0; t <= o.ticks; t++) {
      const val = (o.maxVal / o.ticks) * t;
      const y = o.topPad + plotH - (plotH * t) / o.ticks;
      grid += `<line x1="${o.leftPad}" y1="${y.toFixed(1)}" x2="${o.leftPad + plotW}" y2="${y.toFixed(1)}" stroke="${t === 0 ? '#94A3B8' : '#E2E8F0'}" stroke-width="1"/>`;
      grid += `<text x="${o.leftPad - 8}" y="${y + 4}" text-anchor="end" fill="#64748B" font-size="11" font-family="Plus Jakarta Sans, sans-serif">${escText(o.formatTick(val))}</text>`;
    }

    let bars = '';
    items.forEach(function (d, i) {
      const cx = o.leftPad + step * i + step / 2;
      const bh = Math.max(2, (d.value / o.maxVal) * plotH);
      const y = o.topPad + plotH - bh;
      const tip = d.tip || `<strong>${d.label}</strong><br/>${d.valueLabel}`;
      bars += `
        <g data-tip="${escAttr(tip)}">
          <rect x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="6" fill="${d.color}"/>
          <text x="${cx.toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" fill="#0F2442" font-size="12" font-weight="700" font-family="JetBrains Mono, monospace">${escText(d.valueLabel)}</text>
          <text x="${cx.toFixed(1)}" y="${o.topPad + plotH + 18}" text-anchor="middle" fill="#1E293B" font-size="11.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">${escText(d.label)}</text>
          ${d.subLabel ? `<text x="${cx.toFixed(1)}" y="${o.topPad + plotH + 33}" text-anchor="middle" fill="#64748B" font-size="10.5" font-family="Plus Jakarta Sans, sans-serif">${escText(d.subLabel)}</text>` : ''}
        </g>`;
    });

    el.innerHTML = `<svg viewBox="0 0 ${o.width} ${o.height}" role="img" aria-label="Grafik Perbandingan Kategori">${grid}${bars}</svg>`;
    bindTooltips(el);
  }

  /**
   * Grouped Bar Chart (Bobot AHP vs Rata-rata Kontribusi W*R)
   */
  function renderGroupedBars(containerId, items, opts) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const o = Object.assign({
      width: 560,
      height: 255,
      leftPad: 46,
      rightPad: 16,
      topPad: 20,
      bottomPad: 44,
      maxVal: 0.45,
      ticks: 5
    }, opts || {});

    const plotW = o.width - o.leftPad - o.rightPad;
    const plotH = o.height - o.topPad - o.bottomPad;
    const groupW = plotW / items.length;
    const barW = Math.min(26, groupW * 0.34);
    const gap = 4;

    let grid = '';
    for (let t = 0; t <= o.ticks; t++) {
      const val = (o.maxVal / o.ticks) * t;
      const y = o.topPad + plotH - (plotH * t) / o.ticks;
      grid += `<line x1="${o.leftPad}" y1="${y.toFixed(1)}" x2="${o.leftPad + plotW}" y2="${y.toFixed(1)}" stroke="${t === 0 ? '#94A3B8' : '#E2E8F0'}" stroke-width="1"/>`;
      grid += `<text x="${o.leftPad - 8}" y="${y + 4}" text-anchor="end" fill="#64748B" font-size="10.5" font-family="Plus Jakarta Sans, sans-serif">${val.toFixed(2).replace('.', ',')}</text>`;
    }

    let bars = '';
    items.forEach(function (d, i) {
      const cx = o.leftPad + groupW * i + groupW / 2;
      const h1 = Math.max(2, (d.v1 / o.maxVal) * plotH);
      const h2 = Math.max(2, (d.v2 / o.maxVal) * plotH);
      const x1 = cx - barW - gap / 2;
      const x2 = cx + gap / 2;
      const y1 = o.topPad + plotH - h1;
      const y2 = o.topPad + plotH - h2;
      const tip = `<strong>${d.code} — ${d.name}</strong><br/>Bobot AHP (W): ${d.v1Label}<br/>Rata-rata (W×R): ${d.v2Label}<br/>Porsi Kontribusi: ${d.shareLabel}`;
      bars += `
        <g data-tip="${escAttr(tip)}">
          <rect x="${x1.toFixed(1)}" y="${y1.toFixed(1)}" width="${barW.toFixed(1)}" height="${h1.toFixed(1)}" rx="4" fill="#1B365D"/>
          <rect x="${x2.toFixed(1)}" y="${y2.toFixed(1)}" width="${barW.toFixed(1)}" height="${h2.toFixed(1)}" rx="4" fill="#2563EB"/>
          <text x="${cx.toFixed(1)}" y="${o.topPad + plotH + 16}" text-anchor="middle" fill="#0F2442" font-size="11.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">${escText(d.code)}</text>
          <text x="${cx.toFixed(1)}" y="${o.topPad + plotH + 30}" text-anchor="middle" fill="#64748B" font-size="9.5" font-family="Plus Jakarta Sans, sans-serif">${escText(d.shortName)}</text>
        </g>`;
    });

    el.innerHTML = `<svg viewBox="0 0 ${o.width} ${o.height}" role="img" aria-label="Bobot AHP vs Kontribusi Kriteria">${grid}${bars}</svg>`;
    bindTooltips(el);
  }

  /**
   * Diverging Bar Chart (Sensitivity Delta Rank)
   */
  function renderDeltaBars(containerId, items) {
    const el = document.getElementById(containerId);
    if (!el) return;
    if (!items || items.length === 0) {
      el.innerHTML = '<div style="padding:2rem;text-align:center;color:#64748B;font-size:0.84rem;">Tidak ada pergeseran peringkat pada skenario ini (identik dengan Baseline).</div>';
      return;
    }

    const width = 620;
    const labelW = 195;
    const rightPad = 24;
    const rowH = 26;
    const barH = 15;
    const topPad = 14;
    const bottomPad = 24;
    const plotW = width - labelW - rightPad;
    const midX = labelW + plotW / 2;
    const maxAbs = Math.max(4, Math.max.apply(null, items.map(function (d) { return Math.abs(d.delta); })));
    const totalH = topPad + items.length * rowH + bottomPad;

    let svg = `<line x1="${midX.toFixed(1)}" y1="${topPad - 4}" x2="${midX.toFixed(1)}" y2="${topPad + items.length * rowH}" stroke="#64748B" stroke-width="1.2"/>`;
    [-maxAbs, 0, maxAbs].forEach(function (v) {
      const x = midX + (v / maxAbs) * (plotW / 2 - 26);
      const lbl = v > 0 ? '+' + v + ' (naik)' : v < 0 ? v + ' (turun)' : '0';
      svg += `<text x="${x.toFixed(1)}" y="${topPad + items.length * rowH + 15}" text-anchor="middle" fill="#64748B" font-size="10.5" font-family="Plus Jakarta Sans, sans-serif">${lbl}</text>`;
    });

    items.forEach(function (d, i) {
      const cy = topPad + i * rowH + rowH / 2;
      const by = cy - barH / 2;
      const len = (Math.abs(d.delta) / maxAbs) * (plotW / 2 - 28);
      const isUp = d.delta > 0;
      const bx = isUp ? midX : midX - len;
      const color = isUp ? '#059669' : '#BE123C';
      const txtX = isUp ? midX + len + 6 : midX - len - 6;
      const anchor = isUp ? 'start' : 'end';
      const sign = isUp ? '+' + d.delta : String(d.delta);
      const tip = `<strong>${d.code} — ${d.fullName}</strong><br/>Baseline: #${d.baseRank} → Uji: #${d.rank} (${sign})`;
      svg += `
        <g data-tip="${escAttr(tip)}">
          <text x="${labelW - 10}" y="${cy + 4}" text-anchor="end" fill="#1E293B" font-size="11" font-family="Plus Jakarta Sans, sans-serif">${escText(truncate(d.code + ' ' + d.shortName, 28))}</text>
          <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${Math.max(3, len).toFixed(1)}" height="${barH}" rx="3" fill="${color}"/>
          <text x="${txtX.toFixed(1)}" y="${cy + 4}" text-anchor="${anchor}" fill="${color}" font-size="10.5" font-weight="700" font-family="JetBrains Mono, monospace">${sign}</text>
        </g>`;
    });

    el.innerHTML = `<svg viewBox="0 0 ${width} ${totalH}" role="img" aria-label="Grafik Pergeseran Peringkat">${svg}</svg>`;
    bindTooltips(el);
  }

  /**
   * Single-Bank Stacked Contribution Bar (for Detail Modal)
   */
  function renderStackedContrib(containerId, wr, vi) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const colors = ['#0F2442', '#64748B', '#475569', '#C8962E', '#2563EB', '#059669'];
    const criteria = window.SPK_DATA.criteria;
    const width = 520;
    const height = 56;
    let x = 0;
    let rects = '';
    wr.forEach(function (val, j) {
      const w = (val / 1.0) * width;
      const pct = vi > 0 ? ((val / vi) * 100).toFixed(1).replace('.', ',') + '%' : '0%';
      const tip = `<strong>${criteria[j].code} — ${criteria[j].shortName}</strong><br/>W×R: ${val.toFixed(4).replace('.', ',')} (${pct} dari Vi)`;
      rects += `<rect x="${x.toFixed(1)}" y="6" width="${Math.max(0, w).toFixed(1)}" height="28" fill="${colors[j]}" data-tip="${escAttr(tip)}"/>`;
      if (w > 28) {
        rects += `<text x="${(x + w / 2).toFixed(1)}" y="24" text-anchor="middle" fill="#fff" font-size="10" font-weight="700" font-family="Plus Jakarta Sans, sans-serif" pointer-events="none">${criteria[j].code}</text>`;
      }
      x += w;
    });
    const remW = Math.max(0, width - x);
    if (remW > 0.5) {
      rects += `<rect x="${x.toFixed(1)}" y="6" width="${remW.toFixed(1)}" height="28" fill="#E2E8F0"/>`;
    }
    let ticks = '';
    [0, 0.25, 0.5, 0.75, 1.0].forEach(function (t) {
      const tx = t * width;
      const anchor = t === 0 ? 'start' : t === 1 ? 'end' : 'middle';
      ticks += `<text x="${tx.toFixed(1)}" y="49" text-anchor="${anchor}" fill="#64748B" font-size="10" font-family="JetBrains Mono, monospace">${t.toFixed(2).replace('.', ',')}</text>`;
    });

    el.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Komposisi Skor Preferensi"><clipPath id="sc-clip"><rect x="0" y="6" width="${width}" height="28" rx="6"/></clipPath><g clip-path="url(#sc-clip)">${rects}</g>${ticks}</svg>`;
    bindTooltips(el);
  }

  return {
    renderHorizontalBars: renderHorizontalBars,
    renderVerticalBars: renderVerticalBars,
    renderGroupedBars: renderGroupedBars,
    renderDeltaBars: renderDeltaBars,
    renderStackedContrib: renderStackedContrib
  };
})();
