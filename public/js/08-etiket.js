/* 08-etiket.js — kesim planıyla aynı numaralı parça etiketleri (A4, 3×8 = 24 etiket, 70×37 mm) */
(function () {
  const f = v => +(+v).toFixed(1);
  const key = p => [p.mat, p.en, p.boy].join('|');
  function bant(p) {
    const cm = p.adet ? p.pvcM * 100 / p.adet : 0;
    if (cm < .5) return 'Bant yok';
    const yakin = v => Math.abs(cm - v) < 1.5;
    if (yakin(2 * (p.en + p.boy))) return 'Bant: 4 kenar';
    if (yakin(p.en)) return `Bant: 1 kenar (${f(p.en)})`;
    if (yakin(p.boy)) return `Bant: 1 kenar (${f(p.boy)})`;
    if (yakin(2 * p.en)) return `Bant: 2 kenar (${f(p.en)})`;
    if (yakin(2 * p.boy)) return `Bant: 2 kenar (${f(p.boy)})`;
    return `Bant: ${f(cm)} cm`;
  }
  function labels() {
    // Kesim listesinde birleştirilen eş ölçüler, etikette tekrar modül modül ayrılır
    const havuz = {};
    S.calc.parts.forEach(p => { for (let i = 0; i < p.adet; i++) (havuz[key(p)] = havuz[key(p)] || []).push(p); });
    const al = (it, plaka) => ({ no: it.id, plaka, p: (havuz[key(it.part)] || []).shift() || it.part, en: it.part.en, boy: it.part.boy });
    const out = [];
    S.calc.res.groups.forEach(g => {
      g.sheets.forEach(s => s.placed.map(x => x.item).sort((a, b) => a.id - b.id).forEach(it => out.push(al(it, s.no))));
      g.unplaced.forEach(it => out.push(al(it, null)));
    });
    return out;
  }
  function etiket(e, musteri) {
    const p = e.p;
    return `<div class="et"><div class="et-ust"><b>#${e.no}</b><span>${e.plaka ? 'Plaka ' + e.plaka : 'SIĞMADI'} • ${esc(p.mat)}</span></div>
      <div class="et-olcu">${f(e.en)} × ${f(e.boy)}</div>
      <div class="et-yazi"><b>${esc(p.sec)} • ${esc(p.mod)}</b></div><div class="et-yazi">${esc(p.part)}</div>
      <div class="et-alt"><span>${bant(p)}</span><span>${esc(musteri)}</span></div></div>`;
  }
  function render() {
    if (!S.calc) return;
    const all = labels(), pick = $('et-sec'), prev = pick.value;
    const secs = [...new Set(all.map(e => e.p.sec))];
    pick.innerHTML = '<option value="">Tüm bölümler</option>' + secs.map(x => `<option>${esc(x)}</option>`).join('');
    if (secs.includes(prev)) pick.value = prev;
    const list = all.filter(e => !pick.value || e.p.sec === pick.value), musteri = $('d-name')?.value || '';
    const pages = [];
    for (let i = 0; i < list.length; i += 24) pages.push(`<div class="et-sayfa">${list.slice(i, i + 24).map(e => etiket(e, musteri)).join('')}</div>`);
    $('et-list').innerHTML = pages.join('') || '<div class="p-4 text-center text-xs text-slate-500">Henüz kesilecek parça yok.</div>';
    $('et-say').textContent = list.length ? `${list.length} etiket • ${pages.length} sayfa` : '';
  }
  window.etRender = render;
  window.etPrint = () => {
    render();
    if (!$('et-list').querySelector('.et')) return toast('Önce ölçü girin.');
    document.body.classList.add('et-print');
    window.addEventListener('afterprint', () => document.body.classList.remove('et-print'), { once: true });
    window.print();
  };

  const css = document.createElement('style');
  css.textContent = `.et-sayfa { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 6px; margin-bottom: 6px; }
    .et { border: 1px dashed #94a3b8; border-radius: 6px; padding: 5px 7px; background: #fff; color: #000; font-size: 10px; line-height: 1.25; overflow: hidden; }
    .et-ust, .et-alt { display: flex; justify-content: space-between; gap: 4px; } .et-ust b { font-size: 13px; }
    .et-olcu { font-size: 18px; font-weight: 900; text-align: center; } .et-yazi { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    @media print {
      @page etiket { size: A4 portrait; margin: 0; }
      body.et-print { background: #fff; margin: 0; } body.et-print * { visibility: hidden; } body.et-print #et-list, body.et-print #et-list * { visibility: visible; }
      body.et-print header, body.et-print #side, body.et-print #main > section:not(#t-et), body.et-print #t-et .no-print { display: none !important; }
      body.et-print #app, body.et-print #app > div, body.et-print #main, body.et-print #t-et, body.et-print #et-list { display: block; max-width: none; margin: 0; padding: 0; border: 0; box-shadow: none; }
      body.et-print .et-sayfa { page: etiket; display: grid; grid-template-columns: repeat(3, 70mm); grid-auto-rows: 37mm; gap: 0; margin: 0; break-after: page; }
      body.et-print .et-sayfa:last-child { break-after: auto; }
      body.et-print .et { border: 0; border-radius: 0; padding: 3mm 4mm; font-size: 8pt; box-sizing: border-box; } body.et-print .et-olcu { font-size: 15pt; }
    }`;
  document.head.appendChild(css);
  const sec = document.createElement('section');
  sec.id = 't-et'; sec.className = 'tab hidden ' + box;
  sec.innerHTML = `<div class="no-print flex flex-wrap items-center gap-2 text-xs font-bold"><h2 class="font-bold text-lg mr-auto">Parça Etiketleri</h2><span id="et-say" class="text-slate-500"></span><select id="et-sec" onchange="etRender()" class="border rounded-lg px-2 py-1.5"></select><button onclick="etPrint()" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white">Etiketleri yazdır</button></div><p class="no-print text-[11px] text-slate-500">Numaralar Kesim &amp; Plaka sekmesindeki parça numaralarıyla aynıdır. A4, 24’lü (70×37 mm) etiket kâğıdı; yazdırırken ölçek %100 olsun.</p><div id="et-list"></div>`;
  $('main').appendChild(sec);
  const oldTabs = window.buildTabs, oldGo = window.goTab, oldCalc = window.recalc;
  window.buildTabs = function () {
    oldTabs();
    const b = document.createElement('button');
    b.textContent = 'Etiket'; b.onclick = () => goTab('et');
    b.className = 'px-3 py-2 rounded-xl text-xs font-bold ' + (S.tab === 'et' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300');
    $('tabs').appendChild(b);
  };
  window.goTab = function (t) { oldGo(t); if (t === 'et') render(); };
  window.recalc = function () { oldCalc(); if (S.tab === 'et') render(); };
  buildTabs();
})();
