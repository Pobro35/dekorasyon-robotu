/* nesting.js — KIRLANGIÇ plaka yerleşim modülü */
(function (root) {
  'use strict';
  const EPS = 1e-6;
  const DEFAULTS = { sheetW: 366, sheetH: 183, kerf: 0.3, margin: 1, allowRotate: true, sheetFor: null, skipMats: ['Cam Kapak'] };
  function expand(parts, skip) {
    const items = []; let id = 1;
    parts.forEach(p => { if (skip.includes(p.mat)) return; const n = Math.round(p.adet); for (let i = 0; i < n; i++) items.push({ id: id++, w: p.en, h: p.boy, area: p.en * p.boy, part: p }); });
    return items;
  }
  function newBin(W, H, k) { return { free: [{ x: 0, y: 0, w: W + k, h: H + k }], placed: [] }; }
  const SORTS = [(a, b) => b.area - a.area, (a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || b.area - a.area, (a, b) => b.h - a.h || b.w - a.w, (a, b) => b.w - a.w || b.h - a.h];
  // Giyotin yerleşim: her kesim parçayı boydan boya ayırır; artıklar büyük parça halinde kalır
  function place(bins, it, o, fit, split) {
    const rot = o.allowRotate && it.part.grain !== 'fixed' && it.w !== it.h;
    for (const bin of bins) {
      let best = null;
      bin.free.forEach((f, i) => {
        for (const r of rot ? [false, true] : [false]) {
          const w = r ? it.h : it.w, h = r ? it.w : it.h, fw = w + o.kerf, fh = h + o.kerf;
          if (fw > f.w + EPS || fh > f.h + EPS) continue;
          const sc = fit === 0 ? f.w * f.h - fw * fh : fit === 1 ? Math.min(f.w - fw, f.h - fh) : f.y * 1000 + f.x;
          if (!best || sc < best.sc) best = { i, f, w, h, fw, fh, r, sc };
        }
      });
      if (!best) continue;
      const { f, fw, fh } = best, dw = f.w - fw, dh = f.h - fh;
      // yatay kesim: alt artık tam genişlikte; dikey kesim: sağ artık tam yükseklikte
      const yatay = split === 0 ? true : split === 1 ? false : split === 2 ? dw < dh : split === 3 ? dw >= dh : dw * f.h < dh * f.w;
      bin.free.splice(best.i, 1);
      if (dw > EPS) bin.free.push({ x: f.x + fw, y: f.y, w: dw, h: yatay ? fh : f.h });
      if (dh > EPS) bin.free.push({ x: f.x, y: f.y + fh, w: yatay ? f.w : fw, h: dh });
      bin.placed.push({ x: f.x + o.margin, y: f.y + o.margin, w: best.w, h: best.h, rot: best.r, item: it });
      return true;
    }
    return false;
  }
  function packOnce(list, W, H, o, fit, split) {
    const bins = [], unplaced = [];
    list.forEach(it => { if (place(bins, it, o, fit, split)) return; const bin = newBin(W, H, o.kerf); if (place([bin], it, o, fit, split)) bins.push(bin); else unplaced.push(it); });
    const used = b => b.placed.reduce((u, p) => u + p.w * p.h, 0);
    // puan: plakalar sıkı dolsun, kalan boşluk tek büyük parça olsun
    const score = bins.reduce((a, b) => a + used(b) ** 2 + 0.6 * Math.max(0, ...b.free.map(f => f.w * f.h)) ** 2, 0);
    return { bins, unplaced, score };
  }
  function packGroup(items, W, H, o) {
    let best = null, seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const tryList = (list, fit, split) => {
      const r = packOnce(list, W, H, o, fit, split);
      if (!best || r.unplaced.length < best.unplaced.length || (r.unplaced.length === best.unplaced.length && (r.bins.length < best.bins.length || (r.bins.length === best.bins.length && r.score > best.score)))) best = r;
    };
    const L = v => Math.max(v.w, v.h), S2 = v => Math.min(v.w, v.h);
    const sorts = SORTS.concat([(a, b) => S2(b) - S2(a) || L(b) - L(a), (a, b) => L(b) - L(a) || S2(b) - S2(a)]).map(c => items.slice().sort(c));
    sorts.forEach(l => [0, 1, 2].forEach(f => [0, 1, 2, 3, 4].forEach(sp => tryList(l, f, sp))));
    const tries = items.length > 150 ? 300 : 2500;
    for (let i = 0; i < tries; i++) {
      const l = sorts[i % sorts.length].map((it, n) => [n + rnd() * (2 + i % 9), it]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
      tryList(l, (i >> 2) % 3, (i >> 1) % 5);
    }
    return best;
  }
  const memo = new Map(); // aynı parça listesi tekrar hesaplanmasın
  function packCached(items, W, H, o) {
    const key = JSON.stringify([W, H, o.kerf, items.map(i => [i.w, i.h, i.part.grain])]);
    let r = memo.get(key);
    if (!r) { r = packGroup(items, W, H, o); if (memo.size > 30) memo.clear(); memo.set(key, r); return r; }
    const byId = new Map(); const sorted = items.slice(); // etiketleri güncel parçalara bağla
    sorted.forEach(it => { const k = it.w + 'x' + it.h; (byId.get(k) || byId.set(k, []).get(k)).push(it); });
    const take = old => byId.get(old.w + 'x' + old.h).shift();
    return { bins: r.bins.map(b => ({ free: b.free, placed: b.placed.map(p => ({ ...p, item: take(p.item) })) })), unplaced: r.unplaced.map(take) };
  }
  function nest(parts, opts) {
    const o = Object.assign({}, DEFAULTS, opts || {}), items = expand(parts, o.skipMats), byMat = {};
    items.forEach(it => { (byMat[it.part.mat] = byMat[it.part.mat] || []).push(it); });
    const groups = []; let totalSheets = 0, usedArea = 0, sheetArea = 0, unplacedCount = 0;
    Object.keys(byMat).forEach(mat => {
      const sz = (o.sheetFor && o.sheetFor(mat)) || { w: o.sheetW, h: o.sheetH };
      const r = packCached(byMat[mat], sz.w - 2 * o.margin, sz.h - 2 * o.margin, o);
      const sheets = r.bins.map((b, i) => { const used = b.placed.reduce((s, p) => s + p.w * p.h, 0); return { no: i + 1, placed: b.placed, used, free: b.free.filter(f => f.w >= 10 && f.h >= 10).map(f => ({ x: f.x + o.margin, y: f.y + o.margin, w: f.w - o.kerf, h: f.h - o.kerf })), utilization: used / (sz.w * sz.h) }; });
      sheets.forEach(s => { usedArea += s.used; sheetArea += sz.w * sz.h; });
      totalSheets += sheets.length; unplacedCount += r.unplaced.length;
      groups.push({ mat, sheetW: sz.w, sheetH: sz.h, sheets, unplaced: r.unplaced });
    });
    return { groups, totals: { sheets: totalSheets, utilization: sheetArea ? usedArea / sheetArea : 0, unplaced: unplacedCount }, options: o };
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function colorFor(name) { let h = 0; for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 55% 42%)`; }
  const f1 = n => Number(n.toFixed(1));
  function sheetSvg(sheet, W, H) {
    const rects = sheet.placed.map(p => {
      const it = p.item, minD = Math.min(p.w, p.h), fs = Math.max(2.5, Math.min(8, minD / 3, p.w / 8));
      const label = minD < 14 ? `${it.id}` : `${it.id} • ${f1(p.w)}×${f1(p.h)}`;
      const title = `${esc(it.part.sec)} / ${esc(it.part.mod)} / ${esc(it.part.part)} — ${f1(p.w)}×${f1(p.h)}${p.rot ? ' (döndü)' : ''}`;
      return `<g><title>${title}</title><rect x="${f1(p.x)}" y="${f1(p.y)}" width="${f1(p.w)}" height="${f1(p.h)}" fill="${colorFor(it.part.part)}" stroke="#e2e8f0" stroke-width="0.5"/><text x="${f1(p.x + p.w / 2)}" y="${f1(p.y + p.h / 2)}" text-anchor="middle" dominant-baseline="middle" font-size="${f1(fs)}" fill="#fff" font-weight="700">${label}</text></g>`;
    }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" class="w-full h-auto bg-slate-700 rounded-lg" role="img">${rects}${(sheet.free || []).map(f => `<rect x="${f1(f.x)}" y="${f1(f.y)}" width="${f1(f.w)}" height="${f1(f.h)}" fill="none" stroke="#fbbf24" stroke-width="0.7" stroke-dasharray="3 2"/>` + (f.w > 34 && f.h > 9 ? `<text x="${f1(f.x + f.w / 2)}" y="${f1(f.y + f.h / 2)}" text-anchor="middle" dominant-baseline="middle" font-size="5.5" fill="#fbbf24">artık ${f1(f.w)}×${f1(f.h)}</text>` : '')).join('')}</svg>`;
  }
  function renderHtml(res) {
    if (!res.groups.length) return '<div class="text-xs text-slate-400 p-3">Henüz yerleştirilecek parça yok.</div>';
    const pct = v => (v * 100).toFixed(0);
    let html = `<div class="text-xs text-slate-300 mb-2">Toplam <strong>${res.totals.sheets}</strong> plaka • Ortalama doluluk <strong>%${pct(res.totals.utilization)}</strong> • Testere payı ${f1(res.options.kerf * 10)} mm</div>`;
    res.groups.forEach(g => {
      html += `<div class="mb-4"><div class="text-sm font-bold text-white mb-1">${esc(g.mat)} — ${g.sheets.length} plaka (${g.sheetW}×${g.sheetH} cm)</div>`;
      if (g.unplaced.length) html += `<div class="text-xs font-bold text-rose-300 bg-rose-950/60 border border-rose-800 rounded p-2 mb-2">⚠ Plakaya sığmayan ${g.unplaced.length} parça: ${g.unplaced.slice(0, 6).map(u => esc(u.part.part) + ' ' + u.w + '×' + u.h).join(', ')}</div>`;
      g.sheets.forEach(s => { html += `<div class="mb-2"><div class="text-[11px] text-slate-300 mb-0.5">Plaka ${s.no} • %${pct(s.utilization)} dolu • ${s.placed.length} parça</div>${sheetSvg(s, g.sheetW, g.sheetH)}</div>`; });
      html += '</div>';
    });
    return html;
  }
  function toCsv(res) {
    const rows = [['Malzeme', 'Plaka', 'Etiket', 'Bolum', 'Modul', 'Parca', 'En_cm', 'Boy_cm', 'X_cm', 'Y_cm', 'Dondu']];
    res.groups.forEach(g => g.sheets.forEach(s => s.placed.forEach(p => rows.push([g.mat, s.no, p.item.id, p.item.part.sec, p.item.part.mod, p.item.part.part, f1(p.w), f1(p.h), f1(p.x), f1(p.y), p.rot ? 'E' : 'H']))));
    return '\uFEFF' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n');
  }
  const api = { nest, renderHtml, toCsv, sheetSvg, DEFAULTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Nesting = api;
})(typeof window !== 'undefined' ? window : globalThis);
