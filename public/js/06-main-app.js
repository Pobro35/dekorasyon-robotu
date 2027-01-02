const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isoLocal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseISO = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(); };
const num = id => { const v = parseFloat($(id)?.value); return v > 0 ? v : 0; };
const fmt0 = v => Math.round(+v || 0).toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + ' ₺';
const fmt = v => Math.round(+v || 0).toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + ' ₺';
try { localStorage.removeItem('krl_pin'); } catch (_) {}
const LS = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (_) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} } };
const M = (k, n, b = 0, d = 0, o = {}) => ({ k, n, b, d, ...o });

const ROOMS = {
  mutfak: ['Mutfak', [
    M('m-alt', 'Alt Dolap', 77.5, 60, { alt: 1, gen: 1 }),
    M('m-lavabo', 'Lavabo (Eviye) Dolabı', 0, 60, { alt: 1, sink: 1 }),
    M('m-bulasik', 'Bulaşık Makinesi', 0, 60, { dw: 1 }),
    M('m-ank', 'Ankastre (Fırın) Dolabı', 0, 56.5, { ank: 1 }),
    M('m-buz', 'Buzdolabı Nişi', 0, 58, { fridge: 1 }),
    M('m-ust-sol', 'Üst Dolap', 100, 33, { glass: 1, gen: 1 }),
    M('m-ust-orta', 'Üst Dolap', 100, 33, { glass: 1, gen: 1 }),
    M('m-ust-sag', 'Üst Dolap', 100, 33, { glass: 1, gen: 1 })
  ]],
  banyo: ['Banyo', [
    M('b-alt', 'Alt Dolap', 0, 48, { ba: 1 }),
    M('b-cm', 'Çamaşır Makinesi Kabini', 90, 65, { wm: 1 }),
    M('b-kur', 'Kurutma Makinesi Kabini', 90, 65, { wm: 1, kur: 1 }),
    M('b-ust', 'Üst Dolap', 0, 16, { glass: 1 }),
    M('b-ust-sol', 'Üst Sol Dolap', 0, 16, { glass: 1, bm: 1 }),
    M('b-ayna', 'Ayna', 0, 0, { mirror: 1, bm: 1 }),
    M('b-ust-sag', 'Üst Sağ Dolap', 0, 16, { glass: 1, bm: 1 })
  ]],
  gardirop: ['Gardırop', [M('g-ana', 'Ana Gövde', 0, 70, { aski: 1, ward: 1 })]],
  kahve: ['Kahve Köşesi', [M('k-alt', 'Alt Dolap', 0, 50), M('k-ust', 'Üst Dolap', 0, 33, { glass: 1 }), M('k-yan', 'Yan Dolap', 0, 45, { glass: 1 })]],
  vestiyer: ['Vestiyer', [M('v-ana', 'Ana Gövde', 0, 45, { aski: 1, vest: 1 })]],
  yatak: ['Yatak Odası', [M('y-makyaj', 'Makyaj Masası Dolabı', 75, 45, { mk: 1 })]],
  tv: ['TV Ünitesi', [M('tv-pano', 'TV MDF Taşıyıcı Pano', 0, 1.8, { tvPanel: 1 }), M('tv-konsol', 'TV Alt Konsolu', 0, 40, { tvConsole: 1 })]]
};

const HW = ['Kulp', 'Menteşe', 'Deve Menteşe', 'Frenli Ray', 'Piston', 'Ayak', 'Askı Borusu', 'Sürgü Mekanizma', 'Askı elemanı ( L Demir )', 'Kaşıklık', 'LED Şerit (m)'];
const PDEF = { govde: 1550, kapak: 2650, arka: 350, cam: 3000, ayna: 2500, lambri: 1800, pvc: 25, tezgah: 5400, nakliye: 0, isc: 38, kdv: 20, gecerlilik: 15, kapora: 40 };
const PLAB = { govde: 'Gövde m² (₺)', kapak: 'Kapak m² (₺)', arka: 'Arkalık m² (₺)', cam: 'Cam kapak m² (₺)', ayna: 'Ayna m² (₺)', lambri: 'Lambri panel m² (₺)', pvc: 'PVC bant metre (₺)', tezgah: 'Tezgah m² (₺)', nakliye: 'Nakliye ve Taşıma Ücreti (₺)', isc: 'İşçilik + Kâr (%)', kdv: 'KDV (%)', gecerlilik: 'Teklif geçerlilik (gün)', kapora: 'Kapora (%)' };
const S = { mode: 'customer', tab: 'home', extra: {}, hw: {}, hwP: {}, prices: { ...PDEF, ...LS.get('krl_prices', {}) }, calc: null };
HW.forEach(h => { S.hw[h] = 0; S.hwP[h] = 0; });
Object.assign(S.hwP, LS.get('krl_hwp', {}));
let C = {};

const inp = (id, l, v = 0, c = '') => `<div class="${c}"><label class="block text-[11px] font-semibold mb-1">${l}</label><input id="${id}" type="number" min="0" step="any" value="${v}" class="w-full px-2 py-1.5 rounded-lg border bg-white text-sm"></div>`;
const sel = (id, l, opts, c = '') => `<div class="${c}"><label class="block text-[11px] font-semibold mb-1">${l}</label><select id="${id}" class="w-full px-2 py-1.5 rounded-lg border bg-white text-sm font-semibold">${opts.map(o => `<option>${o}</option>`).join('')}</select></div>`;
const txt = (id, l, v = '', c = '') => `<div class="${c}"><label class="block text-[11px] font-semibold mb-1">${l}</label><input id="${id}" value="${esc(v)}" class="w-full px-2 py-1.5 rounded-lg border bg-white text-sm"></div>`;
const box = 'bg-white/95 rounded-2xl p-4 border shadow-sm space-y-3';

/* ---------- Yeni Gruplu Navigasyon Menüsü ---------- */
function toggleRoomMenu(e) {
  e && e.stopPropagation();
  const m = $('room-dropdown');
  if (m) m.classList.toggle('hidden');
}
document.addEventListener('click', () => { const m = $('room-dropdown'); if (m && !m.classList.contains('hidden')) m.classList.add('hidden'); });

function buildTabs() {
  const isRoom = Object.keys(ROOMS).includes(S.tab);
  const btn = (k, l) => `<button onclick="goTab('${k}')" class="px-3 py-2 rounded-xl text-xs font-bold ${S.tab === k ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">${l}</button>`;
  const roomMenu = `<div class="relative">
    <button onclick="toggleRoomMenu(event)" class="px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${isRoom ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
      <span>${isRoom ? ROOMS[S.tab][0] : 'Mobilya / Odalar'}</span><span class="text-[10px]">▾</span>
    </button>
    <div id="room-dropdown" class="hidden absolute left-0 top-full mt-1.5 w-44 bg-slate-800 border border-slate-700 rounded-xl shadow-xl py-1.5 z-40">
      ${Object.entries(ROOMS).filter(([k]) => !ICINDE[k]).map(([k, v]) => `<button onclick="goTab('${k}')" class="w-full text-left px-3 py-2 text-xs font-bold ${S.tab === k ? 'bg-indigo-600 text-white' : 'text-slate-200 hover:bg-slate-700'}">${v[0]}</button>`).join('')}
    </div>
  </div>`;

  $('tabs').innerHTML = [
    btn('home', 'Ana Sayfa'),
    roomMenu,
    btn('auto', 'Oto Mutfak Sihirbazı'),
    btn('face', 'Cephe Çizimi'),
    btn('3d', '3D Görünüm'),
    btn('cut', 'Kesim & Plaka'),
    btn('doc', 'Teklif & Sözleşme'),
    btn('proj', 'Projeler'),
    ...(S.mode === 'account' ? [btn('hw', 'Hırdavat'), btn('set', 'Fiyat Ayarı'), btn('acc', 'Muhasebe')] : [])
  ].join('');
  document.querySelectorAll('.tab').forEach(e => e.classList.toggle('hidden', e.id !== 't-' + S.tab));
}

function kusakSor() {
  const el = $('cfg-kusak'); if (!el || el.value !== 'Sorulsun') return;
  const L = layout('mutfak'); if (!(L.lA.length + L.lB.length + L.uA.length + L.uB.length)) return;
  const sec = v => () => { el.value = v; recalc(); };
  askChoice('Kuşaklar eklensin mi?', 'Alt baza kuşağı (10 cm) ve üst dolap alt kuşağı (5 cm) kesim listesine ve fiyata eklensin mi?', [
    { label: 'Ekle', cls: 'px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold', onClick: sec('Eklensin') },
    { label: 'Ekleme', cls: 'px-3 py-1.5 rounded-lg bg-slate-700 text-white text-xs font-bold', onClick: sec('Eklenmesin') }
  ]);
}
function goTab(t) {
  if (['cut', 'doc', 'et'].includes(t)) setTimeout(kusakSor, 0);
  const ic = ICINDE[t] ? t : null; if (ic) { t = ICINDE[ic]; setTimeout(() => $('t-' + ic).scrollIntoView({ block: 'start' }), 0); }
  S.tab = t;
  const dm = $('room-dropdown'); if (dm) dm.classList.add('hidden');
  buildTabs();
  if (t === 'home') renderHome();
  if (t === 'cut') renderCut();
  if (t === 'face') renderFace();
  if (t === '3d') render3D();
  if (t === 'hw') renderHw();
  if (t === 'proj') renderProj();
  if (t === 'set') buildSet();
  if (t === 'acc') renderAcc();

  const is3d = t === '3d';
  $('main')?.classList.toggle('lg:col-span-3', is3d);
  $('main')?.classList.toggle('lg:col-span-2', !is3d);
  const side = $('side');
  if (side) {
    side.classList.remove('lg:hidden');
    side.classList.toggle('lg:col-start-3', is3d);
    side.classList.toggle('lg:mt-auto', is3d);
  }
  if (is3d) setTimeout(() => { if (R3D.inited) size3D(); }, 50);
}

/* ---------- Ana Sayfa (Dashboard & Tanıtım Hero) ---------- */
function renderHome() {
  const projs = LS.get('krl_projects', []);
  const approved = projs.filter(p => p.status === 'Onaylı');
  const pending = projs.filter(p => p.status !== 'Onaylı');
  const totRev = approved.reduce((s, p) => s + (p.total || 0), 0);

  $('t-home').innerHTML = `
  <div class="rounded-2xl overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white p-5 sm:p-6 shadow-xl space-y-5 relative">
    <div class="grid md:grid-cols-2 gap-5 items-center">
      <div class="space-y-3">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-[11px] font-bold text-sky-300">
          KIRLANGIÇ • Akıllı Mobilya Otomasyonu
        </div>
        <h1 class="text-2xl sm:text-3xl font-black leading-tight tracking-tight">
          Mobilya İşinizin <span class="text-sky-400">Akıllı Yardımcısı</span>
        </h1>
        <p class="text-xs text-slate-300 leading-relaxed">
          Ölçüden kesim listesine, plaka yerleşiminden cephe çizimine, proforma tekliften cari muhasebeye kadar tüm atölye süreçleri tek uygulamada.
        </p>
        <div class="flex flex-wrap gap-2 pt-1">
          <button onclick="goTab('auto')" class="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold shadow-lg">⚡ Otomatik Mutfak Oluştur</button>
          <button onclick="goTab('mutfak')" class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold">Manuel Ölçü Gir</button>
        </div>
      </div>
      <div class="bg-slate-900/80 border border-white/10 rounded-2xl p-4 space-y-2.5 backdrop-blur">
        <div class="text-[11px] font-bold text-sky-300 uppercase tracking-wider">Öne Çıkan Özellikler</div>
        <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-200">
          <li class="flex items-center gap-2"><span class="text-emerald-400 font-black">✓</span> Proje Yönetimi</li>
          <li class="flex items-center gap-2"><span class="text-emerald-400 font-black">✓</span> Kesim Planlama</li>
          <li class="flex items-center gap-2"><span class="text-emerald-400 font-black">✓</span> Teklif Hazırlama</li>
          <li class="flex items-center gap-2"><span class="text-emerald-400 font-black">✓</span> Muhasebe Takibi</li>
          <li class="flex items-center gap-2"><span class="text-emerald-400 font-black">✓</span> Mutfak Tasarımı</li>
          <li class="flex items-center gap-2"><span class="text-emerald-400 font-black">✓</span> Plaka Yerleşimi</li>
        </ul>
        <div class="bg-amber-400 text-slate-950 text-center font-black text-xs py-1.5 rounded-lg mt-2">
          Tüm İşlemler Tek Uygulamada!
        </div>
      </div>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
      <div class="rounded-xl bg-blue-600/90 p-3 shadow">
        <div class="text-[11px] text-blue-100 font-semibold">Toplam Proje</div>
        <div class="text-2xl font-black mt-0.5">${projs.length}</div>
      </div>
      <div class="rounded-xl bg-emerald-600/90 p-3 shadow">
        <div class="text-[11px] text-emerald-100 font-semibold">Onaylanan</div>
        <div class="text-2xl font-black mt-0.5">${approved.length}</div>
      </div>
      <div class="rounded-xl bg-indigo-600/90 p-3 shadow">
        <div class="text-[11px] text-indigo-100 font-semibold">Bekleyen</div>
        <div class="text-2xl font-black mt-0.5">${pending.length}</div>
      </div>
      <div class="rounded-xl bg-amber-500/90 p-3 shadow text-slate-950">
        <div class="text-[11px] font-bold">Onaylı Toplam</div>
        <div class="text-lg font-black mt-1 truncate">${S.mode === 'account' ? fmt0(totRev) : 'Hesap Modu'}</div>
      </div>
    </div>
  </div>`;
}

/* ---------- Otomatik Mutfak Sihirbazı (Basit & Kullanışlı) ---------- */
const AM_MODS = {
  lav: { n: 'Lavabo (Eviye)', fixed: false, note: 'Modül eniyle eşit' },
  bul: { n: 'Bulaşık Makinesi', fixed: true, def: 60 },
  ank: { n: 'Ankastre Fırın', fixed: true, def: 58 },
  cek: { n: 'Çekmece', fixed: false, note: 'Modül eniyle eşit', hasCount: true },
  buz: { n: 'Buzdolabı', fixed: true, def: 74 }
};
AM_MODS.alt0 = { n: 'Alt Dolap', note: 'Eni kalan alana göre hesaplanır' };
const amVisible = () => amOrder;
let amOrder = ['alt0', 'cek', 'ank', 'lav', 'bul', 'buz'];
const amOn = { alt0: true, lav: true, bul: false, ank: true, cek: false, buz: true };
const amVals = { lav: 0, bul: 60, ank: 58, cek: 0, buz: 74, cekN: 3 };

