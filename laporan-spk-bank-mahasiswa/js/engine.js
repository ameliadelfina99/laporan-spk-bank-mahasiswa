/* ==========================================================================
   ENGINE.JS — Mesin Perhitungan AHP, SAW, & Analisis Sensitivitas
   Diverifikasi presisi 4 desimal terhadap formula Excel & laporan PDF
   ========================================================================== */

window.SPK_ENGINE = (function () {
  'use strict';

  const RI_TABLE = { 1: 0, 2: 0, 3: 0.58, 4: 0.90, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49 };

  function fmt(num, digits) {
    if (num === null || num === undefined || Number.isNaN(num)) return '—';
    const d = digits === undefined ? 4 : digits;
    return Number(num).toFixed(d).replace('.', ',');
  }

  function fmtPct(num, digits) {
    if (num === null || num === undefined || Number.isNaN(num)) return '—';
    const d = digits === undefined ? 2 : digits;
    return (Number(num) * 100).toFixed(d).replace('.', ',') + '%';
  }

  function fmtRp(num) {
    if (num === null || num === undefined || Number.isNaN(num)) return '—';
    const n = Math.round(Number(num));
    return 'Rp' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function fmtBunga(num) {
    if (num === null || num === undefined || Number.isNaN(num)) return '—';
    return Number(num).toFixed(2).replace('.', ',') + '%';
  }

  function fmtSaaty(val) {
    const fracs = [
      [1 / 9, '1/9'], [1 / 8, '1/8'], [1 / 7, '1/7'], [1 / 6, '1/6'],
      [1 / 5, '1/5'], [1 / 4, '1/4'], [1 / 3, '1/3'], [0.5, '1/2']
    ];
    for (let k = 0; k < fracs.length; k++) {
      if (Math.abs(val - fracs[k][0]) < 0.002) return fracs[k][1];
    }
    if (Math.abs(val - Math.round(val)) < 0.001) return String(Math.round(val));
    return fmt(val, 3);
  }

  function parseSaaty(input) {
    if (typeof input === 'number' && input > 0) return input;
    const s = String(input || '').trim().replace(',', '.');
    if (!s) return 1;
    if (s.includes('/')) {
      const parts = s.split('/');
      if (parts.length === 2) {
        const a = parseFloat(parts[0]);
        const b = parseFloat(parts[1]);
        if (a > 0 && b > 0) return a / b;
      }
    }
    const v = parseFloat(s);
    if (v > 0 && v <= 9) return v;
    return 1;
  }

  function computeRanks(scores) {
    const eps = 1e-12;
    return scores.map(function (s) {
      let higher = 0;
      for (let i = 0; i < scores.length; i++) {
        if (scores[i] > s + eps) higher++;
      }
      return higher + 1;
    });
  }

  function computeAHP(responses, mode) {
    const n = 6;
    const pairs = window.SPK_DATA.ahpPairs;
    const activeCount = mode === 'pdf' ? 1 : 5;
    const A = Array.from({ length: n }, function () { return Array(n).fill(1); });
    const geoMeans = [];

    for (let p = 0; p < pairs.length; p++) {
      const pair = pairs[p];
      const row = responses[p] || [1, 1, 1, 1, 1];
      const vals = [];
      for (let r = 0; r < activeCount; r++) {
        const v = Number(row[r]);
        if (v > 0) vals.push(v);
      }
      const prod = vals.reduce(function (acc, v) { return acc * v; }, 1);
      const gm = vals.length > 0 ? Math.pow(prod, 1 / vals.length) : 1;
      geoMeans.push(gm);
      A[pair.i][pair.j] = gm;
      A[pair.j][pair.i] = 1 / gm;
    }

    const colSums = Array(n).fill(0);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) colSums[j] += A[i][j];
    }

    const norm = Array.from({ length: n }, function (_, i) {
      return Array.from({ length: n }, function (_, j) {
        return A[i][j] / colSums[j];
      });
    });

    const rowSums = norm.map(function (row) {
      return row.reduce(function (a, b) { return a + b; }, 0);
    });
    const weights = rowSums.map(function (s) { return s / n; });
    const ranks = computeRanks(weights);

    const aw = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) aw[i] += A[i][j] * weights[j];
    }
    const eigen = aw.map(function (val, i) { return val / weights[i]; });
    const lambdaMax = eigen.reduce(function (a, b) { return a + b; }, 0) / n;
    const ci = (lambdaMax - n) / (n - 1);
    const ri = RI_TABLE[n];
    const cr = ci / ri;

    return {
      n: n,
      activeCount: activeCount,
      geoMeans: geoMeans,
      matrix: A,
      colSums: colSums,
      norm: norm,
      rowSums: rowSums,
      weights: weights,
      ranks: ranks,
      aw: aw,
      eigen: eigen,
      lambdaMax: lambdaMax,
      ci: ci,
      ri: ri,
      cr: cr,
      isValid: cr <= 0.10
    };
  }

  function toScale(bank) {
    const c1 = Number(bank.c1);
    const c2 = Number(bank.c2);
    const c3 = Number(bank.c3);
    const c4 = Number(bank.c4);
    const c5 = Number(bank.c5);
    const c6 = Number(bank.c6);

    const x1 = c1 <= 0 ? 1 : c1 <= 5000 ? 2 : c1 <= 10000 ? 3 : c1 <= 15000 ? 4 : 5;
    const x2 = c2 <= 0 ? 1 : c2 <= 50000 ? 2 : c2 <= 100000 ? 3 : c2 <= 250000 ? 4 : 5;
    const x3 = c3 <= 0 ? 1 : c3 <= 10000 ? 2 : c3 <= 25000 ? 3 : c3 <= 50000 ? 4 : 5;
    const x4 = c4 <= 0 ? 1 : c4 <= 0.5 ? 2 : c4 <= 2.0 ? 3 : c4 <= 4.0 ? 4 : 5;
    const x5 = Math.max(1, Math.min(4, Math.round(c5)));
    const x6 = Math.max(1, Math.min(5, Math.round(c6)));
    return [x1, x2, x3, x4, x5, x6];
  }

  function computeSAW(banks, weights) {
    const criteria = window.SPK_DATA.criteria;
    const m = banks.length;
    const n = 6;
    if (m === 0) {
      return { X: [], mins: Array(n).fill(1), maxs: Array(n).fill(1), R: [], items: [], sorted: [], contributions: [], byType: [], avgVi: 0 };
    }

    const X = banks.map(toScale);
    const mins = Array.from({ length: n }, function (_, j) {
      return Math.min.apply(null, X.map(function (r) { return r[j]; }));
    });
    const maxs = Array.from({ length: n }, function (_, j) {
      return Math.max.apply(null, X.map(function (r) { return r[j]; }));
    });

    const R = X.map(function (row) {
      return row.map(function (val, j) {
        return criteria[j].type === 'Cost' ? mins[j] / val : val / maxs[j];
      });
    });

    const WR = R.map(function (row) {
      return row.map(function (val, j) { return val * weights[j]; });
    });

    const scores = WR.map(function (row) {
      return row.reduce(function (a, b) { return a + b; }, 0);
    });
    const ranks = computeRanks(scores);

    const items = banks.map(function (b, idx) {
      const rank = ranks[idx];
      const rec = rank <= 3 ? 'Top 3 Rekomendasi' : rank <= 10 ? 'Rekomendasi Baik' : 'Alternatif Lainnya';
      const tieBreak = scores[idx] + (m + 1 - (idx + 1)) * 1e-8;
      return {
        index: idx,
        bank: b,
        fullName: b.bank + ' — ' + b.produk,
        x: X[idx],
        r: R[idx],
        wr: WR[idx],
        vi: scores[idx],
        rank: rank,
        tieBreak: tieBreak,
        recommendation: rec
      };
    });

    const sorted = items.slice().sort(function (a, b) {
      if (Math.abs(b.vi - a.vi) > 1e-12) return b.vi - a.vi;
      return a.index - b.index;
    });

    const avgVi = scores.reduce(function (a, b) { return a + b; }, 0) / m;

    const contributions = criteria.map(function (c, j) {
      const mean = WR.reduce(function (acc, row) { return acc + row[j]; }, 0) / m;
      return {
        code: c.code,
        name: c.name,
        shortName: c.shortName,
        weight: weights[j],
        meanWR: mean,
        share: avgVi > 0 ? mean / avgVi : 0,
        role: c.role
      };
    });

    const types = ['Digital', 'Syariah', 'Konvensional'];
    const byType = types.map(function (t) {
      const subset = items.filter(function (it) { return it.bank.jenis === t; });
      const avg = subset.length > 0 ? subset.reduce(function (a, it) { return a + it.vi; }, 0) / subset.length : 0;
      const top5 = subset.filter(function (it) { return it.rank <= 5; });
      return {
        jenis: t,
        count: subset.length,
        avgVi: avg,
        top5Count: top5.length,
        top5Codes: top5.map(function (it) { return it.bank.code; }),
        best: subset.slice().sort(function (a, b) { return b.vi - a.vi; })[0] || null
      };
    });

    return { X: X, mins: mins, maxs: maxs, R: R, items: items, sorted: sorted, contributions: contributions, byType: byType, avgVi: avgVi };
  }

  function adjustWeights(baseWeights, targetIdx, newVal) {
    if (targetIdx === null || targetIdx === undefined || newVal === null || newVal === undefined) {
      return baseWeights.slice();
    }
    const clamped = Math.max(0.01, Math.min(0.85, Number(newVal)));
    const oldVal = baseWeights[targetIdx];
    const denom = 1 - oldVal;
    if (denom <= 1e-9) return baseWeights.slice();
    const factor = (1 - clamped) / denom;
    return baseWeights.map(function (w, j) {
      return j === targetIdx ? clamped : w * factor;
    });
  }

  function stabilityInfo(changed, total) {
    if (total === 0) return { label: '—', tone: 'neutral' };
    if (changed === 0) return { label: 'Identik (Baseline)', tone: 'neutral' };
    if (changed <= 5) return { label: 'Sangat Stabil', tone: 'emerald' };
    if (changed <= 15) return { label: 'Cukup Stabil', tone: 'blue' };
    if (changed <= 20) return { label: 'Moderat', tone: 'amber' };
    return { label: 'Sensitif', tone: 'rose' };
  }

  function computeSensitivityScenario(sawBase, targetIdx, newVal) {
    const baseWeights = window.__lastWeights || [];
    const W = adjustWeights(baseWeights, targetIdx, newVal);
    return evalScenarioWithWeights(sawBase, W);
  }

  function evalScenarioWithWeights(sawBase, weights) {
    const scores = sawBase.R.map(function (row) {
      return row.reduce(function (acc, val, j) { return acc + val * weights[j]; }, 0);
    });
    const ranks = computeRanks(scores);
    const deltas = ranks.map(function (rk, i) { return sawBase.items[i].rank - rk; });
    const changed = deltas.filter(function (d) { return d !== 0; }).length;
    const rows = sawBase.items.map(function (it, i) {
      return {
        code: it.bank.code,
        jenis: it.bank.jenis,
        fullName: it.fullName,
        baseVi: it.vi,
        baseRank: it.rank,
        vi: scores[i],
        rank: ranks[i],
        delta: deltas[i]
      };
    });
    return {
      weights: weights,
      scores: scores,
      ranks: ranks,
      deltas: deltas,
      changed: changed,
      total: sawBase.items.length,
      stability: stabilityInfo(changed, sawBase.items.length),
      rows: rows
    };
  }

  function computeAllSensitivity(sawBase, baseWeights) {
    const wS1 = adjustWeights(baseWeights, 0, 0.25);
    const wS2 = adjustWeights(baseWeights, 3, 0.35);
    const wS3 = adjustWeights(baseWeights, 5, 0.35);
    return {
      base: evalScenarioWithWeights(sawBase, baseWeights),
      s1: evalScenarioWithWeights(sawBase, wS1),
      s2: evalScenarioWithWeights(sawBase, wS2),
      s3: evalScenarioWithWeights(sawBase, wS3)
    };
  }

  function downloadCSV(filename, headers, rows) {
    function esc(val) {
      const s = String(val === null || val === undefined ? '' : val);
      if (s.includes(',') || s.includes('"') || s.includes('\n')) {
        return '"' + s.replace(/"/g, '""') + '"';
      }
      return s;
    }
    const lines = [headers.map(esc).join(',')].concat(
      rows.map(function (r) { return r.map(esc).join(','); })
    );
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return {
    fmt: fmt,
    fmtPct: fmtPct,
    fmtRp: fmtRp,
    fmtBunga: fmtBunga,
    fmtSaaty: fmtSaaty,
    parseSaaty: parseSaaty,
    computeAHP: computeAHP,
    toScale: toScale,
    computeSAW: computeSAW,
    adjustWeights: adjustWeights,
    stabilityInfo: stabilityInfo,
    evalScenarioWithWeights: evalScenarioWithWeights,
    computeAllSensitivity: computeAllSensitivity,
    computeSensitivityScenario: computeSensitivityScenario,
    downloadCSV: downloadCSV
  };
})();
