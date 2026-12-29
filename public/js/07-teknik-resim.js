/* 07-teknik-resim.js — modüllerin ölçülü teknik resmi (ön, yan, üst görünüş + parça listesi) */
(function () {
  const f = v => +(+v).toFixed(1);
  function modules() {
    const out = [];
    Object.keys(ROOMS).forEach(r => {
      if (r === 'tv') {
        activeMods('tv').forEach(m => { const en = num(m.k + '-en'), boy = num(m.k + '-boy'); if (en && boy) out.push({ r, m: { k: m.k, name: m.n, en, boy, der: num(m.k + '-der') || m.d || 2, kp: 0, ra: Math.round(num(m.k + '-raf-adet')), panel: !!m.tvPanel } }); });
        return;
      }
      const L = layout(r);
      L.lA.concat(L.lB, L.uA, L.uB).filter(m => !m.fridge && !m.dw && !m.mirror).forEach(m => out.push({ r, m }));
    });
    return out;
  }
  // Parçalar: [x, y, z, en, yükseklik, derinlik] — sol-alt-arka köşeden
  function solids({ r, m }) {
    const t = C.panel, w = m.en, h = m.boy, d = m.der || (m.up ? 33 : 60), p = [], doors = [], fronts = [];
    const add = (x, y, z, bw, bh, bd) => p.push([x, y, z, bw, bh, bd]);
    const sides = () => { add(0, 0, 0, t, h, d); add(w - t, 0, 0, t, h, d); };
    if (m.panel) { add(0, 0, 0, w, h, d); return { w, h, d, p, doors, fronts, baza: 0 }; }
    if (m.drawer) { sides(); add(t, 0, 0, w - 2 * t, t, d); const dh = (h - 10) / m.dn; for (let i = 0; i < m.dn; i++) fronts.push([0, 10 + dh * i, w, dh]); return { w, h, d, p, doors, fronts, baza: 0 }; }
    if (m.wm) { sides(); add(t, h - t, 0, w - 2 * t, t, d); return { w, h, d, p, doors, fronts, baza: 0 }; }
    if (m.mk) { const pw = w / 4; sides(); add(0, h - t, 0, w, t, d); [pw - t, w - pw].forEach(x => add(x, h - 35, 0, t, 35 - t, d)); [0, w - pw].forEach(x => [0, 1].forEach(i => fronts.push([x, h - t - 16 * (i + 1), pw, 15]))); return { w, h, d, p, doors, fronts, baza: 0 }; }
    const c = m.ward ? wardCfg(m.k) : null, baza = c ? c.baza : r === 'vestiyer' ? 10 : 0, di = c && c.slide ? d - 10 : d;
    sides(); add(t, baza, 0, w - 2 * t, t, d); add(t, t + baza, 0, w - 2 * t, h - baza - 2 * t, .4);
    if (!m.up && ['mutfak', 'banyo', 'kahve'].includes(r) && !m.ank && !m.tall) { add(t, h - t, 0, w - 2 * t, t, 10); add(t, h - t, d - 10, w - 2 * t, t, 10); }
    else add(t, h - t, 0, w - 2 * t, t, d);
    if (baza) add(t, 0, d - t - 2, w - 2 * t, baza, t);
    const n = c ? c.n : r === 'vestiyer' ? m.dikme + 1 : 1, bw = (w - 2 * t - (n - 1) * t) / n, inner = baza + t;
    for (let i = 1; i < n; i++) add(t + i * bw + (i - 1) * t, inner, 0, t, h - t - inner, di);
    for (let i = 0; i < n; i++) {
      const x = t + i * (bw + t), shelf = y => add(x, y, 0, bw, t, di - 1), ust = h - t - (c ? c.ust : 40) - t;
      if (c) { shelf(ust); if (i === 0 || i === n - 1) for (let j = 0; j < c.ca; j++) fronts.push([x, inner + j * c.ch, bw, c.ch]); else for (let j = 1; j <= c.ra; j++) shelf(inner + (ust - inner) * j / (c.ra + 1) - t / 2); }
      else if (r === 'vestiyer') { shelf(ust); shelf(inner + 30); shelf(inner + 60 + t); }
      else if (m.ank) { shelf(h - m.ust - t); shelf(Math.max(t, h - m.ust - m.firin - 2 * t)); }
      else for (let j = 1; j <= m.ra; j++) shelf(inner + (h - t - inner) * j / (m.ra + 1) - t / 2);
    }
    for (let i = 0; i < (m.kp || 0); i++) doors.push([i * w / m.kp, baza, w / m.kp, h - baza]);
    return { w, h, d, p, doors, fronts, baza, n, bw };
  }
  function sheet(u) {
    const g = solids(u), { w, h, d } = g, m = u.m;
    const N = [5, 8, 10, 15, 20, 25, 30, 40, 50].find(n => (w + d) * 10 / n <= 150 && (h + d) * 10 / n <= 150) || 60, s = 10 / N;
    let o = '';
    const rect = (x, y, bw, bh, ex = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(bw)}" height="${f(bh)}" fill="none" stroke="#111" stroke-width=".25" ${ex}/>`;
    const text = (x, y, v, size = 2.8, ex = '') => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" text-anchor="middle" ${ex}>${esc(v)}</text>`;
    const line = (a, b, c, e) => `<line x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(e)}" stroke="#1d4ed8" stroke-width=".18"/>`;
    const tick = (x, y) => line(x - .9, y + .9, x + .9, y - .9);
    const dimH = (x1, x2, y, v) => line(x1, y, x2, y) + tick(x1, y) + tick(x2, y) + text((x1 + x2) / 2, y - .8, f(v), 2.5, 'fill="#1d4ed8"');
    const dimV = (y1, y2, x, v) => line(x, y1, x, y2) + tick(x, y1) + tick(x, y2) + text(x - .8, (y1 + y2) / 2, f(v), 2.5, `fill="#1d4ed8" transform="rotate(-90 ${f(x - .8)} ${f((y1 + y2) / 2)})"`);
    const fx = 24, fy = 28 + h * s, sx = fx + w * s + 26, ty = fy + 22, dash = 'stroke-dasharray="1.2 .8"';
    // Ön görünüş
    g.p.forEach(([x, y, , bw, bh, bd]) => { if (bd > .5) o += rect(fx + x * s, fy - (y + bh) * s, bw * s, bh * s); });
    g.fronts.forEach(([x, y, bw, bh]) => o += rect(fx + x * s, fy - (y + bh) * s, bw * s, bh * s) + line(fx + (x + bw * .35) * s, fy - (y + bh / 2) * s, fx + (x + bw * .65) * s, fy - (y + bh / 2) * s));
    g.doors.forEach(([x, y, bw, bh]) => o += rect(fx + x * s, fy - (y + bh) * s, bw * s, bh * s, dash) + `<polyline points="${f(fx + (x + bw) * s)},${f(fy - (y + bh) * s)} ${f(fx + x * s)},${f(fy - (y + bh / 2) * s)} ${f(fx + (x + bw) * s)},${f(fy - y * s)}" fill="none" stroke="#888" stroke-width=".15" ${dash}/>`);
    o += dimH(fx, fx + w * s, fy + 7, w) + dimV(fy - h * s, fy, fx - 12, h);
    // iç ölçü zinciri: ilk bölmedeki yatay parçaların arasındaki net boşluklar
    const bars = g.p.filter(q => q[0] <= C.panel + .1 && q[3] > C.panel && q[5] > 1).concat(g.fronts.filter(q => q[0] < C.panel + .1).map(q => [0, q[1], 0, 9, q[3]])).map(q => [q[1], q[1] + q[4]]).sort((a, b) => a[0] - b[0]);
    for (let i = 1, top = bars[0]?.[1]; i < bars.length; i++) { if (bars[i][0] - top > 3) o += dimV(fy - bars[i][0] * s, fy - top * s, fx - 4, bars[i][0] - top); top = Math.max(top, bars[i][1]); }
    if (!m.panel) { const n = g.n || 1, bw = g.bw || w - 2 * C.panel; for (let i = 0; i < n; i++) { const x = C.panel + i * (bw + C.panel); o += dimH(fx + x * s, fx + (x + bw) * s, fy - h * s - 4, bw); } }
    // Yan görünüş (kesit) ve üst görünüş
    o += rect(sx, fy - h * s, d * s, h * s, 'stroke-width=".4"');
    g.p.filter(q => q[3] > C.panel + .1).forEach(([, y, z, , bh, bd]) => o += rect(sx + z * s, fy - (y + bh) * s, Math.max(.2, bd * s), bh * s, dash));
    o += dimH(sx, sx + d * s, fy + 7, d) + dimV(fy - h * s, fy, sx + d * s + 8, h);
    o += rect(fx, ty, w * s, d * s, 'stroke-width=".4"') + g.p.filter(q => q[3] <= C.panel + .1).map(([x, , z, bw, , bd]) => rect(fx + x * s, ty + z * s, bw * s, bd * s, dash)).join('') + dimH(fx, fx + w * s, ty + d * s + 6, w) + dimV(ty, ty + d * s, fx - 4, d);
    o += text(fx + w * s / 2, 17, 'ÖN GÖRÜNÜŞ', 3, 'font-weight="700"') + text(sx + d * s / 2, 17, 'YAN KESİT', 3, 'font-weight="700"') + text(fx + w * s / 2, ty - 2, 'ÜST GÖRÜNÜŞ', 3, 'font-weight="700"');
    // Parça listesi
    const sec = ROOMS[u.r][0], all = S.calc.parts.filter(q => q.sec === sec && q.mod === (m.drawer ? 'Çekmece' : m.name)), parts = all.slice(0, 24);
    o += rect(196, 8, 93, 6 + (parts.length + 1) * 5) + text(242, 12.5, 'PARÇA LİSTESİ (cm)', 3, 'font-weight="700"');
    parts.forEach((q, i) => { const y = 19 + i * 5; o += `<text x="198" y="${y}" font-size="2.6">${i + 1}. ${esc(q.part.slice(0, 32))}</text>` + text(266, y, `${q.en} × ${q.boy}`, 2.6) + text(284, y, q.adet + ' ad', 2.6); });
    if (all.length > 24) o += text(242, 19 + 24 * 5, `+${all.length - 24} parça daha: Kesim listesine bakın`, 2.6);
    // Antet
    const antet = [['Firma', $('d-firma')?.value || 'KIRLANGIÇ'], ['Müşteri', $('d-name')?.value || '-'], ['Modül', `${sec} • ${m.name}`], ['Malzeme', `${C.kapak} • ${C.panel * 10} mm`], ['Ölçek', `1:${N} (A4 yatay) • ölçüler cm`], ['Tarih', new Date().toLocaleDateString('tr-TR')]];
    antet.forEach(([k, v], i) => { const y = 166 + i * 6; o += rect(196, y, 93, 6) + `<text x="198" y="${y + 4}" font-size="2.6" font-weight="700">${k}</text><text x="218" y="${y + 4}" font-size="2.8">${esc(String(v).slice(0, 45))}</text>`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 297 210" font-family="sans-serif" fill="#111" style="width:100%;height:auto;background:#fff;border:1px solid #cbd5e1"><rect x="4" y="4" width="289" height="202" fill="none" stroke="#111" stroke-width=".5"/>${o}</svg>`;
  }
  let list = [];
  function render(all) {
    if (!S.calc) return;
    list = modules();
    const pick = $('tr-mod'), prev = pick.value;
    pick.innerHTML = list.map((u, i) => `<option value="${u.r}|${u.m.k}">${esc(ROOMS[u.r][0])} • ${esc(u.m.name)} (${u.m.en}×${u.m.boy})</option>`).join('');
    if (list.some(u => u.r + '|' + u.m.k === prev)) pick.value = prev;
    const chosen = all ? list : list.filter(u => u.r + '|' + u.m.k === pick.value);
    $('tr-sheet').innerHTML = chosen.map(u => `<div class="tr-page">${sheet(u)}</div>`).join('') || '<div class="p-4 text-center text-xs text-slate-500">Önce bir modüle ölçü girin.</div>';
  }
  window.trPrint = all => {
    render(all); if (!list.length) return toast('Önce ölçü girin.');
    document.body.classList.add('tr-print');
    window.addEventListener('afterprint', () => { document.body.classList.remove('tr-print'); render(); }, { once: true });
    window.print();
  };
  window.trSvg = () => { const svg = $('tr-sheet').querySelector('svg'); if (!svg) return toast('Önce ölçü girin.'); dl('teknik-resim-' + $('tr-mod').value.replace('|', '-') + '.svg', new XMLSerializer().serializeToString(svg), 'image/svg+xml'); };
  window.trRender = () => render();

  // Sekmeyi ekle
  const css = document.createElement('style');
  css.textContent = `@media print { body.tr-print #side, body.tr-print header, body.tr-print #main > section:not(#t-tr), body.tr-print #t-tr .no-print { display: none !important; }
    body.tr-print * { visibility: hidden; } body.tr-print #tr-sheet, body.tr-print #tr-sheet * { visibility: visible; }
    body.tr-print #app, body.tr-print #app > div, body.tr-print #main, body.tr-print #t-tr { display: block; max-width: none; margin: 0; padding: 0; border: 0; box-shadow: none; }
    body.tr-print .tr-page { break-after: page; } body.tr-print .tr-page:last-child { break-after: auto; } @page { size: A4 landscape; margin: 5mm; } }`;
  document.head.appendChild(css);
  const sec = document.createElement('section');
  sec.id = 't-tr'; sec.className = 'tab hidden ' + box;
  sec.innerHTML = `<div class="no-print flex flex-wrap items-center gap-2 text-xs font-bold"><h2 class="font-bold text-lg mr-auto">Teknik Resim</h2><select id="tr-mod" onchange="trRender()" class="border rounded-lg px-2 py-1.5"></select><button onclick="trPrint()" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white">PDF / Yazdır</button><button onclick="trPrint(true)" class="px-3 py-1.5 rounded-lg bg-indigo-600 text-white">Tümünü yazdır</button><button onclick="trSvg()" class="px-3 py-1.5 rounded-lg bg-slate-800 text-white">SVG indir</button></div><div id="tr-sheet" class="space-y-2"></div>`;
  $('main').appendChild(sec);
  const oldTabs = window.buildTabs, oldGo = window.goTab, oldCalc = window.recalc;
  window.buildTabs = function () {
    oldTabs();
    const b = document.createElement('button');
    b.textContent = 'Teknik Resim'; b.onclick = () => goTab('tr');
    b.className = 'px-3 py-2 rounded-xl text-xs font-bold ' + (S.tab === 'tr' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300');
    $('tabs').appendChild(b);
  };
  window.goTab = function (t) { oldGo(t); if (t === 'tr') render(); };
  window.recalc = function () { oldCalc(); if (S.tab === 'tr') render(); };
  buildTabs();
})();