function renderAmOrder() {
  const box = $('am-order'); if (!box) return;
  const vis = amVisible();
  box.innerHTML = vis.map((k, i) => {
    const m = AM_MODS[k];
    const on = !!amOn[k];
    const controls = m.hasCount
      ? `<div class="flex items-center gap-1.5"><span class="text-[11px] text-slate-500">Adet:</span><input type="number" min="1" max="5" value="${amVals.cekN || 3}" ${on ? '' : 'disabled'} onchange="amVals.cekN=Math.max(1,parseInt(this.value)||1);updateAmPreview()" class="w-12 px-1.5 py-1 rounded-lg border text-xs text-center font-bold bg-white disabled:opacity-40"><span class="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">${m.note}</span></div>`
      : m.fixed
        ? `<div class="flex items-center gap-1"><input type="number" min="20" max="150" step="any" value="${amVals[k]}" ${on ? '' : 'disabled'} onchange="amVals['${k}']=Math.max(0,parseFloat(this.value)||0);updateAmPreview()" class="w-16 px-1.5 py-1 rounded-lg border text-xs text-center font-bold bg-white disabled:opacity-40"><span class="text-[11px] text-slate-500">cm</span></div>`
        : `<span class="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">${m.note}</span>`;
    return `<div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border transition ${on ? 'bg-white border-indigo-200 shadow-sm' : 'bg-slate-50 border-slate-200 opacity-65'}">
      <div class="flex items-center gap-2.5 min-w-[145px]">
        <input type="checkbox" ${k.startsWith('alt') ? 'disabled' : ''} ${on ? 'checked' : ''} onchange="amOn['${k}']=this.checked;renderAmOrder();updateAmPreview()" class="w-4 h-4 accent-indigo-600 cursor-pointer">
        <span class="w-5 h-5 rounded-full ${on ? 'bg-indigo-600 text-white' : 'bg-slate-300 text-slate-600'} flex items-center justify-center text-[10px] font-black">${i + 1}</span>
        <span class="text-xs font-bold text-slate-800">${m.n}</span>
      </div>
      <div class="flex items-center gap-2 ml-auto">
        ${controls}
        <div class="flex gap-1">
          <button type="button" onclick="moveAm(${i},-1)" ${i === 0 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold disabled:opacity-25">▲</button>
          <button type="button" onclick="moveAm(${i},1)" ${i === vis.length - 1 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold disabled:opacity-25">▼</button>
        </div>
      </div>
    </div>`;
  }).join('');
  updateAmPreview();
}

function moveAm(i, d) {
  const vis = amVisible(), j = i + d; if (j < 0 || j >= vis.length) return;
  const a = amOrder.indexOf(vis[i]), b = amOrder.indexOf(vis[j]);
  [amOrder[a], amOrder[b]] = [amOrder[b], amOrder[a]];
  renderAmOrder();
}

function updateAmPreview() {
  const el = $('am-preview'); if (!el) return;
  const wall = num('am-wall');
  const altN = 1;
  const fixedW = (amOn.bul ? amVals.bul : 0) + (amOn.ank ? amVals.ank : 0) + (amOn.buz ? amVals.buz : 0);
  const equalCount = altN + (amOn.lav ? 1 : 0) + (amOn.cek ? 1 : 0);
  const remW = Math.max(0, wall - fixedW);
  const eachAlt = equalCount > 0 && remW > 0 ? +(remW / equalCount).toFixed(1) : 0;

  if (wall <= 0) {
    el.innerHTML = `<span class="text-slate-500">Duvar enini girdiğinizde tahmini modül genişliği burada görünür.</span>`;
    return;
  }
  const activeSeq = amOrder.filter(k => amOn[k]);
  const bIdx = activeSeq.indexOf('buz');
  const edgeNote = !amOn.buz ? '' : (bIdx === 0 ? ' &nbsp;•&nbsp; <span class="text-amber-700 font-bold">Buzdolabı en solda (sola dolap eklenmez)</span>' : (bIdx === activeSeq.length - 1 ? ' &nbsp;•&nbsp; <span class="text-amber-700 font-bold">Buzdolabı en sağda (sağa dolap eklenmez)</span>' : ''));
  el.innerHTML = `<b>Sabit modüller:</b> ${fixedW} cm &nbsp;•&nbsp; <b>Kalan boşluk:</b> ${remW.toFixed(0)} cm &nbsp;•&nbsp; <b>Eşit modül eni (${equalCount} adet):</b> <span class="text-indigo-700 font-black">${eachAlt} cm</span>${edgeNote}`;
}

function buildAutoKitchen() {
  $('t-auto').innerHTML = `
  <div class="flex flex-wrap items-start justify-between gap-2 border-b pb-3">
    <div>
      <h2 class="font-extrabold text-lg text-slate-900">Otomatik Mutfak Sihirbazı</h2>
      <p class="text-xs text-slate-500">Sadece duvar ölçüsünü girip modülleri işaretleyin; çizim ve kesim listesi otomatik hazırlansın.</p>
    </div>
    <div class="flex flex-wrap gap-1.5 text-[11px] font-bold">
      <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border">Alt: 74×60 cm</span>
      <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border">Üst: 100×33 cm</span>
    </div>
  </div>

  <div class="space-y-4">
    <!-- Adım 1 -->
    <div class="p-3.5 rounded-2xl bg-slate-50 border space-y-2.5">
      <div class="text-xs font-extrabold text-indigo-700 uppercase tracking-wide">1. Duvar ve Modül Sayısı</div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        ${sel('am-plan', 'Mutfak Planı', ['Düz', 'L'])}
        ${inp('am-wall', 'Duvar Eni (cm)', 0)}
        <div class="text-xs font-semibold text-slate-600 self-end pb-2">1 adet Alt Dolap (gerektikçe sonradan modül ekleyebilirsiniz)</div>
        ${inp('am-ust-n', 'Üst Dolap Adedi (en çok 8)', 2)}
        ${inp('am-ust-h', 'Üst Dolap Boyu (cm)', 100)}
      </div>
    </div>

    <!-- Adım 2 -->
    <div class="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2.5">
      <div class="flex flex-wrap justify-between items-center gap-1">
        <div class="text-xs font-extrabold text-amber-800 uppercase tracking-wide">2. Modül Seçimi ve Sıralama</div>
        <span class="text-[11px] text-slate-500">Soldan sağa diziliş (▲▼)</span>
      </div>
      <div id="am-order" class="space-y-1.5"></div>
    </div>

    <!-- Canlı Özet -->
    <div id="am-preview" class="px-3.5 py-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs text-slate-700"></div>

    <!-- Aksiyon -->
    <div class="flex flex-wrap gap-2 pt-1">
      <button onclick="autoFillKitchen()" class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold shadow-sm">Çizimi Oluştur</button>
      <button onclick="goTab('mutfak')" class="px-4 py-2.5 rounded-xl bg-white border hover:bg-slate-50 text-slate-700 text-xs font-bold">Mutfak Detayına Geç</button>
    </div>
  </div>`;

  ['am-wall', 'am-ust-n'].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener('input', updateAmPreview);
  });
  renderAmOrder();
}

function autoFillKitchen() {
  const wall = num('am-wall');
  const altH = 77.5, ustH = num('am-ust-h') || 100;
  const altD = 60, ustD = 33;
  const altN = 1;
  const ustN = Math.max(0, Math.min(8, Math.round(num('am-ust-n'))));

  const W = amVals;
  const hasLav = !!amOn.lav;
  const hasBul = !!amOn.bul && W.bul > 0;
  const hasAnk = !!amOn.ank && W.ank > 0;
  const hasBuz = !!amOn.buz && W.buz > 0;
  const hasCek = !!amOn.cek && W.cekN > 0;

  const fixedW = (hasBul ? W.bul : 0) + (hasAnk ? W.ank : 0) + (hasBuz ? W.buz : 0);
  const equalCount = altN + (hasLav ? 1 : 0) + (hasCek ? 1 : 0);
  if (wall <= 0) { toast('Lütfen önce duvar enini (cm) girin.'); return; }
  const remW = wall - fixedW;
  if (remW < 0 || (equalCount > 0 && remW / equalCount < 15)) { toast(`Duvar eni yetersiz: sabit modüller ${fixedW} cm. Duvarı büyütün veya modül azaltın.`); return; }
  const eachAlt = equalCount > 0 ? +(remW / equalCount).toFixed(1) : 0;

  const setV = (id, val) => { const e = $(id); if (e) e.value = val; };
  setV('m-plan', $('am-plan')?.value || 'Düz');

  setV('m-alt-en', eachAlt); setV('m-alt-boy', altH); setV('m-alt-der', altD); setV('m-alt-raf-adet', 1); setV('m-alt-kapak', 2);

  setV('m-lavabo-en', hasLav ? eachAlt : 0); setV('m-lavabo-boy', altH); setV('m-lavabo-der', altD); setV('m-lavabo-kapak', 2);
  setV('m-bulasik-en', hasBul ? W.bul : 0); setV('m-bulasik-boy', altH); setV('m-bulasik-der', altD);
  setV('m-ank-en', hasAnk ? W.ank : 0); setV('m-ank-boy', altH); setV('m-ank-der', altD);
  // Ankastre içi alt bölüm + fırın + üst kuşak toplamı dolap boyuna (altH) eşit olsun
  setV('m-ank-ust', 8.2); setV('m-ank-firin', 57.6); setV('m-ank-altb', +(Math.max(8, altH - 8.2 - 57.6)).toFixed(1));

  // Aspiratör üstü dolap (65 cm en x 33 cm boy)
  const ucCheck = $('m-ank-uc'); if (ucCheck) ucCheck.checked = hasAnk;
  const ocakCheck = $('m-ank-ocak'); if (ocakCheck) ocakCheck.checked = hasAnk;
  const UC_EN = 65;
  if (hasAnk) {
    setV('m-ank-uc-en', UC_EN); setV('m-ank-uc-boy', 33); setV('m-ank-uc-der', 33);
    setV('m-ank-uc-kapak', 1); setV('m-ank-uc-ac', 'Yukarı (piston)'); setV('m-ank-uc-piston', 2);
    if ($('m-ank-asp')?.value === 'Yok') setV('m-ank-asp', 'Düz (60 cm)');
  }
  setV('m-buz-en', hasBuz ? W.buz : 0);
  setV('m-cek-adet', hasCek ? W.cekN : 0); setV('m-cek-en', hasCek ? eachAlt : 0); setV('m-cek-boy', hasCek ? +(altH / W.cekN).toFixed(1) : 0); setV('m-cek-der', Math.max(40, altD - 10));

  // Soldan sağa gerçek diziliş
  const active = { alt0: true, lav: hasLav, bul: hasBul, ank: hasAnk, cek: hasCek, buz: hasBuz };
  const seq = amOrder.filter(k => active[k]);
  const buzIdx = seq.indexOf('buz'); void buzIdx;
  const idMap = { alt0: 'm-alt-sira', lav: 'm-lavabo-sira', bul: 'm-bulasik-sira', ank: 'm-ank-sira', cek: 'm-cek-sira', buz: 'm-buz-sira' };
  Object.values(idMap).forEach(id => setV(id, 0));
  seq.forEach((k, i) => setV(idMap[k], i + 1));

  // Üst dolaplara kapalı alanlar: buzdolabı ve aspiratör dolabı
  const widths = { bul: W.bul, ank: W.ank, buz: W.buz };
  const blocked = []; let pos = 0;
  seq.forEach(k => {
    const w = widths[k] ?? eachAlt;
    if (k === 'buz') blocked.push([pos, pos + w]);
    if (k === 'ank') { const z = Math.max(w, UC_EN); blocked.push([pos + w / 2 - z / 2, pos + w / 2 + z / 2]); }
    pos += w;
  });
  const free = []; let from = 0;
  blocked.sort((a, b) => a[0] - b[0]).forEach(([a, b]) => { if (a - from > .5) free.push({ len: a - from }); from = Math.max(from, b); });
  if (pos - from > .5) free.push({ len: pos - from });

  // Dolapları boş parçalara paylaştır (20 cm'den dar parça kullanılmaz)
  let parts = free.filter(f => f.len >= 20);
  if (parts.length > ustN) parts = [...parts].sort((a, b) => b.len - a.len).slice(0, ustN);
  const total = parts.reduce((a, f) => a + f.len, 0);
  parts.forEach(f => f.n = Math.max(1, Math.floor(ustN * f.len / total)));
  const count = () => parts.reduce((a, f) => a + f.n, 0);
  while (parts.length && count() < ustN) parts.reduce((a, f) => f.len / f.n > a.len / a.n ? f : a).n++;
  while (count() > ustN) parts.filter(f => f.n > 1).reduce((a, f) => f.len / f.n < a.len / a.n ? f : a).n--;
  const ustW = [];
  free.filter(f => parts.includes(f)).forEach(f => {
    const each = Math.floor(f.len / f.n * 100) / 100;
    for (let i = 0; i < f.n; i++) ustW.push(+(i === f.n - 1 ? f.len - each * (f.n - 1) : each).toFixed(2));
  });
  const keep = vals();
  S.extra.mutfak = (S.extra.mutfak || []).filter(m => !m.k.startsWith('m-ust-xw'));
  for (let i = 3; i < ustW.length; i++) S.extra.mutfak.push(M(`m-ust-xw${i}`, 'Üst Dolap', 100, 33, { x: 1, glass: 1, gen: 1 }));
  buildRooms(); setVals(keep);
  const ustKeys = ['m-ust-sol', 'm-ust-orta', 'm-ust-sag', ...ustW.slice(3).map((_, i) => `m-ust-xw${i + 3}`)];
  setV('m-plan', $('am-plan')?.value || 'Düz');
  ustKeys.forEach((k, i) => {
    const w = ustW[i] || 0;
    setV(k + '-en', w); setV(k + '-boy', ustH); setV(k + '-der', ustD); setV(k + '-raf-adet', w > 0 ? 2 : 0);
    setV(k + '-kapak', 2); setV(k + '-sira', 0); setV(k + '-yer', 'Otomatik');
  });

  $('f-room').value = 'mutfak';
  recalc();
  goTab('face');
  toast('Mutfak ölçüleri otomatik dolduruldu ve cephe çizimi oluşturuldu.');
}

function card(m, r) {
  const k = m.k;
  const isWard = !!(m.ward || r === 'gardirop');
  if (m.tvPanel) return `<div id="card-${k}" class="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2"><b class="text-sm">${m.n}</b><div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${inp(k+'-en','Pano eni (cm)')}${inp(k+'-boy','Pano boyu (cm)')}${inp(k+'-der','MDF kalınlığı (cm)',1.8)}${inp(k+'-y','Yerden alt kot (cm)',90)}${inp(k+'-x','Yatay konum (cm, 0=orta)',0)}</div><p class="text-[11px] text-slate-600">TV bu MDF panoya monte edilir. Konsol bağımsızdır.</p><span id="${k}-m2" class="text-xs font-bold text-indigo-700">0.00 m²</span></div>`;
  if (m.tvConsole) return `<div id="card-${k}" class="p-3 rounded-xl bg-slate-50 border space-y-2"><b class="text-sm">${m.n}</b><div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${inp(k+'-en','Konsol eni (cm)')}${inp(k+'-boy','Konsol yüksekliği (cm)',40)}${inp(k+'-der','Konsol derinliği (cm)',40)}${inp(k+'-y','Yerden alt kot (cm)',10)}${inp(k+'-x','Yatay konum (cm, 0=orta)',0)}</div><span id="${k}-m2" class="text-xs font-bold text-indigo-700">0.00 m²</span></div>`;
  if (m.lam) return `<div id="card-${k}" class="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2"><div class="flex justify-between items-center"><b class="text-sm">${m.n}</b><div class="flex items-center gap-2"><span id="${k}-m2" class="text-xs font-bold text-indigo-700">0.00 m²</span><button onclick="delMod('${r}','${k}')" class="text-xs text-rose-700 font-bold">Sil</button></div></div><div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${inp(k+'-duv-en','Lambri eni (cm)')}${inp(k+'-duv-boy','Lambri boyu (cm)')}${sel(k+'-lam-renk','Lambri rengi',Object.keys(Kapak.RENK).slice(1))}</div><p class="text-[11px] text-slate-600">TV MDF taşıyıcı panosundan ve alt konsoldan bağımsız dekoratif modüldür.</p></div>`;
  if (m.mk) return `<div id="card-${k}" class="p-3 rounded-xl bg-rose-50/60 border border-rose-200 space-y-2"><div class="flex justify-between"><b class="text-sm">${m.n}</b><span id="${k}-m2" class="text-xs font-extrabold text-indigo-700">0.00 m²</span></div><div class="grid grid-cols-3 gap-2">${inp(k + '-en', 'En (cm)')}${inp(k + '-boy', 'Boy (cm)', m.b)}${inp(k + '-der', 'Derinlik (cm)', m.d)}${inp(k + '-ayna-en', 'Ayna eni (0=yok)')}${inp(k + '-ayna-boy', 'Ayna boyu')}</div><p class="text-[11px] text-slate-500">İki yanda ikişer çekmeceli.</p></div>
    <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2"><b class="text-sm">Yatak arkası lambri panel</b><div class="grid grid-cols-3 gap-2">${inp('y-lam-en', 'En (cm)')}${inp('y-lam-boy', 'Boy (cm)')}${sel('y-lam-renk', 'Renk', Object.keys(Kapak.RENK).slice(1))}</div></div>`;
  if (m.wm) return `<div id="card-${k}" class="p-3 rounded-xl bg-sky-50/70 border border-sky-200 space-y-2"><div class="flex justify-between"><b class="text-sm">${m.n}</b><span id="${k}-m2" class="text-xs font-extrabold text-indigo-700">0.00 m²</span></div><div class="grid grid-cols-3 gap-2">${inp(k + '-en', 'En (cm, öneri 65)')}${inp(k + '-boy', 'Boy (cm)', m.b)}${inp(k + '-der', 'Derinlik (cm)', m.d)}</div></div>`;
  const isVest = !!(m.vest || r === 'vestiyer');
  const isKitchenAlt = r === 'mutfak' && (m.alt || m.sink || m.dw || m.ank || m.fridge);
  const isUpFix = r === 'mutfak' && k.startsWith('m-ust');
  if (m.mirror) return mirrorCard(m);
  return `<div id="card-${k}" class="p-3 rounded-xl ${m.dw ? 'bg-amber-50/70 border-amber-200' : m.sink ? 'bg-sky-50/70 border-sky-200' : 'bg-slate-50'} border space-y-2">
    <div class="flex flex-wrap justify-between items-center gap-2">
      <div class="flex flex-wrap items-center gap-2">
        ${m.x ? `<input id="${k}-title" value="${esc(m.n)}" class="px-2 py-1 rounded border text-xs font-bold">` : `<b id="${k}-ttl" class="text-sm">${esc(m.n)}</b>`}
        ${m.sink ? `<span class="text-[10px] font-bold bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full">3 mm arkalık • tesisat delikli</span>` : ''}
        ${m.dw ? `<span class="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">Tezgah Altı Niş</span>` : ''}
        ${m.glass ? `<label class="text-xs font-bold text-cyan-800 flex items-center gap-1"><input id="${k}-cam" type="checkbox"> Cam kapak</label>` : ''}
        ${!m.dw ? `<label class="text-xs font-bold text-slate-600 flex items-center gap-1"><input id="${k}-acik" type="checkbox"> Açık (kapaksız)</label>` : ''}
      </div>
      <div class="flex gap-2 items-center">
        <span id="${k}-m2" class="text-xs font-extrabold text-indigo-700">0.00 m²</span>
        ${m.x ? `<button onclick="delMod('${r}','${k}')" class="text-xs text-rose-700 font-bold">Sil</button>` : ''}
      </div>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-${(isWard || isVest) ? 6 : m.dw ? 4 : 5} gap-2">
      ${inp(k + '-en', 'En (cm)')}
      ${inp(k + '-boy', m.alt || m.sink ? 'Gövde boyu (cm) • standart 77,5' : 'Boy (cm)', m.b)}
      ${inp(k + '-der', m.alt || m.sink || m.dw ? 'Derinlik (cm) • standart 60' : 'Derinlik (cm)', m.d)}
      ${!m.dw ? inp(k + '-kapak', 'Kapak (0=oto)') : ''}
      ${(!m.dw && !m.sink && !isWard && !isVest) ? inp(k + '-raf-adet', 'Raf Adedi') : ''}
      ${(isWard || isVest) ? sel(k + '-raf-yer', 'Raf Bölgesi', ['Sağ', 'Sol']) : ''}
      ${m.dw ? sel(k + '-dik', 'Yan dikme', ['Yok', 'Sol', 'Sağ', 'İkisi']) : ''}
      ${(!m.dw && !m.ank) ? sel(k + '-kulp', 'Kulp (tek kapak)', ['Otomatik', 'Sağ', 'Sol', 'Alt']) : ''}
      ${isUpFix ? sel(k + '-yer', 'Yerleşim', ['Otomatik', 'Aspiratör üstü']) : ''}
    </div>
    ${m.sink ? `<div class="p-2.5 rounded-lg bg-sky-50 border border-sky-200 space-y-2"><b class="text-xs text-sky-900">Arkalık tesisat delikleri (yuvarlak)</b><p class="text-[10px] text-slate-600">Ölçüler cm cinsindendir. X: arkalığın sol kenarından, Y: alt kenarından ölçülür. Kullanılmayan deliğin çapını 0 bırakın.</p>${[1,2,3].map(i => `<div class="grid grid-cols-3 gap-2"><div class="col-span-3 text-[11px] font-bold">Delik ${i}</div>${inp(k + '-delik-' + i + '-cap', 'Çap Ø (cm)')}${inp(k + '-delik-' + i + '-x', 'X konumu (cm)')}${inp(k + '-delik-' + i + '-y', 'Y konumu (cm)')}</div>`).join('')}</div>` : ''}
    ${isWard ? `<div class="grid grid-cols-2 sm:grid-cols-3 gap-2 p-2.5 rounded-lg bg-indigo-50/70 border border-indigo-200">
      ${inp(k + '-modul', 'Modül sayısı', 3)}
      ${inp(k + '-raf-adet', 'Orta modül raf adedi', 4)}
      ${inp(k + '-ustraf', 'Üst bölüm boyu (cm)', 40)}
      ${inp(k + '-baza', 'Baza boyu (cm)', 10)}
      ${inp(k + '-cekboy', 'Çekmece boyu (her biri)', 40)}
      ${inp(k + '-cekadet', 'Yan modül çekmece adedi', 2)}
      <button type="button" onclick="wardStd('${k}')" class="col-span-full px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold">Standart ölçüyü yükle: en 250 (baza 246,4) × boy 240 × derinlik 70</button>
    </div>` : ''}
    ${isVest ? `<div class="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-indigo-50/70 border border-indigo-200 items-end">
      ${inp(k + '-dikme', 'Dik Bölme (Ara Dikme)')}
      <label class="text-xs font-bold flex items-center gap-1 pb-2"><input id="${k}-ust-aktif" type="checkbox"> Üst Kapaklı Dolap (40 cm)</label>
      <p class="col-span-2 text-[11px] text-slate-600">Sabit yapı: 10 cm baza, bazadan itibaren 30 cm aralıkla 2 raf, üstten 40 cm aşağıda raf ve altında askı.</p>
    </div>` : ''}
    <div id="${k}-raf-info" class="text-[11px] font-semibold text-sky-800 bg-sky-50 border border-sky-200 rounded-lg px-2.5 py-1 hidden"></div>
    ${(isKitchenAlt || (r === 'mutfak' && k.startsWith('m-ust'))) && !m.fridge && !m.ank ? `<div class="grid grid-cols-3 gap-2">${inp(k + '-sira', 'Konum sırası (0=oto)', 0)}</div>` : ''}
    ${m.lam ? `<div class="grid grid-cols-2 sm:grid-cols-3 gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200">${inp(k + '-duv-en', 'Lambri duvar eni (cm)')}${inp(k + '-duv-boy', 'Lambri duvar boyu (cm)')}${sel(k + '-lam-renk', 'Lambri rengi', Object.keys(Kapak.RENK).slice(1))}${inp(k + '-pano-en', 'TV arkası pano eni (cm)')}${inp(k + '-pano-boy', 'TV arkası pano boyu (cm)')}</div>` : ''}
    ${k === 'k-alt' ? `<div class="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 items-end"><label class="text-xs font-bold flex items-center gap-1 pb-2"><input id="k-lambri" type="checkbox"> Üst dolapla arasına lambri panel</label>${sel('k-lambri-renk', 'Lambri rengi', Object.keys(Kapak.RENK).slice(1))}</div>` : ''}
    ${m.fridge ? `<div class="grid grid-cols-2 gap-2">${inp(k + '-nis', 'Buzdolabı yüksekliği (cm)', 185)}${inp(k + '-nis-panel', 'Panel kalınlığı (cm)', 1.8)}${inp(k + '-nis-der', 'Panel derinliği (cm)', 58)}${sel(k + '-nis-yan', 'Yan panel seçimi', ['İkisi', 'Sol', 'Sağ', 'Hiçbiri'])}${inp(k + '-sira', 'Konum sırası (1=en sol)', 0)}</div><p class="text-[11px] text-slate-600">Niş iç yüksekliği buzdolabı yüksekliği + 10 cm. Panel kalınlığı ve derinliği düzenlenebilir; sağ/sol panel tercihi kullanıcıya aittir. Üst ve alt tablalar seçilen yan panellere göre hesaplanır.</p>` : ''}
    ${m.ank ? `<div class="grid grid-cols-3 gap-2">${inp(k + '-ust', 'Fırın üst destek kuşağı (cm)', 8.2)}${inp(k + '-firin', 'Fırın nişi yüksekliği (cm)', 57.6)}${inp(k + '-altb', 'Fırın altı açılır bölme (cm)', 17.3)}${sel(k + '-atip', 'Alt bölüm tipi', ['Aşağı açılır kapak', 'Çekmece'])}${inp(k + '-sira', 'Konum sırası (1=en sol)', 0)}<label class="text-xs font-bold self-end pb-2"><input id="${k}-ocak" type="checkbox" checked> Ankastre ocak</label>${sel(k + '-asp', 'Aspiratör', ['Düz (60 cm)', 'Piramit', 'Teleskopik', 'Yok'])}<label class="text-xs font-bold self-end pb-2"><input id="${k}-uc" type="checkbox" checked> Aspiratör üstü dolap (boruyu kapatır)</label>${inp(k + '-uc-en', 'Üst dolap en (cm)', 65)}${inp(k + '-uc-boy', 'Üst dolap boy (cm)', 65)}${inp(k + '-uc-der', 'Üst dolap der. (cm)', 33)}${inp(k + '-uc-kapak', 'Üst dolap kapak', 1)}${sel(k + '-uc-ac', 'Üst dolap açılış', ['Yukarı (piston)', 'Yana'])}${inp(k + '-uc-piston', 'Piston adedi', 2)}</div>` : ''}
  </div>`;
}

function wardStd(k) { $(k + '-en').value = 250; $(k + '-boy').value = 240; $(k + '-der').value = 70; recalc(); }
function mirrorCard(m) { const k = m.k; return `<div id="card-${k}" class="p-3 rounded-xl bg-sky-50/70 border border-sky-200 space-y-2"><div class="flex justify-between items-center"><b class="text-sm">Ayna</b><span id="${k}-m2" class="text-xs font-extrabold text-indigo-700">0.00 m²</span></div><div class="grid grid-cols-2 gap-2">${inp(k + '-en', 'En (cm)')}${inp(k + '-boy', 'Boy (cm)')}</div><p class="text-[11px] text-slate-500">Ayna iki yan dolabın arasında durur; teklifte ayna m² fiyatıyla ayrı kalemdir.</p></div>`; }
const drw = (p, l) => `<div class="p-3 rounded-xl bg-amber-50 border border-amber-200"><b class="text-sm">${l} Çekmece</b> <span class="text-[11px] text-slate-500">(cephede alt dolap yüksekliğine eşitlenir)</span><div class="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-2">${inp(p + '-adet', 'Adet')}${inp(p + '-en', 'En')}${inp(p + '-boy', 'Boy')}${inp(p + '-der', 'Derinlik')}${p === 'm-cek' ? inp(p + '-sira', 'Konum sırası', 0) + inp(p + '-ray-pay', 'Gizli ray toplam yan boşluğu (cm)', 2.1) : ''}</div><p class="text-[11px] text-slate-500 mt-1">Gizli frenli ray seçildi. Yan boşluk, kullanılan rayın teknik kataloğuna göre ayarlanmalıdır. Lake ön yüz kutudan ayrı hesaplanır.</p></div>`;

// Kahve köşesi mutfak sayfasının, gardırop yatak odası sayfasının içinde durur
const ICINDE = { kahve: 'mutfak', gardirop: 'yatak' };
function buildRooms() {
  Object.keys(ICINDE).forEach(c => { const el = $('t-' + c); el.classList.add('tab', 'hidden'); $('main').appendChild(el); }); // yeniden çizimden önce dışarı al
  Object.entries(ROOMS).forEach(([r, [label, mods]]) => {
    $('t-' + r).innerHTML = `<div class="flex justify-between items-center border-b pb-2"><h2 class="font-bold text-lg">${label}</h2><div class="flex gap-2 items-center text-xs">${(r === 'vestiyer' || r === 'gardirop') ? `<select id="tip-${r}" class="border rounded px-2 py-1 font-bold"><option>Menteşeli</option><option>Sürgülü</option></select>` : ''}${r === 'banyo' ? `<span class="font-bold text-slate-600">Üst:</span><select id="b-ust-tip" onchange="bathMode();recalc()" class="border rounded px-2 py-1 font-bold"><option>Dolap</option><option>Ayna</option></select>` : ''}<button onclick="addMod('${r}')" class="no-print px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-bold">${r === 'banyo' ? '+ Alt Modül' : r === 'tv' ? '+ Lambri Paneli' : '+ Modül'}</button></div></div>`
      + mods.concat(S.extra[r] || []).map(m => card(m, r)).join('')
      + (r === 'mutfak' ? drw('m-cek', 'Mutfak') + `<div class="p-3 rounded-xl bg-cyan-50 border border-cyan-200"><b class="text-sm">Mutfak tezgahı</b><div class="grid grid-cols-2 gap-2 mt-2">${inp('t-m2', 'Tezgah m² (0=oto: en × (derinlik+5))')}</div></div><div class="p-3 rounded-xl bg-indigo-50 border border-indigo-200"><b class="text-sm">Mutfak planı</b><div class="grid grid-cols-3 gap-2 mt-2">${sel('m-plan', 'Plan', ['Düz', 'L'])}${inp('m-l-alt', 'Dönüş duvarı: alt modül sayısı')}${inp('m-l-ust', 'Dönüş duvarı: üst modül sayısı')}${inp('m-tezgah-ust-aralik', 'Tezgah–üst dolap arası (cm)', 60)}</div></div>` : '')
      + (r === 'kahve' ? drw('k-cek', 'Kahve Köşesi') : '');
  });
  Object.entries(ICINDE).forEach(([c, par]) => { const el = $('t-' + c); el.classList.remove('tab', 'hidden'); $('t-' + par).appendChild(el); });
  bathMode();
}

function init() {
  $('brand-header').innerHTML = brandLogo(true);
  $('main').innerHTML = ['home', 'auto', ...Object.keys(ROOMS), 'hw', 'face', '3d', 'cut', 'doc', 'proj', 'set', 'acc'].map(k => `<section id="t-${k}" class="tab hidden ${box}"></section>`).join('');
  buildRooms();
  buildAutoKitchen();
  $('t-cut').innerHTML = `<div class="flex flex-wrap justify-between gap-2 border-b pb-2"><h2 class="font-bold text-lg">Kesim Listesi & Plaka Yerleşimi</h2><div class="flex gap-2 text-xs font-bold no-print"><button onclick="dl('kesim-listesi.csv',partsCsv())" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white">Parça CSV</button><button onclick="dl('plaka-yerlesim.csv',Nesting.toCsv(S.calc.res))" class="px-3 py-1.5 rounded-lg bg-emerald-700 text-white">Yerleşim CSV</button></div></div>
  <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${sel('cfg-kapak', 'Kapak türü', ['MDFLAM', 'Lake', 'Akrilik', 'Membran', 'High Gloss'])}${sel('cfg-panel', 'Panel (cm)', ['1.8', '1.6', '2.5'])}${inp('cfg-derz', 'Derz payı (cm)', 0.3)}${sel('cfg-arka', 'Arkalık', ['3mm', '8mm'])}${sel('cfg-arkatip', 'Arkalık tipi', ['cakma', 'kanal'])}${sel('cfg-sheet', 'Plaka (cm)', ['366x183', '280x210'])}${inp('cfg-kerf', 'Testere payı (mm)', 3)}${sel('cfg-kusak', 'Baza / üst dolap alt kuşağı', ['Sorulsun', 'Eklensin', 'Eklenmesin'])}${sel('cfg-tez', 'Tezgah türü', ['Çimstone', 'Granit', 'Mermerit', 'Lambri/Tezgah'])}</div>
  <div id="plates" class="bg-slate-900 text-white rounded-xl p-3"></div><div id="cut-table" class="overflow-x-auto border rounded-xl"></div>`;
  $('t-face').innerHTML = `<div class="flex flex-wrap items-center justify-between gap-2 border-b pb-2"><h2 class="font-bold text-lg">Cephe Çizimi</h2><div class="flex flex-wrap items-center gap-2 text-xs font-bold no-print"><select id="f-room" class="border rounded-lg px-2 py-1.5">${Object.entries(ROOMS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select><select id="f-model" class="border rounded-lg px-2 py-1.5">${Kapak.MODELS.map(x => `<option>${x}</option>`).join('')}</select><select id="f-renk" class="border rounded-lg px-2 py-1.5">${Object.keys(Kapak.RENK).map(x => `<option>${x}</option>`).join('')}</select><select id="f-kulp" class="border rounded-lg px-2 py-1.5">${Kapak.KULP.map(x => `<option>${x}</option>`).join('')}</select><select id="f-view" class="border rounded-lg px-2 py-1.5"><option value="front">Cephe</option><option value="detail">İç Detay</option></select><label class="flex items-center gap-1"><input id="f-int" type="checkbox"> Raflar saydam</label><button onclick="faceDl(1)" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white">PNG</button><button onclick="faceDl(0)" class="px-3 py-1.5 rounded-lg bg-slate-800 text-white">SVG</button></div></div><div class="text-[11px] font-bold text-slate-600">Kapak modelleri (dokunarak seçin — yalnızca <b>Düz</b> modelde kapak PVC bandı hesaplanır)</div><div id="face-gal"></div><div id="face-svg"></div>`;
  $('t-doc').innerHTML = `<div class="no-print grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border">${txt('d-name', 'Müşteri adı')}${txt('d-tel', 'Telefon')}${txt('d-adr', 'Adres', '', 'sm:col-span-2')}${txt('d-no', 'Belge no', 'SZL-' + new Date().getFullYear() + '-001')}${txt('d-firma', 'Firma adı', 'KIRLANGIÇ')}<button onclick="window.print()" class="self-end px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold">PDF / Yazdır</button></div><div id="doc-prev" class="bg-white p-5 border rounded-xl text-xs leading-relaxed space-y-3"></div>`;
  $('t-proj').innerHTML = `<div class="flex flex-wrap justify-between gap-2 border-b pb-2 no-print"><h2 class="font-bold text-lg">Kayıtlı Projeler</h2><div class="flex gap-2 text-xs font-bold"><button onclick="temizle()" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white">Verileri Temizle</button><button onclick="exportAll()" class="px-3 py-1.5 rounded-lg bg-slate-800 text-white">Tümünü JSON İndir</button><label class="px-3 py-1.5 rounded-lg bg-indigo-600 text-white cursor-pointer">JSON İçe Aktar<input type="file" accept=".json" class="hidden" onchange="importAll(this)"></label></div></div><div id="proj-list" class="space-y-2"></div>`;
  const d = LS.get('krl_draft', null);
  if (d) restore(d);
  renderHome();
  setMode('customer');
}

/* ---------- Hesap motoru ---------- */
function readCfg() { C = { kapak: $('cfg-kapak')?.value || 'MDFLAM', panel: parseFloat($('cfg-panel')?.value) || 1.8, derz: num('cfg-derz'), arkaKal: $('cfg-arka')?.value || '3mm', arkaTip: $('cfg-arkatip')?.value || 'kanal', sheet: ($('cfg-sheet')?.value || '366x183').split('x').map(Number), kerf: (num('cfg-kerf') || 3) / 10, model: $('f-model')?.value || 'Düz' }; }
function ustKot() { const hs = ROOMS.mutfak[1].concat(S.extra.mutfak || []).filter(m => (m.alt || m.ank || m.sink || m.dw) && num(m.k + '-en') > 0).map(m => m.dw ? num(m.k + '-boy') : modBoy(m)).filter(h => h > 0); const govde = hs.length ? Math.max(...hs) : 77.5; const ayak = 10, tezgah = 3, aralik = num('m-tezgah-ust-aralik') || 60; return ayak + govde + tezgah + aralik; }
function activeMods(r) { let a = ROOMS[r][1]; if (r === 'banyo') { const ay = $('b-ust-tip')?.value === 'Ayna'; a = a.filter(m => ay ? m.k !== 'b-ust' : !m.bm); } return a.concat(S.extra[r] || []); }
function bathMode() { const ay = $('b-ust-tip')?.value === 'Ayna'; ROOMS.banyo[1].forEach(m => { const c = $('card-' + m.k); if (c) c.classList.toggle('hidden', m.k === 'b-ust' ? ay : !!m.bm && !ay); }); }
function dimensionIssues(r, m) {
  const label = ROOMS[r][0], k = m.k, read = suffix => {
    const el = $(k + suffix), raw = el ? String(el.value ?? '').trim() : '';
    return { raw, value: raw === '' ? 0 : Number(raw), entered: raw !== '' };
  };
  const en = read('-en'), boy = read('-boy'), der = read('-der');
  const any = en.entered || boy.entered || der.entered;
  if (!any) return [];
  const name = (S.nm && S.nm[k]) || m.n, out = [];
  const check = (v, field) => {
    if (!Number.isFinite(v.value) || v.value <= 0) out.push(`${label} • ${name}: ${field} ölçüsü sıfır veya negatif olamaz`);
  };
  check(en, 'En');
  if (!(m.ank || m.fridge) && !boy.entered) out.push(`${label} • ${name}: Boy ölçüsü girilmedi`);
  else if (boy.entered && !((m.ank || m.fridge) && boy.value === 0)) check(boy, 'Boy');
  if (!m.mirror && !(m.dw && !['İkisi','Sol','Sağ'].includes($(k + '-dik')?.value || 'Yok'))) {
    if (!der.entered) out.push(`${label} • ${name}: Derinlik ölçüsü girilmedi`);
    else check(der, 'Derinlik');
  }
  if (m.sink) [1, 2, 3].forEach(i => {
    const d = Number($(k + `-delik-${i}-cap`)?.value || 0), x = Number($(k + `-delik-${i}-x`)?.value || 0), y = Number($(k + `-delik-${i}-y`)?.value || 0);
    if (d > 0 && (!(x > 0) || !(y > 0))) out.push(`${label} • ${name}: Delik ${i} için X ve Y konumları girilmeli`);
    if (d > 0 && (x - d / 2 < 0 || x + d / 2 > en.value || y - d / 2 < 0 || y + d / 2 > boy.value)) out.push(`${label} • ${name}: Delik ${i} arkalık sınırlarının dışında`);
  });
  return out;
}
function warnAndTitles() {
  bathMode(); const warn = [];
  Object.entries(ROOMS).forEach(([r]) => activeMods(r).forEach(m => warn.push(...dimensionIssues(r, m))));
  // Eksik/uyumsuz ölçü uyarıları kullanıcı özetinde gösterilmez; yalnızca geliştirici konsolunda tutulur.
  const old = $('warn-box'); if (old) old.remove();
  if (warn.length && typeof console !== 'undefined' && console.warn) console.warn('[KIRLANGIÇ ölçü kontrolü]', ...warn);
  Object.entries(S.nm || {}).forEach(([k, n]) => { const b = $(k + '-ttl'); if (b) b.textContent = n; const ti = $(k + '-title'); if (ti && /^(Ek )?(Alt|Üst)( Modül)?( \d+)?$/i.test(ti.value.trim()) && ti.value !== n) ti.value = n; });
}
function upTop() { const b = activeMods('mutfak').filter(m => m.k.startsWith('m-ust') && num(m.k + '-en') > 0).map(m => num(m.k + '-boy')); return b.length ? ustKot() + Math.max(...b) : 240; }
function modBoy(m) { const b = num(m.k + '-boy'); if (b > 0) return b; if (m.ank) return 85; if (m.fridge) return Math.max(0, upTop() - nisDis(m.k)); return 0; }
function nisDis(k) { return (num(k + '-nis') || 185) + 10 + 2 * Math.max(.3, num(k + '-nis-panel') || 1.8); } // niş dış yüksekliği
function modKp(m, en) { if (m.ank || m.dw || m.mirror || m.wm || m.mk) return 0; if ($(m.k + '-acik')?.checked) return 0; const k = Math.round(num(m.k + '-kapak')); if (!(k > 0) && m.ward && $('tip-gardirop')?.value === 'Sürgülü') return wardCfg(m.k).n; if (!(k > 0) && (m.alt || m.sink || m.k.startsWith('m-ust'))) return 2; return k > 0 ? k : Math.max(1, Math.ceil(en / 60)); }
function ucMod(m) { if (activeMods('mutfak').some(mm => mm.k.startsWith('m-ust') && $(mm.k + '-yer')?.value === 'Aspiratör üstü' && num(mm.k + '-en') > 0)) return null; if (!m.ank || !$(m.k + '-uc')?.checked || !$(m.k + '-ocak')?.checked || ($(m.k + '-asp')?.value || 'Düz (60 cm)') === 'Yok' || !(num(m.k + '-en') > 0) || !(num(m.k + '-uc-en') > 0)) return null; return { k: m.k + '-uc', n: 'Aspiratör Üstü Dolap', b: 0, d: 33, up: 1 }; }

function calcMod(room, label, m, tip) {
  const k = m.k, g = s => num(k + s), t = C.panel, dz = C.derz, en = g('-en'), boy = modBoy(m), der = g('-der');
  const kp = en > 0 ? modKp(m, en) : 0;
  const ra = (m.dw || m.sink) ? 0 : Math.round(g('-raf-adet'));
  const dikme = Math.round(g('-dikme'));
  const vestUst = room === 'vestiyer' && $(k + '-ust-aktif')?.checked;
  const vestUstBoy = vestUst ? 40 : 0;
  const vestUstKp = vestUst ? Math.max(1, Math.ceil(en / 60)) : 0;
  const name = (S.nm && S.nm[k]) || (m.x ? ($(k + '-title')?.value || m.n) : m.n), glass = m.glass && $(k + '-cam')?.checked, parts = [];

  // Parça ekleme fonksiyonu TV özel modüllerinden önce tanımlanmalı.
  // Aksi halde const değişkeninin zamansal kapsamı nedeniyle TV kesim hesabı hata verir.
  const add = (part, mat, cat, e, b, a, pvcPerUnit = 0) => {
    if (e > 0 && b > 0 && a > 0) parts.push({ sec: label, mod: name, part, mat, cat, en: +e.toFixed(1), boy: +b.toFixed(1), adet: a, pvcM: +(pvcPerUnit * a / 100).toFixed(2) });
  };

  if (m.tvPanel) {
    const thick = der || 1.8;
    if (en > 0 && boy > 0) add('TV MDF Taşıyıcı Pano', `MDFLAM (${thick.toFixed(1)} cm)`, 'panel', en, boy, 1, 2 * (en + boy));
    const m2 = parts.reduce((a, p) => a + p.en * p.boy * p.adet / 10000, 0);
    const b = $(k + '-m2'); if (b) b.textContent = m2.toFixed(2) + ' m²';
    return { parts, m2, doors: 0, hinged: 0 };
  }
  if (m.tvConsole) {
    if (en > 2 * t && boy > 0 && der > 0) {
      const ie = en - 2 * t;
      add('Konsol Yan Panel', `MDFLAM (${t.toFixed(1)} cm)`, 'body', der, boy, 2, boy);
      add('Konsol Üst/Alt Tabla', `MDFLAM (${t.toFixed(1)} cm)`, 'body', ie, der, 2, ie);
      add('Konsol Arkalık', `Arkalık (${C.arkaKal})`, 'back', en, boy, 1, 0);
    }
    const m2 = parts.reduce((a, p) => a + p.en * p.boy * p.adet / 10000, 0);
    const b = $(k + '-m2'); if (b) b.textContent = m2.toFixed(2) + ' m²';
    return { parts, m2, doors: 0, hinged: 0 };
  }

  if (m.lam) {
    const le = g('-duv-en'), lb = g('-duv-boy');
    if (le > 0 && lb > 0) add('TV Lambri Duvar Paneli', 'Lambri', 'lambri', le, lb, 1, 0);
    const m2 = parts.reduce((a, p) => a + p.en * p.boy * p.adet / 10000, 0);
    const b = $(k + '-m2'); if (b) b.textContent = m2.toFixed(2) + ' m²';
    return { parts, m2, doors: 0, hinged: 0 };
  }

  if (m.mirror) { if (en > 0 && boy > 0) add('Ayna', 'Ayna', 'mirror', en, boy, 1, 0); const m2 = parts.reduce((s, p) => s + p.en * p.boy * p.adet / 10000, 0); const b = $(k + '-m2'); if (b) b.textContent = m2.toFixed(2) + ' m²'; return { parts, m2, doors: 0, hinged: 0 }; }
  if (m.dw) {
    const dk = $(k + '-dik')?.value || 'Yok', dn = dk === 'İkisi' ? 2 : (dk === 'Sol' || dk === 'Sağ') ? 1 : 0;
    if (en > 0 && boy > 0 && der > 0 && dn > 0) add('Bulaşık Mak. Yan Dikme', 'MDFLAM', 'body', der, boy, dn, boy);
    if (en > 0 && boy > 0) add('Kontraplak Arka Panel', 'Kontraplak (4mm)', 'back', en, boy, 1, 0);
    const m2 = parts.reduce((s, p) => s + p.en * p.boy * p.adet / 10000, 0); const b = $(k + '-m2'); if (b) b.textContent = m2.toFixed(2) + ' m²'; return { parts, m2, doors: 0, hinged: 0 };
  }

  if (m.mk) {
    add('Yatak Arkası Lambri', 'Lambri', 'lambri', num('y-lam-en'), num('y-lam-boy'), 1, 0);
    if (en > 0 && boy > 0 && der > 0) {
      const pw = en / 4;
      add('Makyaj Dolabı Dış Yan', 'MDFLAM', 'body', der, boy, 2, boy); add('Makyaj Dolabı İç Yan', 'MDFLAM', 'body', der, 35, 2, 35);
      add('Makyaj Masası Tablası', 'MDFLAM', 'body', en, der, 1, 2 * (en + der)); add('Çekmece Altı Tabla', 'MDFLAM', 'body', pw, der, 2, pw);
      parts.push(...calcDrawerV(4, pw, 15, der, label, 'Makyaj Çekmecesi'));
      add('Ayna', 'Ayna', 'mirror', g('-ayna-en'), g('-ayna-boy'), 1, 0);
    }
    const m2 = parts.reduce((a, p) => a + p.en * p.boy * p.adet / 10000, 0); const b = $(k + '-m2'); if (b) b.textContent = m2.toFixed(2) + ' m²'; return { parts, m2, doors: 4, hinged: 0 };
  }
  if (m.wm) {
    if (en > 0 && boy > 0 && der > 0) { add('Kabin Yan Dikme', 'MDFLAM', 'body', der, boy, 2, boy); add('Kabin Üst Tabla', 'MDFLAM', 'body', en - 2 * t, der, 1, en - 2 * t); }
    const m2 = parts.reduce((a, p) => a + p.en * p.boy * p.adet / 10000, 0); const b = $(k + '-m2'); if (b) b.textContent = m2.toFixed(2) + ' m²'; return { parts, m2, doors: 0, hinged: 0 };
  }
  let ie = 0, icYuk = 0;
  const ward = !!(m.ward || room === 'gardirop');
  if (ward && en > 0 && boy > 0 && der > 0) {
    const c = wardCfg(k), di = c.slide ? Math.max(10, der - 10) : der, am = `Arkalık (${C.arkaKal})`;
    ie = Math.max(1, en - 2 * t); icYuk = Math.max(1, boy - c.baza - 2 * t);
    const bw = Math.max(1, (ie - (c.n - 1) * t) / c.n), side = Math.min(2, c.n), mid = c.n - side;
    add('Dış Yan Dikme (yere kadar)', 'MDFLAM', 'body', der, boy, 2, boy);
    add('Üst/Alt Tabla', 'MDFLAM', 'body', ie, der, 2, ie);
    add('Baza Ön/Arka', 'MDFLAM', 'body', ie, c.baza, 2, ie);
    add('Baza Ara Takoz', 'MDFLAM', 'body', Math.max(1, der - 2 * t), c.baza, c.n + 1);
    add('İç Ara Dikme', 'MDFLAM', 'body', di, icYuk, c.n - 1, icYuk);
    add('Üst Bölüm Rafı', 'MDFLAM', 'body', bw, di, c.n, bw);
    add('Orta Modül Rafı', 'MDFLAM', 'body', bw, di, mid * c.ra, bw);
    if (side * c.ca > 0) {
      parts.push(...calcDrawerV(side * c.ca, bw, c.ch, di, label, 'Yan Modül Çekmecesi'));
    }
    add('Arkalık', am, 'back', en, boy - c.baza, 1);
  } else if (room === 'vestiyer' && en > 0 && boy > 0 && der > 0) {
    ie = Math.max(1, en - 2 * t); icYuk = Math.max(1, boy - 10 - 2 * t);
    const n = dikme + 1, bw = Math.max(1, (ie - dikme * t) / n), am = `Arkalık (${C.arkaKal})`;
    add('Yan Dikme', 'MDFLAM', 'body', der, boy, 2, boy);
    add('Üst/Alt Tabla', 'MDFLAM', 'body', ie, der, 2, ie);
    add('Baza Ön/Arka', 'MDFLAM', 'body', ie, 10, 2, ie);
    add('Baza Takoz', 'MDFLAM', 'body', Math.max(1, der - 2 * t), 10, n + 1);
    add('İç Ara Dikme', 'MDFLAM', 'body', der - 2, icYuk, dikme, icYuk);
    add('Alt Raf', 'MDFLAM', 'body', bw, der - 2, 2 * n, bw);
    add('Üst Raf', 'MDFLAM', 'body', bw, der - 2, n, bw);
    add('Arkalık', am, 'back', en, boy - 10, 1);
  } else if (en > 0 && boy > 0 && der > 0) {
    const nis = m.fridge ? (g('-nis') || 185) : 0, nisBosluk = m.fridge ? 10 : 0;
    ie = Math.max(1, en - (m.fridge ? 2 : 2) * t);
    const baza = 0;
    icYuk = Math.max(1, boy - baza - (m.alt && room === 'mutfak' ? t : 2 * t));

    if (m.fridge) {
      const nisIcYuk = nis + nisBosluk;
      const panelKal = Math.max(0.3, g('-nis-panel') || t);
      const panelDer = Math.max(1, g('-nis-der') || der);
      const yanSecim = $(k + '-nis-yan')?.value || 'İkisi';
      const solVar = yanSecim === 'İkisi' || yanSecim === 'Sol';
      const sagVar = yanSecim === 'İkisi' || yanSecim === 'Sağ';
      if (sagVar) add('Buzdolabı Nişi Sağ Yan Panel', 'MDFLAM', 'body', panelDer, nisIcYuk + 2 * panelKal, 1, nisIcYuk + 2 * panelKal);
      if (solVar) add('Buzdolabı Nişi Sol Yan Panel', 'MDFLAM', 'body', panelDer, nisIcYuk + 2 * panelKal, 1, nisIcYuk + 2 * panelKal);
      const ustAltEn = Math.max(1, en - (solVar ? panelKal : 0) - (sagVar ? panelKal : 0));
      add('Buzdolabı Nişi Üst Panel', 'MDFLAM', 'body', ustAltEn, panelDer, 1, ustAltEn);
      add('Buzdolabı Nişi Alt Panel', 'MDFLAM', 'body', ustAltEn, panelDer, 1, ustAltEn);
      add('Buzdolabı Üstü Dolap Yan Dikme', 'MDFLAM', 'body', der, boy, 2, boy);
    }
    else add('Yan Dikme', 'MDFLAM', 'body', der, Math.max(1, boy - baza), 2, Math.max(1, boy - baza));

    if (m.ank) {
      const us = g('-ust') || 8.2, ab = g('-altb') || 17.3, cp = $(k + '-atip')?.value === 'Çekmece';
      add('Taban', 'MDFLAM', 'body', ie, der, 1, ie); add('Fırın Nişi Tabanı', 'MDFLAM', 'body', ie, Math.max(1, der - 2), 1, ie); add('Üst Kuşak (ön/arka)', 'MDFLAM', 'body', ie, us, 2, ie);
      // Fırının altında küçük, aşağı açılır kapaklı servis/depolama bölmesi.
      if (cp) parts.push(...calcDrawerV(1, ie, +Math.max(1, ab - 10.4).toFixed(1), der, label));
      else add('Fırın Altı Aşağı Açılır Kapak', C.kapak, 'door', Math.max(1, en - 2 * dz), Math.max(1, ab - 2 * dz), 1, C.model === 'Düz' ? 2 * (Math.max(1, en - 2 * dz) + Math.max(1, ab - 2 * dz)) : 0);
    } else if ((m.alt && room === 'mutfak') || k === 'k-alt' || k === 'b-alt' || k.startsWith('banyo-x')) {
      add('Taban', 'MDFLAM', 'body', ie, der, 1, ie); add('Kuşak (ön/arka)', 'MDFLAM', 'body', ie, 10, 2, ie);
    } else {
      add('Alt/Üst Tabla', 'MDFLAM', 'body', ie, der, 2, ie);
      if (baza) add('Baza Kuşağı', 'MDFLAM', 'body', ie, baza, 1, ie);
    }

    {
      const am = `Arkalık (${m.sink ? '3mm kontrplak' : C.arkaKal})`;
      const backW = m.sink || C.arkaTip === 'cakma' ? en : Math.max(1, en - 2 * t - .4);
      const backH = m.sink || C.arkaTip === 'cakma' ? boy : Math.max(1, boy - 2 * t - .4);
      const holes = m.sink ? [1, 2, 3].map(i => ({ i, d: g(`-delik-${i}-cap`), x: g(`-delik-${i}-x`), y: g(`-delik-${i}-y`) })).filter(h => h.d > 0) : [];
      const invalid = holes.filter(h => h.x <= 0 || h.y <= 0 || h.x - h.d / 2 < 0 || h.x + h.d / 2 > backW || h.y - h.d / 2 < 0 || h.y + h.d / 2 > backH);
      const holeText = holes.filter(h => !invalid.includes(h)).map(h => `Delik ${h.i}: Ø${h.d} cm, X${h.x} cm, Y${h.y} cm`).join(' | ');
      const backName = m.sink ? (holeText ? `Arkalık (tesisat delikleri: ${holeText})` : 'Arkalık (tesisat delikleri ölçülmedi)') : 'Arkalık';
      add(backName, am, 'back', backW, backH, 1, 0);
    }
  }

  const infoEl = $(k + '-raf-info');
  if (!ward && room !== 'vestiyer' && ra > 0 && en > 0 && der > 0 && boy > 0) {
    const rafEn = Math.max(1, ie), rafDer = Math.max(1, der - 1), rafAralik = (icYuk - ra * t) / (ra + 1);
    add('İç Raf (oto)', 'MDFLAM', 'body', rafEn, rafDer, ra, rafEn);
    if (infoEl) { infoEl.classList.remove('hidden'); infoEl.textContent = `Otomatik Raf: ${rafEn.toFixed(1)} × ${rafDer.toFixed(1)} cm • ${ra} raf için eşit aralık: ${rafAralik.toFixed(1)} cm`; }
  } else if (infoEl) infoEl.classList.add('hidden');

  if (vestUst && vestUstBoy > 0 && vestUstKp > 0 && en > 0) {
    const kw = Math.max(1, (en - (vestUstKp + 1) * dz) / vestUstKp), kh = Math.max(1, vestUstBoy - 2 * dz);
    add('Üst Dolap Kapak', C.kapak, 'door', kw, kh, vestUstKp, C.model === 'Düz' ? 2 * (kw + kh) : 0);
  }
  if (kp > 0 && en > 0 && boy > 0) {
    const ov = tip === 'Sürgülü' ? (kp - 1) * 2.5 : (kp + 1) * dz;
    const effBoy = vestUst ? Math.max(1, boy - vestUstBoy) : ward ? boy - wardCfg(k).baza : room === 'vestiyer' ? boy - 10 : boy;
    const kw = Math.max(1, (en - (ward && tip === 'Sürgülü' ? -ov : ov)) / kp), kh = Math.max(1, effBoy - (room === 'mutfak' && m.alt && !m.fridge ? 10 : 0) - 2 * dz);
    add(glass ? 'Cam Kapak' : 'Kapak', glass ? 'Cam Kapak' : C.kapak, glass ? 'glass' : 'door', kw, kh, kp, (!glass && C.model === 'Düz') ? 2 * (kw + kh) : 0);
  }
  if (k === 'k-alt') { const L = kahveLambri(); if (L) add('Kahve Köşesi Lambri Paneli', 'Lambri', 'lambri', L.en, L.boy, 1, 0); }
  const m2 = parts.reduce((s, p) => s + p.en * p.boy * p.adet / 10000, 0);
  const b = $(k + '-m2'); if (b) b.textContent = m2.toFixed(2) + ' m²';
  return { parts, m2, doors: kp + vestUstKp + (m.ank && $(k + '-atip')?.value === 'Çekmece' ? 1 : 0), hinged: tip === 'Sürgülü' ? 0 : (kp + vestUstKp) };
}

function calcDrawer(p, label) {
  const a = Math.round(num(p + '-adet')), en = num(p + '-en'), bo = num(p + '-boy'), de = num(p + '-der');
  // Gizli frenli ray boşluğu marka/model toleransına göre kullanıcı tarafından değiştirilebilir.
  const railGap = p === 'm-cek' ? Math.max(0, num('m-cek-ray-pay') || 2.1) : 2.1;
  return calcDrawerV(a, en, bo, de, label, 'Çekmece', railGap, p === 'm-cek');
}
function calcDrawerV(a, en, bo, de, label, modName = 'Çekmece', railGap = 2.1, separateFacade = false) {
  const t = C.panel; if (!(a && en && bo && de)) return [];
  const boxW = Math.max(1, en - 2 * t - railGap), boxD = Math.max(1, de - 2), parts = [];
  const mk = (part, mat, cat, e, b, adet, pvcLen = 0) => parts.push({ sec: label, mod: modName, part, mat, cat, en: +e.toFixed(1), boy: +b.toFixed(1), adet, pvcM: +(pvcLen * adet / 100).toFixed(2) });
  // Kutu ön/arka ve yanlar gövde malzemesidir; lake görünen ön yüz ayrı parçadır.
  mk('Çekmece Kutu Ön/Arka', 'MDFLAM', 'body', boxW, bo, a * 2, boxW);
  mk('Çekmece Kutu Yan', 'MDFLAM', 'body', boxD, bo, a * 2, boxD);
  mk('Çekmece Tabanı', `Arkalık (${C.arkaKal})`, 'back', boxW, boxD, a, 0);
  if (separateFacade) {
    const facadeW = Math.max(1, en - 2 * C.derz), facadeH = Math.max(1, bo - 2 * C.derz);
    mk('Lake Çekmece Ön Kapak', C.kapak, 'door', facadeW, facadeH, a, C.model === 'Düz' ? 2 * (facadeW + facadeH) : 0);
  }
  return parts;
}

let tmr; const sched = () => { clearTimeout(tmr); tmr = setTimeout(recalc, 200); };
function recalc() {
  readCfg(); const P = S.prices, parts = [], rm = {}; let doors = 0, hinged = 0;
  { const mL0 = layout('mutfak'); S.nm = {}; mL0.lA.concat(mL0.lB, mL0.uA, mL0.uB).forEach(x => { if (x.gen) S.nm[x.k] = x.name; }); }
  for (const [r, [label]] of Object.entries(ROOMS)) {
    rm[r] = 0; const tip = $('tip-' + r)?.value || 'Menteşeli';
    activeMods(r).forEach(m => {
      // Kısmi veya geçersiz ölçülü modülün parçalarını kesim listesine sokma.
      if (dimensionIssues(r, m).length) return;
      const x = calcMod(r, label, m, tip); rm[r] += x.m2; doors += x.doors; hinged += x.hinged; parts.push(...x.parts);
      if (m.ank) { const u = ucMod(m); if (u) { const y2 = calcMod(r, label, u, tip); rm[r] += y2.m2; doors += y2.doors; hinged += y2.hinged; parts.push(...y2.parts); } }
    });
    const dr = r === 'mutfak' ? calcDrawer('m-cek', label) : r === 'kahve' ? calcDrawer('k-cek', label) : [];
    dr.forEach(p => rm[r] += p.en * p.boy * p.adet / 10000); parts.push(...dr);
  }
  const mLay = layout('mutfak'), altEn = mLay.lA.concat(mLay.lB).filter(x => !x.notez && !x.dw).reduce((s, x) => s + x.en, 0), ustEn = mLay.uA.concat(mLay.uB).reduce((s, x) => s + x.en, 0);
  const addKusak = (part, e, b) => { if (e > 0) { const nP = Math.max(1, Math.ceil(e / (Math.max(C.sheet[0], C.sheet[1]) - 2))); parts.push({ sec: 'Mutfak', mod: 'Boydan Boya Kuşak', part: part + (nP > 1 ? ` (${nP} parça)` : ''), mat: C.kapak, cat: 'door', en: +(e / nP).toFixed(1), boy: b, adet: nP, pvcM: +(C.model === 'Düz' ? e / 100 : 0).toFixed(2) }); rm.mutfak += e * b / 10000; } };
  const kusakVar = $('cfg-kusak')?.value === 'Eklensin';
  if (kusakVar && altEn > 0) addKusak('Alt Baza Kuşağı (10 cm)', altEn, 10);
  // Dekoratif alt kuşak, tek boydan boya şerit değil; her üst modülün alt tablasına içeriden bağlanan ayrı parçadır.
  mLay.uA.concat(mLay.uB).filter(x => kusakVar && x.en > 0).forEach((u, i) => {
    const w = Math.max(1, u.en);
    parts.push({ sec: 'Mutfak', mod: u.name || 'Üst Dolap', part: `Üst Dolap Alt Dekor Kuşağı ${i + 1} (5 cm • dış genişlikle sıfır • içten gizli montaj)`, mat: C.kapak, cat: 'door', en: +w.toFixed(1), boy: 5, adet: 1, pvcM: +(C.model === 'Düz' ? (w + 5) / 100 : 0).toFixed(2) });
    rm.mutfak += w * 5 / 10000;
  });

  const A = c => parts.filter(p => p.cat === c).reduce((s, p) => s + p.en * p.boy * p.adet / 10000, 0);
  const body = A('body'), tvPanelArea = A('panel'), door = A('door'), glass = A('glass'), back = A('back'), mirror = A('mirror'), pvc = parts.reduce((s, p) => s + p.pvcM, 0), tezRun = mLay.lA.concat(mLay.lB).filter(x => !x.tall), tezD = tezRun.length ? Math.max(...tezRun.map(x => x.der || 60)) + 5 : 0,
    tez = num('t-m2') || +(tezRun.reduce((a, x) => a + x.en, 0) * tezD / 10000).toFixed(2), lam = A('lambri');
  const auto = { 'Menteşe': hinged * 2, 'Kulp': doors, 'Aşağı Açılır Kapak Mekanizması': mLay.lA.concat(mLay.lB).filter(x => x.ank && $(x.k + '-atip')?.value !== 'Çekmece').length, 'Piston': mLay.lA.concat(mLay.lB).reduce((s, x) => s + ((x.ank && x.uc && x.uc.up) ? x.uc.piston : 0), 0), 'Ayak': 4 * mLay.lA.concat(mLay.lB).filter(x => (x.alt || x.ank || x.drawer) && !x.fridge).length };
  { const has = k => num(k + '-en') > 0 && num(k + '-boy') > 0;
    auto['Ayak'] += 4 * ['k-alt', 'k-yan'].filter(has).length;
    activeMods('gardirop').filter(m => has(m.k)).forEach(m => {
      const c = wardCfg(m.k), side = Math.min(2, c.n), add = (h, q) => auto[h] = (auto[h] || 0) + q;
      add('Askı Borusu', side); add('Frenli Ray', side * c.ca); add('Kulp', side * c.ca); if (c.slide) add('Sürgü Mekanizma', 1);
    });
    if (has('k-ust')) auto['Askı elemanı ( L Demir )'] = 4;
    const led = ['k-ust', 'k-yan'].filter(k => has(k) && $(k + '-cam')?.checked).reduce((t, k) => t + (Math.round(num(k + '-raf-adet')) + 1) * Math.max(0, num(k + '-en') - 2 * C.panel) / 100, 0);
    if (led > 0) auto['LED Şerit (m)'] = +led.toFixed(2); }
  const hwQ = h => (auto[h] || 0) + (S.hw[h] || 0), hwCost = HW.reduce((s, h) => s + hwQ(h) * (S.hwP[h] || 0), 0);
  const plateCost = (body + tvPanelArea) * P.govde + door * P.kapak + back * P.arka + glass * P.cam + pvc * P.pvc, nakliye = +P.nakliye || 0;
  const lines = [[`Gövde (${body.toFixed(2)} m²)`, body * P.govde], [`TV taşıyıcı MDF pano (${tvPanelArea.toFixed(2)} m²)`, tvPanelArea * P.govde], [`Kapak (${door.toFixed(2)} m²)`, door * P.kapak], [`Arkalık (${back.toFixed(2)} m²)`, back * P.arka], [`Cam kapak (${glass.toFixed(2)} m²)`, glass * P.cam], [`Ayna (${mirror.toFixed(2)} m²)`, mirror * (P.ayna || 0)], [`PVC kenar bandı (${pvc.toFixed(1)} m)`, pvc * P.pvc], [`Lambri duvar paneli (${lam.toFixed(2)} m²)`, lam * (P.lambri || 0)], ['Hırdavat & aksesuar', hwCost], ['Nakliye ve Taşıma Ücreti', nakliye]].filter(l => l[1] > 0);
  const sub = lines.reduce((s, l) => s + l[1], 0), labor = sub * P.isc / 100, tezCost = tez * P.tezgah, net = sub + labor + tezCost, kdv0 = net * P.kdv / 100, total = Math.round(net + kdv0), kdv = total - net, F = sub > 0 ? (sub + labor) / sub : 1;
  const roomNet = {}, roomTot = {};
  { const rr = {}; let sr = 0; Object.keys(ROOMS).forEach(r => { const pr = parts.filter(p => p.sec === ROOMS[r][0]), Z = c => pr.filter(p => p.cat === c).reduce((s, p) => s + p.en * p.boy * p.adet / 10000, 0); rr[r] = (Z('body') + Z('panel')) * P.govde + Z('door') * P.kapak + Z('back') * P.arka + Z('glass') * P.cam + Z('mirror') * (P.ayna || 0) + Z('lambri') * (P.lambri || 0) + pr.reduce((s, p) => s + p.pvcM, 0) * P.pvc; sr += rr[r]; }); const rest = hwCost + nakliye; Object.keys(ROOMS).forEach(r => { roomNet[r] = (sr > 0 ? (rr[r] + rest * rr[r] / sr) * F : 0) + (r === 'mutfak' ? tezCost : 0); roomTot[r] = roomNet[r] * (1 + P.kdv / 100); }); }
  const cutParts = [], LIM = [C.sheet[0] - 2, C.sheet[1] - 2], fits = (a, b) => (a <= LIM[0] && b <= LIM[1]) || (b <= LIM[0] && a <= LIM[1]);
  parts.forEach(p => {
    if (C.model !== 'Düz' && p.cat === 'door' && p.part.includes('Kapak')) return;
    if (p.cat !== 'back' || fits(p.en, p.boy)) return cutParts.push(p);
    const am = [...activeMods('gardirop'), ...activeMods('vestiyer')].find(m => ((S.nm && S.nm[m.k]) || $(m.k + '-title')?.value || m.n) === p.mod && ['Gardırop', 'Vestiyer'].includes(p.sec));
    const bays = !am ? 1 : p.sec === 'Gardırop' ? wardCfg(am.k).n : Math.round(num(am.k + '-dikme')) + 1;
    let nx = bays, ny = 1;
    while (!fits(p.en / nx, p.boy / ny) && nx * ny < 64) { if (p.en / nx >= p.boy / ny) nx++; else ny++; }
    cutParts.push({ ...p, part: p.part + ' (bölünmüş)', en: +(p.en / nx).toFixed(1), boy: +(p.boy / ny).toFixed(1), adet: p.adet * nx * ny });
  });
  const groups = {};
  cutParts.forEach(p => { const key = [p.mat, p.en, p.boy].join('|'), q = groups[key]; if (!q) return groups[key] = { ...p }; q.adet += p.adet; q.pvcM += p.pvcM; ['sec', 'mod', 'part'].forEach(f => { if (!q[f].split(', ').includes(p[f])) q[f] += ', ' + p[f]; }); });
  const cutList = Object.values(groups);
  const res = Nesting.nest(cutList, { sheetW: C.sheet[0], sheetH: C.sheet[1], kerf: C.kerf, margin: 1, skipMats: ['Cam Kapak', 'Ayna', 'Lambri'] });
  S.calc = { cut: cutList, parts, rm, lines, sub, labor, net, kdv, total, F, auto, hwQ, res, hwCost, plateCost, nakliye, tez, tezCost, roomNet, roomTot, m2: Object.values(rm).reduce((a, b) => a + b, 0) };
  renderSide(); renderDoc(); warnAndTitles();
  if (S.tab === 'cut') renderCut(); if (S.tab === 'face') renderFace(); if (S.tab === '3d') render3D(); if (S.tab === 'hw') renderHw(); if (S.tab === 'home') renderHome();
  LS.set('krl_draft', snap());
}

/* ---------- Görünümler ---------- */
function renderSide() {
  const c = S.calc, acc = S.mode === 'account';
  $('side').innerHTML = `<div class="flex justify-between border-b pb-2"><b class="text-base">Özet${acc ? ' <span class="text-[10px] font-bold text-emerald-700">• HESAP MODU</span>' : ''}</b></div>`
    + (acc ? '' : Object.keys(ROOMS).filter(r => c.roomTot && c.roomTot[r] > 0).map(r => `<div class="flex justify-between border-b border-slate-100 py-1"><span>${ROOMS[r][0]}</span><b>${fmt0(c.roomTot[r])}</b></div>`).join(''))
    + (acc ? `<div class="flex justify-between font-bold text-slate-700"><span>Gereken plaka</span><span>${c.res.totals.sheets} adet • %${(c.res.totals.utilization * 100).toFixed(0)} doluluk</span></div>` : '')
    + (acc && c.res.totals.unplaced ? `<div class="p-2 rounded bg-rose-50 border border-rose-200 text-rose-700 font-bold">⚠ ${c.res.totals.unplaced} parça plakaya sığmıyor</div>` : '')
    + (acc ? `<div class="p-3 rounded-xl bg-slate-900 text-white space-y-1">${Object.keys(ROOMS).filter(r => c.roomNet[r] > 0).map(r => `<div class="flex justify-between"><span>${ROOMS[r][0]}</span><b>${fmt(c.roomNet[r])}</b></div>`).join('')}<div class="flex justify-between border-t border-slate-700 pt-1"><span>KDV hariç</span><b>${fmt(c.net)}</b></div><div class="flex justify-between"><span>KDV (%${S.prices.kdv})</span><b>${fmt(c.kdv)}</b></div></div>` : '')
    + `<div class="p-3 rounded-xl bg-emerald-600 text-white flex justify-between items-center text-sm"><span class="font-bold">Genel Toplam (KDV dahil)</span><b class="text-lg">${fmt0(c.total)}</b></div>`;
}
function renderCut() {
  const c = S.calc; $('plates').innerHTML = Nesting.renderHtml(c.res);
  $('cut-table').innerHTML = `<table class="w-full text-left text-xs"><thead class="bg-slate-900 text-white"><tr>${['Bölüm / Modül', 'Parça', 'Malzeme', 'En', 'Boy', 'Adet', 'PVC (m)', 'm²'].map(h => `<th class="py-2 px-3">${h}</th>`).join('')}</tr></thead><tbody class="divide-y">${c.cut.length ? c.cut.map(p => `<tr><td class="py-1.5 px-3 font-semibold">${esc(p.sec)} — ${esc(p.mod)}</td><td class="px-3">${esc(p.part)}</td><td class="px-3">${esc(p.mat)}</td><td class="px-3">${p.en}</td><td class="px-3">${p.boy}</td><td class="px-3 font-bold">${p.adet}</td><td class="px-3">${p.pvcM.toFixed(2)}</td><td class="px-3 font-bold">${(p.en * p.boy * p.adet / 10000).toFixed(2)}</td></tr>`).join('') : '<tr><td colspan="8" class="py-4 text-center text-slate-400">Henüz ölçü girilmedi.</td></tr>'}</tbody></table>`;
}
function renderHw() {
  const c = S.calc, acc = S.mode === 'account'; if (!c) return;
  $('t-hw').innerHTML = `<h2 class="font-bold text-lg border-b pb-2">Hırdavat</h2><div class="overflow-x-auto border rounded-xl"><table class="w-full text-xs"><thead class="bg-slate-900 text-white"><tr><th class="p-2 text-left">Kalem</th><th>Otomatik</th><th>İlave</th><th>Toplam</th>${acc ? '<th>Birim ₺</th><th class="text-right pr-2">Tutar</th>' : ''}</tr></thead><tbody class="divide-y">${HW.map(h => `<tr class="text-center"><td class="p-2 text-left font-bold">${h}</td><td>${c.auto[h] || 0}</td><td><input type="number" min="0" value="${S.hw[h]}" onchange="S.hw['${h}']=parseFloat(this.value)||0;recalc()" class="w-16 border rounded text-center"></td><td class="font-extrabold">${c.hwQ(h)}</td>${acc ? `<td><input type="number" min="0" value="${S.hwP[h]}" onchange="S.hwP['${h}']=parseFloat(this.value)||0;LS.set('krl_hwp',S.hwP);recalc()" class="w-20 border rounded text-right"></td><td class="text-right pr-2 font-bold">${fmt(c.hwQ(h) * S.hwP[h])}</td>` : ''}</tr>`).join('')}</tbody></table></div>`;
}
function renderDoc() {
  const c = S.calc, P = S.prices, v = id => esc($(id)?.value || '');
  const date = new Date().toLocaleDateString('tr-TR'), until = new Date(Date.now() + P.gecerlilik * 864e5).toLocaleDateString('tr-TR');
  const vis = Object.keys(ROOMS).map(r => [r, facadeSvg(r, { small: 1 })]).filter(x => x[1]), visHtml = vis.length ? `<div class="grid sm:grid-cols-2 gap-2">${vis.map(x => x[1]).join('')}</div>` : '';
  const dl = S.mode === 'account' ? c.lines.map(l => [l[0], l[1] * (c.sub ? c.F : 1)]).concat(c.tezCost > 0 ? [[`Mutfak tezgahı (${c.tez.toFixed(2)} m²)`, c.tezCost]] : []) : Object.keys(ROOMS).filter(r => c.roomNet[r] > 0).map(r => [ROOMS[r][0], c.roomNet[r]]);
  const rows = dl.map((l, i) => `<tr><td class="p-1.5">${i + 1}</td><td class="p-1.5">${esc(l[0])}</td><td class="p-1.5 text-right">${fmt(l[1])}</td></tr>`).join('');
  const k = Math.round(c.total * P.kapora / 100), o = Math.round((c.total - k) / 2), o2 = c.total - k - o;
  $('doc-prev').innerHTML = `<div class="flex flex-wrap justify-between items-center border-b-2 border-slate-900 pb-3 gap-2"><div>${brandLogo(false, 'PROFORMA FATURA / İMALAT SÖZLEŞMESİ')}</div><div class="text-right">Belge No: <b>${v('d-no')}</b><br>Tarih: <b>${date}</b><br>Geçerlilik: <b>${until}</b></div></div>
  <div class="bg-slate-50 p-2 rounded border">Sayın <b>${v('d-name') || '-'}</b> • Tel: ${v('d-tel') || '-'} • Adres: ${v('d-adr') || '-'}</div>
  <table class="w-full border-collapse"><thead class="bg-slate-900 text-white"><tr><th class="p-1.5 w-8">#</th><th class="p-1.5 text-left">Mal / Hizmet (montaj dahil)</th><th class="p-1.5 text-right">Tutar (KDV hariç)</th></tr></thead><tbody class="divide-y">${rows || '<tr><td colspan="3" class="p-3 text-center text-slate-400">Ölçü girilmedi.</td></tr>'}</tbody></table>
  <div class="ml-auto w-64 space-y-1"><div class="flex justify-between"><span>Toplam (KDV hariç)</span><b>${fmt(c.net)}</b></div><div class="flex justify-between"><span>KDV (%${P.kdv})</span><b>${fmt(c.kdv)}</b></div><div class="flex justify-between text-sm border-t pt-1"><b>Ödenecek Toplam</b><b>${fmt0(c.total)}</b></div></div>
  <div class="grid grid-cols-3 gap-2"><div class="p-2 border rounded">Kapora %${P.kapora}<br><b>${fmt0(k)}</b></div><div class="p-2 border rounded">İmalat ortası<br><b>${fmt0(o)}</b></div><div class="p-2 border rounded">Montaj teslimi<br><b>${fmt0(o2)}</b></div></div>
  ${visHtml}<div class="grid grid-cols-2 gap-8 pt-8 text-center"><div class="border-t pt-1">${v('d-firma') || 'KIRLANGIÇ'} Yetkilisi (Kaşe / İmza)</div><div class="border-t pt-1">Müşteri (İmza)</div></div>`;
}

function buildSet() {
  if (S.mode !== 'account') { $('t-set').innerHTML = ''; return; }
  $('t-set').innerHTML = `<h2 class="font-bold text-lg border-b pb-2">Fiyat Ayarı</h2><div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${Object.keys(PLAB).map(k => `<div><label class="block text-[11px] font-semibold mb-1">${PLAB[k]}</label><input type="number" min="0" step="any" value="${S.prices[k]}" onchange="S.prices['${k}']=parseFloat(this.value)||0;LS.set('krl_prices',S.prices);recalc()" class="w-full px-2 py-1.5 rounded-lg border bg-white text-sm font-bold"></div>`).join('')}</div>`;
}

const EXP = () => LS.get('krl_exp', []);
function addExp() { const n = $('e-n').value.trim(), a = parseFloat($('e-a').value) || 0; if (!n || a <= 0) return; LS.set('krl_exp', [...EXP(), { id: Date.now(), n, a, d: $('e-d').value || isoLocal(), paid: true }]); renderAcc(); }
function delExp(id) { LS.set('krl_exp', EXP().filter(e => e.id !== id)); renderAcc(); }
function toggleExpPaid(id) { LS.set('krl_exp', EXP().map(e => e.id === id ? { ...e, paid: !e.paid } : e)); renderAcc(); }
function updateProjFin(pid, fn) { const list = LS.get('krl_projects', []), p = list.find(x => x.id === pid); if (!p) return; if (!p.fin) p.fin = { kapora: Math.round(p.total * S.prices.kapora / 100), kaporaPaid: false, kaporaDate: p.date, taksitAdet: 2, taksitGun: 15, taksitler: [] }; fn(p); LS.set('krl_projects', list); renderAcc(); }
function genTaksit(pid) {
  updateProjFin(pid, p => {
    const f = p.fin, paid = (f.taksitler || []).filter(t => t.paid);
    const remK = Math.max(0, Math.round((p.total - (f.kapora || 0) - paid.reduce((a, t) => a + t.tutar, 0)) * 100));
    const n = Math.max(1, Math.min(60, parseInt(f.taksitAdet) || 1)), eachK = Math.floor(remK / n), base = parseISO(p.date), day = Math.min(28, Math.max(1, parseInt(f.taksitGun) || 15));
    const yeni = remK === 0 ? [] : Array.from({ length: n }, (_, i) => {
      const dt = new Date(base.getFullYear(), base.getMonth() + paid.length + i + 1, day);
      return { tutar: (i === n - 1 ? remK - eachK * (n - 1) : eachK) / 100, tarih: isoLocal(dt), paid: false };
    });
    f.taksitler = paid.concat(yeni).map((t, i) => ({ ...t, no: i + 1 }));
  });
}
function setFin(pid, key, v) { updateProjFin(pid, p => { p.fin[key] = Math.max(0, parseFloat(v) || 0); }); }
function payKapora(pid) { updateProjFin(pid, p => { p.fin.kaporaPaid = !p.fin.kaporaPaid; if (p.fin.kaporaPaid) p.fin.kaporaDate = isoLocal(); }); }
function payTaksit(pid, i) { updateProjFin(pid, p => { const t = p.fin.taksitler[i]; t.paid = !t.paid; if (t.paid) t.odeme = isoLocal(); else delete t.odeme; }); }
function tahsilatHtml(projects) {
  const tr = d => parseISO(d).toLocaleDateString('tr-TR'), today = isoLocal();
  const cls = on => `px-2 py-1 rounded font-bold ${on ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-800'}`;
  const num = (pid, key, v, w) => `<input type="number" min="0" value="${v}" onchange="setFin(${pid},'${key}',this.value)" class="${w} border rounded px-1 py-1">`;
  return `<h3 class="font-bold text-sm">Tahsilat (onaylı projeler)</h3>` + (projects.map(p => {
    const id = +p.id, f = p.fin || { kapora: Math.round(p.total * S.prices.kapora / 100), taksitAdet: 2, taksitGun: 15, taksitler: [] }, list = f.taksitler || [];
    const got = (f.kaporaPaid ? f.kapora : 0) + list.filter(t => t.paid).reduce((a, t) => a + t.tutar, 0);
    const plan = f.kapora + list.reduce((a, t) => a + t.tutar, 0), uyum = list.length && Math.abs(plan - p.total) > .5;
    return `<div class="p-3 border rounded-xl space-y-2 text-xs">
      <div class="flex flex-wrap justify-between gap-2"><b>${esc(p.name)}</b><span>Toplam <b>${fmt(p.total)}</b> • Alınan <b class="text-emerald-700">${fmt(got)}</b> • Kalan <b class="text-rose-700">${fmt(p.total - got)}</b></span></div>
      <div class="flex flex-wrap items-center gap-2">Kapora ${num(id, 'kapora', f.kapora, 'w-24')} <button onclick="payKapora(${id})" class="${cls(f.kaporaPaid)}">${f.kaporaPaid ? '✓ Alındı' : 'Alındı işaretle'}</button></div>
      <div class="flex flex-wrap items-center gap-2">Kalan taksit sayısı ${num(id, 'taksitAdet', f.taksitAdet, 'w-14')} Ayın günü ${num(id, 'taksitGun', f.taksitGun, 'w-14')} <button onclick="genTaksit(${id})" class="px-2 py-1 rounded bg-indigo-600 text-white font-bold">Taksit planı oluştur</button></div>
      ${uyum ? `<div class="text-amber-700 font-bold">⚠ Plan toplamı (${fmt(plan)}) proje tutarıyla uyuşmuyor. Planı yeniden oluşturun.</div>` : ''}
      ${list.map((t, i) => `<div class="flex justify-between items-center gap-2 border-t pt-1"><span>${i + 1}. taksit • ${tr(t.tarih)}${!t.paid && t.tarih < today ? ' <b class="text-rose-700">gecikti</b>' : ''}</span><span class="flex items-center gap-2"><b>${fmt(t.tutar)}</b><button onclick="payTaksit(${id},${i})" class="${cls(t.paid)}">${t.paid ? '✓ Alındı' : 'Alındı'}</button></span></div>`).join('')}
    </div>`;
  }).join('') || '<div class="text-xs text-slate-400">Onaylı proje yok. Projeler sekmesinden bir projeyi onaylayın.</div>');
}
function renderAcc() {
  if (S.mode !== 'account') { $('t-acc').innerHTML = ''; return; }
  const projects = LS.get('krl_projects', []).filter(p => p.status === 'Onaylı'), expenses = EXP();
  let totalGelir = 0, totalGider = 0, cariBorc = 0; const monthly = {};
  const addM = (d, gel, gid) => { const ym = (d || isoLocal()).slice(0, 7); if (!monthly[ym]) monthly[ym] = { g: 0, e: 0 }; monthly[ym].g += gel; monthly[ym].e += gid; };
  projects.forEach(p => { if (p.fin) { if (p.fin.kaporaPaid && p.fin.kapora > 0) { totalGelir += p.fin.kapora; addM(p.fin.kaporaDate || p.date, p.fin.kapora, 0); } (p.fin.taksitler || []).forEach(t => { if (t.paid && t.tutar > 0) { totalGelir += t.tutar; addM(t.odeme || t.tarih, t.tutar, 0); } }); } });
  expenses.forEach(e => { totalGider += e.a; addM(e.d, 0, e.a); if (e.paid === false) cariBorc += e.a; });
  $('t-acc').innerHTML = `<h2 class="font-bold text-lg border-b pb-2">Muhasebe & Cari Hesap</h2>
  <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center"><div class="p-2.5 rounded-xl bg-emerald-50 border"><div class="text-[11px]">Tahsil Edilen</div><b class="text-emerald-700">${fmt(totalGelir)}</b></div><div class="p-2.5 rounded-xl bg-rose-50 border"><div class="text-[11px]">Toplam Gider</div><b class="text-rose-700">${fmt(totalGider)}</b></div><div class="p-2.5 rounded-xl bg-amber-50 border"><div class="text-[11px]">Cari (Borç)</div><b class="text-amber-700">${fmt(cariBorc)}</b></div><div class="p-2.5 rounded-xl bg-slate-100 border"><div class="text-[11px]">Net Fark</div><b>${fmt(totalGelir - totalGider)}</b></div></div>
  ${tahsilatHtml(projects)}
  <h3 class="font-bold text-sm">Giderler</h3>
  <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end">${txt('e-n', 'Gider adı')}${inp('e-a', 'Tutar (₺)')}<div><label class="block text-[11px] font-semibold mb-1">Tarih</label><input id="e-d" type="date" class="w-full px-2 py-1.5 rounded-lg border text-sm"></div><button onclick="addExp()" class="px-3 py-2 rounded-lg bg-rose-700 text-white text-xs font-bold">+ Gider</button></div>
  <div class="space-y-1 text-xs">${expenses.map(e => `<div class="flex justify-between items-center p-2 border rounded-lg"><span><b>${esc(e.n)}</b> (${esc(e.d)})</span><span class="flex items-center gap-2"><button onclick="toggleExpPaid(${+e.id || 0})" class="px-2 py-0.5 rounded font-bold ${e.paid === false ? 'bg-amber-600 text-white' : 'bg-emerald-100 text-emerald-800'}">${e.paid === false ? 'Borç' : 'Ödendi'}</button><b class="text-rose-700">${fmt(e.a)}</b><button onclick="delExp(${+e.id || 0})" class="text-rose-600 font-bold">Sil</button></span></div>`).join('')}</div>`;
}

function vals() { const v = {}; document.querySelectorAll('#app input[id],#app select[id]').forEach(e => { if (/^(e-|hw|pr-|pin-|am-|r3d-)/.test(e.id) || e.type === 'file') return; v[e.id] = e.type === 'checkbox' ? e.checked : e.value; }); return v; }
function setVals(v) { Object.entries(v || {}).forEach(([id, x]) => { const e = $(id); if (e) { if (e.type === 'checkbox') e.checked = !!x; else e.value = x; } }); }
function snap() { return { ver: 3, extra: S.extra, hw: S.hw, hwP: S.hwP, prices: S.prices, vals: vals() }; }
function restore(d) { d = sanitizeData(d); S.extra = d.extra || {}; S.hw = { ...S.hw, ...(d.hw || {}) }; if (d.prices) S.prices = { ...S.prices, ...d.prices }; if (d.hwP) S.hwP = { ...S.hwP, ...d.hwP }; buildRooms(); setVals(d.vals); recalc(); }

function addMod(r) {
  if (r === 'tv') {
    if (activeMods('tv').some(m => m.lam)) { toast('TV lambri paneli zaten ekli.'); return; }
    pushMod('tv', 'tv-lam', 'TV Lambri Paneli', 0, 0, { lam: 1 });
    return;
  }
  if (r === 'banyo') { pushMod('banyo', 'banyo-x', 'Alt Modül', 0, 48, { ba: 1 }); return; }
  if (r === 'mutfak') {
    askChoice('Mutfak Ek Modülü', 'Eklemek istediğiniz modül alt dolap mı yoksa üst dolap mı olsun?', [
      { label: '+ Alt Dolap', cls: 'px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold', onClick: () => pushMod('mutfak', 'm-alt-x', 'Alt Dolap', 0, 60, { alt: 1, gen: 1 }) },
      { label: '+ Üst Modül', cls: 'px-3 py-1.5 rounded-lg bg-cyan-600 text-white text-xs font-bold', onClick: () => pushMod('mutfak', 'm-ust-x', 'Üst Dolap', 100, 33, { glass: 1, gen: 1 }) }
    ]);
    return;
  }
  pushMod(r, `${r}-x`, 'Ek Modül', r === 'gardirop' ? 240 : 0, r === 'gardirop' ? 70 : 0, { aski: r === 'vestiyer' || r === 'gardirop', ward: r === 'gardirop', vest: r === 'vestiyer' });
}
function pushMod(r, prefix, label, b, d, opts) { const v = vals(), a = S.extra[r] = S.extra[r] || []; a.push(M(`${prefix}${Date.now()}`, prefix === 'm-ust-x' ? label : `${label} ${a.length + 1}`, b, d, { x: 1, ...opts })); buildRooms(); setVals(v); recalc(); }
function delMod(r, k) { const v = vals(); S.extra[r] = S.extra[r].filter(m => m.k !== k); buildRooms(); setVals(v); recalc(); }
function resetAll() { askConfirm('Ölçüleri Sıfırla', 'Tüm ölçüler sıfırlansın mı?', () => { S.extra = {}; HW.forEach(h => S.hw[h] = 0); buildRooms(); ['d-name', 'd-tel', 'd-adr'].forEach(i => $(i).value = ''); recalc(); toast('Ölçüler sıfırlandı.'); }); }
function saveProject() {
  const name = ($('d-name').value || '').trim(); if (!name) { toast('Teklif & Sözleşme sekmesinden müşteri adını girin.'); return; }
  const list = LS.get('krl_projects', []), i = list.findIndex(p => p.name.toLowerCase() === name.toLowerCase());
  const e = { id: i >= 0 ? list[i].id : Date.now(), name, status: i >= 0 ? list[i].status : 'Onay Bekleyen', date: isoLocal(), m2: +S.calc.m2.toFixed(2), total: S.calc.total, plateCost: S.calc.plateCost || 0, hwCost: S.calc.hwCost || 0, data: snap(), fin: i >= 0 ? list[i].fin : null };
  i >= 0 ? list[i] = e : list.unshift(e); LS.set('krl_projects', list); toast('Proje kaydedildi.'); if (S.tab === 'proj') renderProj(); if (S.tab === 'home') renderHome();
}
function renderProj() {
  const acc = S.mode === 'account', list = LS.get('krl_projects', []);
  $('proj-list').innerHTML = list.map(p => `<div class="flex flex-wrap justify-between items-center gap-2 p-2.5 border rounded-xl ${p.status === 'Onaylı' ? 'bg-emerald-50' : 'bg-white'}"><div class="text-xs"><b>${esc(p.name)}</b> <span class="text-slate-500">${esc(p.date)} • ${+p.m2 || 0} m² • ${esc(p.status)}${acc ? ' • ' + fmt(p.total) : ''}</span></div><div class="flex gap-1.5 text-xs font-bold"><button onclick="openProj(${+p.id})" class="px-2.5 py-1 rounded-lg bg-indigo-600 text-white">Aç</button>${acc && p.status !== 'Onaylı' ? `<button onclick="approveProj(${+p.id})" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white">Onayla</button>` : ''}<button onclick="delProj(${+p.id})" class="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700">Sil</button></div></div>`).join('') || '<div class="text-xs text-slate-400">Kayıtlı proje yok.</div>';
}
function openProj(id) { const p = LS.get('krl_projects', []).find(x => x.id === id); if (!p) return; restore(p.data); goTab('doc'); }
function approveProj(id) {
  const l = LS.get('krl_projects', []), p = l.find(x => x.id === id); if (!p) return; p.status = 'Onaylı';
  if (!p.fin) p.fin = { kapora: Math.round(p.total * S.prices.kapora / 100), kaporaPaid: false, kaporaDate: p.date, taksitAdet: 2, taksitGun: 15, taksitler: [] };
  const ex = EXP(), today = isoLocal();
  if (p.plateCost > 0) ex.push({ id: Date.now() + 1, n: `${p.name} — Plaka/Malzeme`, a: +p.plateCost.toFixed(2), d: today, paid: false });
  if (p.hwCost > 0) ex.push({ id: Date.now() + 2, n: `${p.name} — Hırdavat`, a: +p.hwCost.toFixed(2), d: today, paid: false });
  LS.set('krl_exp', ex); LS.set('krl_projects', l); renderProj(); toast('Proje onaylandı.');
}
function delProj(id) { askConfirm('Proje Sil', 'Bu proje kalıcı olarak silinsin mi?', () => { LS.set('krl_projects', LS.get('krl_projects', []).filter(x => x.id !== id)); renderProj(); toast('Proje silindi.'); }); }
function dl(name, text, type = 'text/csv;charset=utf-8') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
function partsCsv() { return '\uFEFF' + [['Bolum', 'Modul', 'Parca', 'Malzeme', 'En_cm', 'Boy_cm', 'Adet', 'PVC_m', 'm2'], ...S.calc.cut.map(p => [p.sec, p.mod, p.part, p.mat, p.en, p.boy, p.adet, p.pvcM, (p.en * p.boy * p.adet / 1e4).toFixed(2)])].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n'); }
function exportAll() { dl('kirlangic-projeler.json', JSON.stringify({ ver: 3, projects: LS.get('krl_projects', []), expenses: EXP() }, null, 1), 'application/json'); }
const BAD_KEYS = ['__proto__', 'constructor', 'prototype'];
const cNum = (v, d = 0) => { v = +v; return Number.isFinite(v) ? v : d; };
const cStr = (v, max = 200) => String(v ?? '').slice(0, max);
const cDate = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) : isoLocal();
function sanitizeData(d) {
  const o = { ver: 3, extra: {}, hw: {}, hwP: {}, prices: {}, vals: {} };
  if (!d || typeof d !== 'object') return o;
  const FLAGS = ['x', 'alt', 'gen', 'glass', 'ba', 'ward', 'vest', 'aski', 'cust', 'mirror', 'bm', 'lam'];
  Object.keys(ROOMS).forEach(r => {
    const a = d.extra && d.extra[r]; if (!Array.isArray(a)) return;
    o.extra[r] = a.slice(0, 50).map(m => {
      if (!m || typeof m !== 'object' || !/^[A-Za-z0-9_-]{1,60}$/.test(String(m.k))) return null;
      const c = { k: m.k, n: cStr(m.n, 40).replace(/[<>&"'`]/g, ''), b: cNum(m.b), d: cNum(m.d) };
      FLAGS.forEach(f => { if (m[f]) c[f] = 1; });
      return c;
    }).filter(Boolean);
  });
  HW.forEach(h => { if (d.hw && Number.isFinite(+d.hw[h])) o.hw[h] = +d.hw[h]; if (d.hwP && Number.isFinite(+d.hwP[h])) o.hwP[h] = +d.hwP[h]; });
  Object.keys(S.prices).forEach(k => { if (d.prices && Number.isFinite(+d.prices[k])) o.prices[k] = +d.prices[k]; });
  Object.entries(d.vals && typeof d.vals === 'object' ? d.vals : {}).forEach(([k, x]) => {
    if (BAD_KEYS.includes(k) || !/^[\w-]{1,80}$/.test(k)) return;
    o.vals[k] = typeof x === 'boolean' ? x : cStr(x, 300);
  });
  return o;
}
function sanitizeProject(p) {
  if (!p || typeof p !== 'object') return null;
  const name = cStr(p.name, 80).trim(); if (!name) return null;
  const e = {
    id: Number.isFinite(+p.id) && +p.id > 0 ? Math.floor(+p.id) : Date.now() + Math.floor(Math.random() * 1000),
    name, status: p.status === 'Onaylı' ? 'Onaylı' : 'Onay Bekleyen', date: cDate(p.date),
    m2: cNum(p.m2), total: cNum(p.total), plateCost: cNum(p.plateCost), hwCost: cNum(p.hwCost),
    data: sanitizeData(p.data), fin: null
  };
  if (p.fin && typeof p.fin === 'object') {
    const f = p.fin;
    e.fin = {
      kapora: cNum(f.kapora), kaporaPaid: !!f.kaporaPaid, kaporaDate: cDate(f.kaporaDate || e.date),
      taksitAdet: Math.max(1, Math.min(60, Math.round(cNum(f.taksitAdet, 2)))), taksitGun: Math.max(1, Math.min(28, Math.round(cNum(f.taksitGun, 15)))),
      taksitler: (Array.isArray(f.taksitler) ? f.taksitler : []).slice(0, 60).map((t, i) => (t && typeof t === 'object') ? { no: i + 1, tutar: cNum(t.tutar), tarih: cDate(t.tarih), paid: !!t.paid, ...(t.odeme ? { odeme: cDate(t.odeme) } : {}) } : null).filter(Boolean)
    };
  }
  return e;
}
function sanitizeExpense(x) {
  if (!x || typeof x !== 'object') return null;
  const n = cStr(x.n, 120).trim(), a = cNum(x.a); if (!n || a <= 0) return null;
  return { id: Number.isFinite(+x.id) && +x.id > 0 ? Math.floor(+x.id) : Date.now() + Math.floor(Math.random() * 1e6), n, a, d: cDate(x.d), paid: x.paid !== false };
}
function temizle() {
  const sil = (keys, yedek) => () => {
    if (yedek && (LS.get('krl_projects', []).length || EXP().length)) exportAll(); // silmeden önce yedek indir
    clearTimeout(tmr); keys.forEach(k => localStorage.removeItem(k));
    setTimeout(() => location.reload(), 600);
  };
  askChoice('Verileri Temizle', '<p><b>Sayfa verileri:</b> açık ölçüler ve 3D yerleşim silinir; projeler kalır.</p><p class="mt-2"><b>Projeler dahil:</b> kayıtlı projeler, tahsilatlar ve giderler de silinir. Önce yedek dosyası indirilir. Fiyat ayarları her iki seçenekte de korunur.</p>', [
    { label: 'Sayfa verileri', cls: 'px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold', onClick: sil(['krl_draft', 'krl_3d']) },
    { label: 'Projeler dahil sil', cls: 'px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold', onClick: sil(['krl_draft', 'krl_3d', 'krl_projects', 'krl_exp'], true) }
  ]);
}
function importAll(el) {
  const f = el.files[0]; if (!f) return;
  if (f.size > 20 * 1024 * 1024) { toast('Dosya çok büyük (en fazla 20 MB).'); el.value = ''; return; }
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result); if (!d || !Array.isArray(d.projects)) throw 0;
      const cur = LS.get('krl_projects', []), ids = new Set(cur.map(p => p.id)), add = [];
      d.projects.slice(0, 2000).forEach(x => { const p = sanitizeProject(x); if (p && !ids.has(p.id)) { ids.add(p.id); add.push(p); } });
      LS.set('krl_projects', [...cur, ...add]);
      if (Array.isArray(d.expenses) && !EXP().length) LS.set('krl_exp', d.expenses.slice(0, 5000).map(sanitizeExpense).filter(Boolean));
      renderProj(); toast(`${add.length} proje içe aktarıldı.`);
    } catch (_) { toast('Geçersiz dosya.'); }
  };
  r.readAsText(f); el.value = '';
}

function setMode(m) { applyMode(m); }
function applyMode(m) { S.mode = m; if (m !== 'account' && ['set', 'acc', 'hw'].includes(S.tab)) S.tab = 'home'; buildTabs(); buildSet(); renderAcc(); renderHw(); recalc(); }

document.addEventListener('input', e => { if (e.target.closest('#app') && !e.target.closest('#t-hw,#t-set,#t-acc,#t-proj,#t-auto,#t-3d')) sched(); });
document.addEventListener('change', e => { if (e.target.closest('#app') && !e.target.closest('#t-auto,#t-3d') && (e.target.tagName === 'SELECT' || e.target.type === 'checkbox')) sched(); });
{ let taps = []; const tg = () => setMode(S.mode === 'account' ? 'customer' : 'account');
  document.addEventListener('keydown', e => { if (e.key === 'F3') { e.preventDefault(); tg(); } });
  const bh = $('brand-header'); if (bh) bh.addEventListener('click', () => { const n = Date.now(); taps = taps.filter(x => n - x < 3000); taps.push(n); if (taps.length >= 5) { taps = []; tg(); } }); }
document.addEventListener('focusin', e => { const t = e.target; if (t && t.matches && t.matches('input[type="number"]') && t.value !== '' && parseFloat(t.value) === 0) { t.dataset.z = '1'; t.value = ''; } });
document.addEventListener('focusout', e => { const t = e.target; if (t && t.dataset && t.dataset.z === '1') { if (t.value === '') t.value = '0'; delete t.dataset.z; } });
init();
