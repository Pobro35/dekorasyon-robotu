/* cephe.js — Ölçekli cephe, iç detay (Gardırop/Vestiyer dik/yatay bölme, çekmece yeri, üst kapaklı dolap) ve L plan */
const TCOL = { 'Çimstone': '#e7e5e4', 'Granit': '#44403c', 'Mermerit': '#d6d3d1', 'Lambri/Tezgah': '#a16207' };

function wardCfg(k) {
  const raw = $(k + '-cekadet')?.value;
  return { n: Math.max(1, Math.round(num(k + '-modul')) || 3), baza: num(k + '-baza') || 10, ust: num(k + '-ustraf') || 40,
    ch: num(k + '-cekboy') || 40, ca: raw === '' || raw == null ? 2 : Math.max(0, Math.round(+raw) || 0),
    ra: Math.round(num(k + '-raf-adet')), slide: $('tip-gardirop')?.value === 'Sürgülü' };
}

// Kahve köşesinde alt dolap üstü ile üst dolap altı arasındaki lambri
function kahveLambri() {
  if (!$('k-lambri')?.checked || !(num('k-alt-en') > 0)) return null;
  const a = num('k-alt-boy'), y = num('k-yan-en') > 0 ? num('k-yan-boy') : 0, u = num('k-ust-en') > 0 ? num('k-ust-boy') : 0;
  const h = y && u ? Math.max(0, y - u - a) : 63;
  return h > 0 ? { en: num('k-alt-en'), boy: h, alt: a, renk: $('k-lambri-renk')?.value, color: Kapak.RENK[$('k-lambri-renk')?.value] || '#c9a46a' } : null;
}

function layout(room) {
  const all = activeMods(room).map(m => {
    const k = m.k, v = s => num(k + s), fr = !!m.fridge, nis = fr ? (v('-nis') || 185) : 0, boy = modBoy(m), en = v('-en');
    const isUp = (room === 'mutfak' && k.startsWith('m-ust')) || (room === 'banyo' && (k === 'b-ust' || m.bm)) || (room === 'kahve' && k === 'k-ust');
    return {
      k, name: m.x ? ($(k + '-title')?.value || m.n) : m.n, en, boy, der: v('-der'),
      kp: en > 0 ? modKp(m, en) : 0, kulp: $(k + '-kulp')?.value || 'Otomatik', ac: $(k + '-ac')?.value || 'Yana', piston: v('-piston'), yer: $(k + '-yer')?.value || 'Otomatik', gen: !!m.gen, mirror: !!m.mirror, bm: !!m.bm, asp: m.ank ? ($(k + '-asp')?.value || 'Düz (60 cm)') : '', uc: (m.ank && $(k + '-uc')?.checked && v('-uc-en') > 0 && ($(k + '-asp')?.value || 'Düz (60 cm)') !== 'Yok') ? { en: v('-uc-en'), boy: v('-uc-boy'), kp: Math.round(v('-uc-kapak')) || 1, up: ($(k + '-uc-ac')?.value || 'Yukarı (piston)') === 'Yukarı (piston)', piston: v('-uc-piston') } : null, cust: !!(m.x && ($(k + '-title')?.value || '').trim() && !/^(Ek )?(Alt|Üst)( Modül)?( \d+)?$/i.test(($(k + '-title')?.value || '').trim())),
      ra: Math.round(v('-raf-adet')),
      dikme: Math.round(v('-dikme')),
      ward: !!(m.ward || room === 'gardirop'), wm: !!m.wm, kur: !!m.kur, mk: !!m.mk,
      ustAktif: !!(room === 'vestiyer' && $(k + '-ust-aktif')?.checked),
      ustBoy: (room === 'vestiyer' && $(k + '-ust-aktif')?.checked) ? (40) : 0,
      ustKp: (room === 'vestiyer' && $(k + '-ust-aktif')?.checked) ? Math.max(1, Math.ceil(v('-en') / 60)) : 0,
      glass: m.glass && $(k + '-cam')?.checked,
      up: isUp, alt: !!m.alt, ba: !!m.ba,
      fridge: fr, nis, niche: fr ? nisDis(k) : 0, dik: (fr || m.dw) ? ($(k + '-dik')?.value || (m.dw ? 'Yok' : 'İkisi')) : '',
      dw: !!m.dw, sink: !!m.sink,
      ank: !!m.ank, ust: m.ank ? (v('-ust') || 8.2) : 0, firin: m.ank ? (v('-firin') || 57.6) : 0, altb: m.ank ? (v('-altb') || 17.3) : 0, atip: m.ank ? ($(k + '-atip')?.value || 'Sabit panel') : '', ocak: !!(m.ank && $(k + '-ocak')?.checked),
      sira: Math.round(v('-sira')), tot: boy + (fr ? nisDis(k) : 0), tall: !!(fr || boy > 100), notez: !!(fr || boy > 100)
    };
  }).filter(x => x.en > 0 && x.boy > 0);

  let lower = all.filter(x => !x.up);
  let upper = all.filter(x => x.up), isL = room === 'mutfak' && $('m-plan')?.value === 'L';

  const dp = room === 'mutfak' ? 'm-cek' : room === 'kahve' ? 'k-cek' : '';
  const da = Math.round(num(dp + '-adet')), de = num(dp + '-en'), db = num(dp + '-boy');
  const dsira = Math.round(num(dp + '-sira'));
  if (dp && da && de && db) {
    const refH0 = Math.max(0, ...lower.filter(x => !x.tall).map(x => x.boy));
    const bh = refH0 || da * db;
    lower.push({ drawer: 1, name: 'Çekmece', en: de, boy: bh, tot: bh, der: num(dp + '-der') || 50, dn: da, kp: 0, ra: 0, k: 'cek', sira: dsira });
  }

  const base = lower.filter(x => !(x.sira > 0));
  lower.filter(x => x.sira > 0).sort((a, b) => a.sira - b.sira).forEach(x => { base.splice(Math.min(x.sira - 1, base.length), 0, x); });
  lower = base;
  { const ub = upper.filter(x => !(x.sira > 0)); upper.filter(x => x.sira > 0).sort((a, b) => a.sira - b.sira).forEach(x => ub.splice(Math.min(x.sira - 1, ub.length), 0, x)); upper = ub; }
  { const ci = upper.findIndex(x => x.yer === 'Aspiratör üstü'), ank0 = lower.find(x => x.ank && x.ocak && x.asp !== 'Yok'); if (ci >= 0 && ank0) { const c0 = upper[ci]; upper.splice(ci, 1); ank0.uc = { en: c0.en, boy: c0.boy, kp: c0.kp || 1, up: c0.ac === 'Yukarı (piston)', piston: c0.piston, claim: c0.k }; } }
  if (room === 'mutfak') { let na = 0, nu = 0; lower.forEach(x => { if (x.gen && !x.cust) x.name = 'Alt ' + (++na); }); upper.forEach(x => { if (x.gen && !x.cust) x.name = 'Üst ' + (++nu); }); }

  const nB = (l, n) => isL ? Math.max(0, Math.min(Math.round(n) || 0, l.length - 1)) : 0;
  const bl = nB(lower, num('m-l-alt')), bu = nB(upper, num('m-l-ust'));
  return { lA: lower.slice(0, lower.length - bl), lB: lower.slice(lower.length - bl), uA: upper.slice(0, upper.length - bu), uB: upper.slice(upper.length - bu), isL, refH: Math.max(0, ...lower.filter(x => !x.tall).map(x => x.boy)) };
}

const hit = (room, k, name, x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent" data-mod="${room}|${k}" data-name="${esc(name)}" style="cursor:pointer"/>`;

function tvSvg(o) {
  // TV ünitesi özel cephe çizimi: modüller kapaklı dolap olarak yorumlanmaz.
  const mods = activeMods('tv');
  const panel = mods.find(m => m.tvPanel), consoleMod = mods.find(m => m.tvConsole), lambri = mods.find(m => m.lam);
  const dims = (m, prefix = '') => m ? {
    en: num(m.k + prefix + '-en'), boy: num(m.k + prefix + '-boy'),
    x: num(m.k + '-x'), y: num(m.k + '-y')
  } : { en: 0, boy: 0, x: 0, y: 0 };
  const P = dims(panel), C0 = dims(consoleMod), L = lambri ? {
    en: num(lambri.k + '-duv-en'), boy: num(lambri.k + '-duv-boy')
  } : { en: 0, boy: 0 };
  if (!(P.en && P.boy) && !(C0.en && C0.boy) && !(L.en && L.boy)) return '';

  const rectOf = d => ({ x1: d.x - d.en / 2, x2: d.x + d.en / 2, y1: d.y, y2: d.y + d.boy });
  const boxes = [];
  if (P.en && P.boy) boxes.push(rectOf(P));
  if (C0.en && C0.boy) boxes.push(rectOf(C0));
  if (L.en && L.boy) boxes.push({ x1: -L.en / 2, x2: L.en / 2, y1: 0, y2: L.boy });
  const minX = Math.min(0, ...boxes.map(b => b.x1)), maxX = Math.max(0, ...boxes.map(b => b.x2));
  const maxY = Math.max(1, ...boxes.map(b => b.y2));
  const VW = 720, VH = o.small ? 300 : 410, padX = 55, padY = 55;
  const s = Math.min((VW - padX * 2) / Math.max(1, maxX - minX), (VH - padY * 2) / Math.max(1, maxY));
  const ox = (VW - (maxX - minX) * s) / 2 - minX * s, floorY = VH - 45;
  const X = x => ox + x * s, Y = y => floorY - y * s, f = n => +n.toFixed(1), cx = (X(minX) + X(maxX)) / 2;
  const R = (x, y, w, h, fill, ex = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${ex}/>`;
  const T = (x, y, t, c = '#334155', a = 'middle') => `<text x="${f(x)}" y="${f(y)}" text-anchor="${a}" font-size="10" font-weight="700" fill="${c}">${esc(String(t))}</text>`;
  const pid = 'ktv' + (o.small ? 1 : 0), st = Kapak.style(C.kapak, $('f-renk')?.value), wood = Kapak.RENK[$(lambri?.k + '-lam-renk')?.value] || '#c9a46a';
  let g = T(20, 16, 'TV Ünitesi • Bağımsız modüller', '#334155', 'start');

  if (L.en && L.boy) {
    const x = X(-L.en / 2), y = Y(L.boy), w = L.en * s, h = L.boy * s;
    g += R(x, y, w, h, wood, 'stroke="#475569" stroke-width="1.5"');
    for (let c = 6; c < L.en; c += 6) g += `<line x1="${f(X(-L.en / 2 + c))}" y1="${f(y)}" x2="${f(X(-L.en / 2 + c))}" y2="${f(floorY)}" stroke="#000" stroke-opacity=".24" stroke-width="1.4"/>`;
    g += T(cx, y - 5, `Lambri ${f(L.en)} × ${f(L.boy)} cm`);
    if (!o.small) g += hit('tv', lambri.k, 'TV Lambri Paneli', x, y, w, h);
  }
  if (P.en && P.boy) {
    const b = rectOf(P), x = X(b.x1), y = Y(b.y2), w = P.en * s, h = P.boy * s;
    g += R(x, y, w, h, '#d1d5db', 'stroke="#1e293b" stroke-width="2"');
    g += R(x + 3, y + 3, Math.max(0, w - 6), Math.max(0, h - 6), '#64748b', 'stroke="#334155"');
    g += T(x + w / 2, y + h / 2, `MDF TAŞIYICI PANO ${f(P.en)} × ${f(P.boy)} cm`, '#ffffff');
    if (!o.small) g += hit('tv', panel.k, 'TV MDF Taşıyıcı Pano', x, y, w, h);
  }
  if (C0.en && C0.boy) {
    const b = rectOf(C0), x = X(b.x1), y = Y(b.y2), w = C0.en * s, h = C0.boy * s;
    g += R(x, y, w, h, '#475569', 'stroke="#1e293b" stroke-width="2"');
    g += R(x + 3, y + 3, Math.max(0, w - 6), Math.max(0, h - 6), '#64748b', 'stroke="#cbd5e1"');
    g += T(x + w / 2, y + h / 2, `ALT KONSOL ${f(C0.en)} × ${f(C0.boy)} cm`, '#ffffff');
    if (!o.small) g += hit('tv', consoleMod.k, 'TV Alt Konsolu', x, y, w, h);
  }
  g += `<line x1="30" y1="${floorY}" x2="${VW - 30}" y2="${floorY}" stroke="#64748b" stroke-width="2"/>` + T(cx, floorY + 28, 'Ölçüler cm • Pano ve konsol bağımsız modüllerdir');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}" viewBox="0 0 ${VW} ${VH}" font-family="sans-serif" class="w-full h-auto rounded-xl border"><rect width="${VW}" height="${VH}" fill="#f1f5f9"/>${g}</svg>`;
}

function facadeSvg(room, o = {}) {
  if (room === 'tv') return tvSvg(o);
  const model = o.model || $('f-model')?.value || 'Düz', kulp = o.kulp || $('f-kulp')?.value || 'Çubuk', renk = o.renk || $('f-renk')?.value;
  const sl = ['vestiyer', 'gardirop'].includes(room) && $('tip-' + room)?.value === 'Sürgülü';
  const { lA, lB, uA, uB, refH } = layout(room);
  if (!(lA.length + lB.length + uA.length + uB.length)) return '';

  const kAlt = lA.find(x => x.k === 'k-alt'), kYan = lA.find(x => x.k === 'k-yan'), kUst = uA.find(x => x.k === 'k-ust');
  const kMin = kAlt ? kAlt.boy : 0, kLow = !!(room === 'kahve' && kYan && kUst && kYan.boy - kUst.boy < kMin);
  const upBase = room === 'banyo' ? Math.max(125, refH + 60) : room === 'kahve' ? (kYan && kUst ? Math.max(kMin, kYan.boy - kUst.boy) : (kMin || 85) + 63) : ustKot();
  const sum = l => l.reduce((a, x) => a + x.en, 0);
  const tIv = l => { let x = 0; const r = []; l.forEach(m => { if (m.fridge || m.boy > 140 || (m.ank && m.ocak && m.asp !== 'Yok')) { const w2 = (m.ank && m.uc) ? Math.max(m.en, m.uc.en) : m.en, s2 = x + m.en / 2 - w2 / 2; r.push({ s: s2, e: s2 + w2 }); } x += m.en; }); return r; };
  const uPos = (l, iv) => {
    if (room === 'kahve') iv = [];
    if (room === 'banyo') { let bx = 0; if (lA[0]) { bx = lA[0].en / 2 - sum(l) / 2; if (bx < 0) bx = Math.max(0, (sum(lA) - sum(l)) / 2); } return l.map(m => { const p = bx; bx += m.en; return p; }); }
    let x = 0;
    return l.map(m => {
      let mv = true;
      while (mv) { mv = false; for (const v of iv) if (x < v.e - .01 && x + m.en > v.s + .01) { x = v.e; mv = true; } }
      const p = x;
      x = p + m.en;
      return p;
    });
  };
  const uEnd = (l, iv) => { const p = uPos(l, iv); return l.length ? p[p.length - 1] + l[l.length - 1].en : 0; };
  const spanA = sum(lA), spanB = sum(lB);
  const ivA = tIv(lA), ivB = tIv(lB), wA = Math.max(spanA, uEnd(uA, ivA, spanA)), wB = Math.max(spanB, uEnd(uB, ivB, spanB)), two = wB > 0, gap = two ? 34 : 0;
  const lift = m => room === 'banyo' && !m.wm ? 15 : 0;
  const lowH = Math.max(0, ...lA.concat(lB).map(x => x.tot + lift(x))), ups = uA.concat(uB), upTop = ups.length ? upBase + Math.max(...ups.map(x => x.boy)) + (room === 'mutfak' ? 10 : 0) : (room === 'banyo' ? lowH + 55 : 0), H = Math.max(lowH, upTop);
  const VW = 720, VH = o.small ? 300 : 410, pL = 44, pR = 16, pT = 44, pB = 48, s = Math.min((VW - pL - pR - gap) / (wA + wB), (VH - pT - pB) / H), fy = VH - pB, Y = c => fy - c * s, X0 = pL + Math.max(0, (VW - pL - pR - ((wA + wB) * s + gap)) / 2);
  const st = Kapak.style(C.kapak, renk), pid = `k${room}${o.small ? 1 : 0}`, f1 = n => +n.toFixed(1), PC = '#c9b38a';
  const R = (x, y, w, h, fl, sk = 'none', ex = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${fl}" stroke="${sk}" ${ex}/>`;
  const T = (x, y, t, sz, c, wt = 400, an = 'middle') => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${an}" font-size="${sz}" font-weight="${wt}" fill="${c}">${t}</text>`;
  const D = (x, y, w, h, e) => Kapak.door(x, y, w, h, { id: pid, st, model, kulp, s, ...e });
  const doors = (m, x, y, w, h, up, mid, kp, uo) => {
    let q = ''; const dw = w / kp, kl = m.kulp || 'Otomatik', upward = !!uo || m.ac === 'Yukarı (piston)';
    for (let i = 0; i < kp; i++) {
      let side = (m.k === 'b-ust-sag' && kp === 1) ? 'l' : (kp === 1 || i < kp / 2) ? 'r' : 'l', hor = false;
      if (kp === 1) { if (kl === 'Sağ') side = 'r'; else if (kl === 'Sol') side = 'l'; else if (kl === 'Alt') hor = true; }
      if (room === 'vestiyer' && kp > 1) side = i % 2 === 0 && i < kp - 1 ? 'r' : 'l';
      if (upward) hor = true;
      q += D(x + i * dw + 1, y + 1, dw - 2, h - 2, { glass: m.glass, side, pos: mid ? 'mid' : up ? 'bot' : 'top', hor, hb: hor });
    }
    if (upward && h > 40) q += `<path d="M${f1(x + 4)} ${f1(y + h * .12)}L${f1(x + w * .14)} ${f1(y + h * .5)}M${f1(x + w - 4)} ${f1(y + h * .12)}L${f1(x + w * .86)} ${f1(y + h * .5)}" stroke="#475569" stroke-width="1.6" fill="none"/>` + T(x + w / 2, y + h * .42, '↑ piston', 7, '#334155', 700);
    return q;
  };

  let g = T(pL, 15, `${esc(ROOMS[room][0])} • ${esc(C.kapak)} • ${esc(model)}${sl ? ' • Sürgülü' : ''}${o.detail ? ' • İç Detay' : ''}`, 11, '#334155', 700, 'start') + `<line x1="${pL - 4}" y1="${fy}" x2="${VW - pR}" y2="${fy}" stroke="#94a3b8" stroke-width="2"/>`;
  { const hs = lA.concat(lB).filter(x => !x.tall && !x.drawer && !x.wm).map(x => x.boy); if (hs.length && Math.max(...hs) - Math.min(...hs) > .5) g += T(VW - pR, 15, '⚠ Alt dolap yükseklikleri farklı', 9, '#b45309', 700, 'end'); }

  const det = (m, x, y, w, h) => {
    if (room === 'vestiyer') {
      const t = Math.max(1.6, C.panel * s), bz = 10 * s, bot = y + h - bz - t, top = y + t, n = m.dikme + 1, bw = (w - 2 * t - m.dikme * t) / n, sy = top + 40 * s;
      let q = R(x, y, w, h, '#f8fafc', '#475569') + R(x, y, t, h, PC) + R(x + w - t, y, t, h, PC) + R(x + t, y, w - 2 * t, t, PC) + R(x + t, bot, w - 2 * t, t, PC) + R(x + t, y + h - bz, w - 2 * t, bz, '#a8957a') + T(x + w / 2, y + h - bz / 2 + 3, 'Baza 10', 7.5, '#fff', 700);
      for (let i = 0; i < n; i++) {
        const bx = x + t + i * (bw + t), mx = bx + bw / 2, ry = sy + t + 6 * s;
        if (i) q += R(bx - t, top, t, bot - top, PC);
        q += R(bx, sy, bw, t, PC) + T(mx, top + 20 * s + 3, '40', 8, '#0369a1', 700);
        for (let j = 1; j <= 2; j++) { const yy = bot - j * 30 * s - j * t + t; q += R(bx, yy - t, bw, t, PC) + T(mx, yy + 15 * s, '30', 8, '#0369a1', 700); }
        q += `<line x1="${f1(bx + 2)}" y1="${f1(ry)}" x2="${f1(bx + bw - 2)}" y2="${f1(ry)}" stroke="#64748b" stroke-width="3"/>` + T(mx, ry + 13, 'Askı', 8, '#64748b', 700);
      }
      return q;
    }
    if (m.ward) {
      const c = wardCfg(m.k), t = Math.max(1.6, C.panel * s), bz = c.baza * s, bot = y + h - bz - t, top = y + t, iw = w - 2 * t, bw = (iw - (c.n - 1) * t) / c.n, shelfY = top + c.ust * s;
      let q = R(x, y, w, h, '#f8fafc', '#475569') + R(x, y, t, h, PC, '#475569') + R(x + w - t, y, t, h, PC, '#475569') + R(x + t, y, iw, t, PC) + R(x + t, bot, iw, t, PC)
        + R(x + t, y + h - bz, iw, bz, '#a8957a', '#475569') + T(x + w / 2, y + h - bz / 2 + 3, `Baza ${f1(m.en - 2 * C.panel)}×${f1(m.der)}×${f1(c.baza)}`, 7.5, '#fff', 700);
      for (let i = 0; i < c.n; i++) {
        const bx = x + t + i * (bw + t), mx = bx + bw / 2, under = shelfY + t;
        if (i) q += R(bx - t, top, t, bot - top, PC);
        q += R(bx, shelfY, bw, t, PC) + T(mx, top + c.ust * s / 2 + 3, f1(c.ust), 8, '#0369a1', 700);
        if (i === 0 || i === c.n - 1) {
          const ry = under + 10 * s, dh = c.ch * s;
          q += `<line x1="${f1(bx + 2)}" y1="${f1(ry)}" x2="${f1(bx + bw - 2)}" y2="${f1(ry)}" stroke="#64748b" stroke-width="3"/>` + T(mx, ry + 13, 'Askı', 8, '#64748b', 700);
          for (let j = 1; j <= c.ca; j++) q += R(bx + 1, bot - j * dh + 1, bw - 2, dh - 2, '#e2e8f0', '#475569') + `<line x1="${f1(mx - 8)}" y1="${f1(bot - j * dh + dh / 2)}" x2="${f1(mx + 8)}" y2="${f1(bot - j * dh + dh / 2)}" stroke="#475569" stroke-width="2"/>` + T(mx, bot - j * dh + 11, f1(c.ch), 7, '#334155', 700);
          if (bot - c.ca * dh < ry + 30) q += T(mx, ry + 26, '⚠ askı yeri dar', 7.5, '#b45309', 700);
        } else {
          const len = bot - under, gp = (len / s - c.ra * C.panel) / (c.ra + 1);
          for (let j = 1; j <= c.ra; j++) q += R(bx, under + len * j / (c.ra + 1) - t / 2, bw, t, PC);
          for (let j = 0; j <= c.ra; j++) q += T(mx, under + len * (j + .5) / (c.ra + 1) + 3, f1(gp), 8, '#0369a1', 700);
        }
      }
      return q + T(x + w / 2, y - 4, `Dış derinlik ${f1(m.der)} • iç derinlik ${f1(c.slide ? m.der - 10 : m.der)} cm`, 8, '#4338ca', 700);
    }
    const t = Math.max(1.6, C.panel * s), bz = 0, ku = (m.alt && room === 'mutfak') ? 10 * s : 0, bh = h - bz;
    let q = R(x, y, w, h, '#f8fafc', '#475569', 'stroke-width="1.2"') + R(x, y, t, bh, PC) + R(x + w - t, y, t, bh, PC) + R(x, y + bh - t, w, t, PC) + (ku ? R(x + t, y, w - 2 * t, ku, PC) : R(x, y, w, t, PC));
    if (bz) q += R(x + t, y + bh, w - 2 * t, bz, '#a8957a');
    if (m.sink) { q += T(x + w / 2, y + h / 2, 'Tesisat (Arkalıksız)', 8, '#0284c7', 700); return q; }

    const top = y + (ku || t), shH = y + bh - t - top, sx = x + t, sw = w - 2 * t, gapCm = (shH / s - m.ra * C.panel) / (m.ra + 1);
    for (let i = 1; i <= m.ra; i++) q += R(sx, top + shH * i / (m.ra + 1) - t / 2, sw, t, PC);
    if (sw > 30 && shH / (m.ra + 1) > 12 && !m.ank) for (let i = 0; i <= m.ra; i++) q += T(sx + sw / 2, top + shH * (i + .5) / (m.ra + 1) + 3, f1(gapCm), 8.5, '#0369a1', 700);
    return q;
  };

  const dishwasher = (m, x, y, w, h) => {
    const t = Math.max(1.6, C.panel * s), l = (m.dik === 'İkisi' || m.dik === 'Sol') ? t : 0, r = (m.dik === 'İkisi' || m.dik === 'Sağ') ? t : 0, ax = x + l, aw = w - l - r;
    let q = R(ax + 1, y + 1, aw - 2, h - 2, '#e5e7eb', '#475569', 'stroke-dasharray="4 3" rx="2"') + R(ax + 3, y + 3, aw - 6, Math.max(8, h * .14), '#cbd5e1', '#64748b') + `<line x1="${f1(ax + aw * .25)}" y1="${f1(y + h * .24)}" x2="${f1(ax + aw * .75)}" y2="${f1(y + h * .24)}" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/>` + T(ax + aw / 2, y + h * .58, 'Bulaşık', 8.5, '#475569', 700) + T(ax + aw / 2, y + h * .72, 'Makinesi', 8, '#64748b', 600);
    if (l) q += R(x, y, t, h, PC, '#475569'); if (r) q += R(x + w - t, y, t, h, PC, '#475569'); return q;
  };
  const fridge = (m, x, y, w, h) => {
    const t = Math.max(1.6, C.panel * s), l = (m.dik === 'İkisi' || m.dik === 'Sol') ? t : 0, r = (m.dik === 'İkisi' || m.dik === 'Sağ') ? t : 0, ax = x + l, aw = w - l - r, fh = h * .68, dash = o.detail;
    return R(ax + 1, y, aw - 2, h, '#d4d8de', dash ? '#64748b' : '#6b7280', dash ? 'stroke-dasharray="4 3"' : 'rx="2"') + R(ax + 3, y + 3, aw - 6, fh - 4, '#e5e7eb', '#9ca3af') + R(ax + 3, y + fh + 1, aw - 6, h - fh - 4, '#e5e7eb', '#9ca3af') + R(ax + aw - 10, y + fh * .3, 2.6, fh * .35, '#475569') + R(ax + aw - 10, y + fh + 8, 2.6, Math.max(8, (h - fh) * .35), '#475569') + T(ax + aw / 2, y + fh / 2, 'Buzdolabı', 9, '#64748b', 700);
  };
  const fdik = (m, x, w) => {
    const t = Math.max(1.6, C.panel * s), tot = (m.niche + m.boy) * s, yt = Y(m.niche + m.boy), fl = o.detail ? PC : st.c, l = m.dik === 'İkisi' || m.dik === 'Sol', r = m.dik === 'İkisi' || m.dik === 'Sağ';
    return (l ? R(x, yt, t, tot, fl, '#475569') : '') + (r ? R(x + w - t, yt, t, tot, fl, '#475569') : '');
  };
  const oven = (x, y, w, fh) => R(x + 2, y + 1, w - 4, fh - 2, '#374151', '#111827', 'rx="2"') + R(x + 5, y + 4, w - 10, Math.max(3, fh * .16), '#111827') + R(x + 6, y + fh * .3, w - 12, fh * .55, '#0b1220', '#475569', 'rx="2"') + `<path d="M${f1(x + 8)} ${f1(y + fh * .85)}L${f1(x + w * .5)} ${f1(y + fh * .3)}L${f1(x + w * .7)} ${f1(y + fh * .3)}L${f1(x + w * .3)} ${f1(y + fh * .85)}Z" fill="#fff" opacity=".14"/><line x1="${f1(x + w * .2)}" y1="${f1(y + fh * .24)}" x2="${f1(x + w * .8)}" y2="${f1(y + fh * .24)}" stroke="#d1d5db" stroke-width="2.5" stroke-linecap="round"/>` + T(x + w / 2, y + fh * .62, 'Fırın', 8, '#94a3b8', 700);
  const hobs = [], sinks = [];
  const ank = (m, x, y, w, h) => {
    const tt = m.ust * s, fh = m.firin * s, kb = 10 * s, ab = Math.max(3, m.altb * s - kb), gp = Math.max(0, (h - kb - tt - fh - ab) / 3);
    let q = D(x + 1, y + 1, w - 2, Math.max(2, tt - 1), { kulp: 'Kulpsuz' }) + oven(x, y + tt + gp, w, fh);
    q += m.atip === 'Çekmece' ? D(x + 1, y + h - kb - ab, w - 2, ab - 1, { hor: 1 }) : D(x + 1, y + h - kb - ab, w - 2, ab - 1, { kulp: 'Kulpsuz' });
    if (m.ocak) hobs.push([x, w, m.asp, m.uc]); return q;
  };
  const ankDet = (m, x, y, w, h) => {
    const t = Math.max(1.6, C.panel * s), tt = m.ust * s, ab = m.altb * s, sy = y + h - t - ab;
    let q = R(x, y, w, h, '#f8fafc', '#475569', 'stroke-width="1.2"') + R(x, y, t, h, PC) + R(x + w - t, y, t, h, PC) + R(x, y + h - t, w, t, PC) + R(x + t, y, w - 2 * t, tt, PC) + R(x + t, sy - t, w - 2 * t, t, PC)
      + R(x + t + 2, y + tt + 1, w - 2 * t - 4, Math.max(2, sy - t - (y + tt) - 2), '#e5e7eb', '#6b7280', 'stroke-dasharray="4 3"') + T(x + w / 2, y + tt + (sy - y - tt) / 2, 'Fırın nişi ' + f1(m.firin), 8, '#475569', 700);
    q += m.atip === 'Çekmece' ? R(x + t + 2, sy + 2, w - 2 * t - 4, Math.max(2, ab - t - 4), '#f8fafc', '#64748b', 'stroke-dasharray="4 3"') : T(x + w / 2, sy + ab / 2 + 2, 'alt panel', 8, '#64748b');
    return q;
  };
  const bathSink = (x, yTop, w) => {
    const cx = x + w / 2, sw = Math.min(w * 0.62, 54 * s), sh = Math.max(12, 13 * s), th = Math.max(4, 3 * s);
    return R(x - 2, yTop - th, w + 4, th, '#e5e7eb', '#64748b', 'stroke-width="1"') + `<path d="M${f1(cx - sw / 2)} ${f1(yTop - th)} Q${f1(cx - sw / 2)} ${f1(yTop - th - sh)} ${f1(cx - sw * .38)} ${f1(yTop - th - sh)} L${f1(cx + sw * .38)} ${f1(yTop - th - sh)} Q${f1(cx + sw / 2)} ${f1(yTop - th - sh)} ${f1(cx + sw / 2)} ${f1(yTop - th)} Z" fill="#ffffff" stroke="#475569" stroke-width="1.2"/><path d="M${f1(cx)} ${f1(yTop - th - sh)} V${f1(yTop - th - sh - 12 * s)} Q${f1(cx)} ${f1(yTop - th - sh - 18 * s)} ${f1(cx + 8 * s)} ${f1(yTop - th - sh - 18 * s)} L${f1(cx + 12 * s)} ${f1(yTop - th - sh - 13 * s)}" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round"/><circle cx="${f1(cx)}" cy="${f1(yTop - th - sh - 2)}" r="2.2" fill="#64748b"/>` + T(cx, yTop - th - sh * 0.35, 'Lavabo', 8, '#64748b', 700);
  };
  const mirrorSvg = (x, y, w, h) => R(x, y, w, h, '#dbeafe', '#64748b', 'stroke-width="1.6"') + `<path d="M${f1(x + w * .15)} ${f1(y + h)}L${f1(x + w * .5)} ${f1(y)}L${f1(x + w * .62)} ${f1(y)}L${f1(x + w * .27)} ${f1(y + h)}Z" fill="#fff" opacity=".55"/>` + T(x + w / 2, y + h / 2, 'Ayna', 9, '#475569', 700);
  const hood = (hx, hw, type, up, uc) => {
    const bot = Y(upBase), top = Y(upBase + (up.length ? Math.max(...up.map(u => u.boy)) : 100)), c = '#cbd5e1', sk = '#64748b', dw2 = Math.min(hw * .34, 32 * s), bh = (type === 'Piramit' ? 38 : 12) * s, slabTop = bot - bh; let q = '';
    if (uc && uc.en > 0 && uc.boy > 0) { const cw = uc.en * s, cx = hx + hw / 2 - cw / 2, ch = Math.min(uc.boy * s, Math.max(0, slabTop - top)); q += R(hx + hw / 2 - dw2 / 2, top + ch, dw2, Math.max(0, slabTop - top - ch), '#e2e8f0', sk) + R(cx, top, cw, ch, '#e2e8f0', '#475569', 'stroke-width="1.2"') + doors({ glass: false, k: 'uc' }, cx, top, cw, ch, true, false, uc.kp || 1, uc.up); }
    else q += R(hx + hw / 2 - dw2 / 2, top, dw2, Math.max(0, slabTop - top), '#e2e8f0', sk);
    q += type === 'Piramit' ? `<path d="M${f1(hx + 2)} ${f1(bot)}L${f1(hx + hw / 2 - dw2 / 2)} ${f1(slabTop)}H${f1(hx + hw / 2 + dw2 / 2)}L${f1(hx + hw - 2)} ${f1(bot)}Z" fill="${c}" stroke="${sk}"/>` : R(hx + 2, slabTop, hw - 4, bh, c, sk, 'rx="2"');
    if (type === 'Teleskopik') q += R(hx + hw / 2 - dw2 / 2 + 2, slabTop - 10 * s, dw2 - 4, 4 * s, '#94a3b8');
    return q + T(hx + hw / 2, bot - bh / 2 + 3, 'Aspiratör', 7.5, '#334155', 700);
  };

  const row = (list, base, up, x0, iv = []) => {
    let x = x0; const pos = up ? uPos(list, iv) : [];
    list.forEach((m, mi) => {
      if (up) x = x0 + pos[mi] * s;
      let w = m.en * s; const h = m.boy * s, y = Y(base + (up ? 0 : lift(m)) + (m.fridge ? m.niche : 0) + m.boy);
      if (m.fridge) g += fridge(m, x, Y(m.nis), w, m.nis * s);
      if (m.mirror) g += mirrorSvg(x, y, w, h);
      else if (m.dw) g += dishwasher(m, x, y, w, h);
      else if (m.mk) { const pw = w / 4, dh = 15 * s, av = num(m.k + '-ayna-boy') * s, aw = num(m.k + '-ayna-en') * s;
        g += R(x, y, w, 2.5 * s, PC, '#475569') + R(x, y, 2, h, '#475569') + R(x + w - 2, y, 2, h, '#475569');
        [x, x + w - pw].forEach(px => [0, 1].forEach(i => g += R(px + 1, y + 3 * s + i * dh, pw - 2, dh - 2, st.c, '#475569') + R(px + pw / 2 - 6, y + 3 * s + i * dh + dh / 2 - 1, 12, 2.5, '#475569')));
        if (aw && av) g += R(x + (w - aw) / 2, y - av - 6, aw, av, '#dbeafe', '#64748b', 'stroke-width="3" rx="6"'); }
      else if (m.wm) { const t = Math.max(1.6, C.panel * s), rr = Math.min(w, h) * .26; g += R(x, y, w, h, '#f8fafc', '#475569') + R(x, y, t, h, PC, '#475569') + R(x + w - t, y, t, h, PC, '#475569') + R(x, y, w, t, PC, '#475569') + R(x + t + 3, y + t + 4, w - 2 * t - 6, h - t - 4, '#e5e7eb', '#64748b', 'rx="3"') + `<circle cx="${f1(x + w / 2)}" cy="${f1(y + h * .6)}" r="${f1(rr)}" fill="#bae6fd" stroke="#475569" stroke-width="3"/>` + T(x + w / 2, y + h * .22, m.kur ? 'Kurutma Mak.' : 'Çamaşır Mak.', 8, '#334155', 700); }
      else if (o.detail && !m.drawer) g += m.ank ? ankDet(m, x, y, w, h) : det(m, x, y, w, h);
      else {
        g += R(x, y, w, h, '#e2e8f0', '#475569', 'stroke-width="1.2"');
        if (m.drawer) { const hh = (h - 10 * s) / m.dn; for (let i = 0; i < m.dn; i++) g += o.detail ? R(x + 1, y + i * hh + 1, w - 2, hh - 2, '#f8fafc', '#64748b', 'stroke-dasharray="4 3"') : D(x + 1, y + i * hh + 1, w - 2, hh - 2, { hor: 1 }); }
        else if (m.ank) g += ank(m, x, y, w, h);
        else if (m.ustAktif && m.ustBoy > 0 && !up) {
          const uh = Math.min(h * 0.45, m.ustBoy * s);
          g += doors(m, x, y, w, uh, true, false, m.ustKp || 2);
          g += `<line x1="${f1(x)}" y1="${f1(y + uh)}" x2="${f1(x + w)}" y2="${f1(y + uh)}" stroke="#334155" stroke-width="2"/>`;
          if (m.kp > 0) g += doors(m, x, y + uh, w, h - uh - (room === 'vestiyer' ? 10 * s : 0), false, m.tall, m.kp);
        }
        else if (m.kp > 0) {
          g += doors(m, x, y, w, (room === 'mutfak' && m.alt && !up && !m.notez) ? Math.max(h * .5, h - 10 * s) : m.ward ? h - wardCfg(m.k).baza * s : room === 'vestiyer' ? h - 10 * s : h, up, m.tall, m.kp);
          if (o.xray && m.ra > 0) for (let i = 1; i <= m.ra; i++) { const ry = y + h * i / (m.ra + 1); g += `<line x1="${f1(x + 2)}" y1="${f1(ry)}" x2="${f1(x + w - 2)}" y2="${f1(ry)}" stroke="#0ea5e9" stroke-width="1.5" stroke-dasharray="4 3"/>`; }
        } else if (m.ra > 0) for (let i = 1; i <= m.ra; i++) { const ry = y + h * i / (m.ra + 1); g += `<line x1="${f1(x + 1)}" y1="${f1(ry)}" x2="${f1(x + w - 1)}" y2="${f1(ry)}" stroke="#475569" stroke-width="3"/>`; }
      }
      if (room === 'kahve' && m.glass) for (let i = 0; i <= m.ra; i++) { const ly = y + h * i / (m.ra + 1) + 4; g += `<line x1="${f1(x + 4)}" y1="${f1(ly)}" x2="${f1(x + w - 4)}" y2="${f1(ly)}" stroke="#facc15" stroke-width="6" opacity=".35"/><line x1="${f1(x + 4)}" y1="${f1(ly)}" x2="${f1(x + w - 4)}" y2="${f1(ly)}" stroke="#eab308" stroke-width="2"/>`; }
      if (room === 'vestiyer' && !o.detail) g += R(x, y + h - 10 * s, w, 10 * s, '#a8957a', '#475569');
      if (m.ward && !o.detail) g += R(x, y + h - wardCfg(m.k).baza * s, w, wardCfg(m.k).baza * s, '#a8957a', '#475569');
      if (m.fridge) g += fdik(m, x, w);
      if (m.sink && room === 'mutfak') sinks.push([x, w]);
      if (room === 'banyo' && !up && mi === 0 && !m.wm) g += bathSink(x, y, w);
      if (!o.small) g += hit(room, m.k, m.name, x, y, w, h);
      if (up) g += T(x + w / 2, y - 4, f1(m.en), 10, '#475569');
      else { g += T(x + w / 2, fy + 13, f1(m.en), 10, '#334155', 700); if (w > 46) g += T(x + w / 2, fy + 25, esc(m.name.length > 13 ? m.name.slice(0, 12) + '…' : m.name), 8.5, '#64748b'); }
      x += w;
    });
  };

  const wall = (lo, up, x0, title, iv) => {
    row(lo, 0, 0, x0); row(up, upBase, 1, x0, iv);
    if (room === 'mutfak') {
      let xx = x0, run = null; const segs = []; lo.forEach(m => { const w = m.en * s; if (!m.notez) { if (run) run.w += w; else run = { x: xx, w }; } else if (run) { segs.push(run); run = null; } xx += w; }); if (run) segs.push(run);
      { let bx = x0, br = null; const bsegs = []; lo.forEach(m => { const w = m.en * s; if (!m.notez && !m.dw) { if (br) br.w += w; else br = { x: bx, w }; } else if (br) { bsegs.push(br); br = null; } bx += w; }); if (br) bsegs.push(br); bsegs.forEach(r => { g += R(r.x, fy - 10 * s, r.w, 10 * s, '#94a3b8', '#475569', 'opacity="0.72"'); }); }
      segs.forEach(r => { g += R(r.x - 2, Y(refH + 3), r.w + 4, 3 * s, TCOL[$('cfg-tez')?.value] || '#e7e5e4', '#78716c'); });
      if (up.length) {
        const up0 = uPos(up, iv), runs = [];
        up.forEach((m, i) => { const last = runs[runs.length - 1]; if (last && up0[i] - last[1] < .5) last[1] = up0[i] + m.en; else runs.push([up0[i], up0[i] + m.en]); });
        runs.forEach(([a, b]) => { g += R(x0 + a * s, Y(upBase), (b - a) * s, 5 * s, st.c, '#475569', 'opacity="0.88"'); });
      }
    }
    hobs.splice(0).forEach(([hx, hw, ha, huc]) => { const ty = Y(refH + 3); if (ha && ha !== 'Yok') g += hood(hx, hw, ha, up, huc); g += R(hx + 4, ty - 3.2 * s, hw - 8, 3.2 * s, '#111827', '#000', 'rx="1.5"') + `<circle cx="${f1(hx + hw * .3)}" cy="${f1(ty - 1.6 * s)}" r="${f1(Math.max(1.2, hw * .04))}" fill="#6b7280"/><circle cx="${f1(hx + hw * .7)}" cy="${f1(ty - 1.6 * s)}" r="${f1(Math.max(1.2, hw * .04))}" fill="#6b7280"/>` + T(hx + hw / 2, ty - 3.2 * s - 3, 'Ocak', 8, '#475569', 700); });
    sinks.splice(0).forEach(([sx, sw]) => { const ty = Y(refH + 3), cx = sx + sw / 2; g += R(sx + 6, ty - 2 * s, sw - 12, 2.2 * s, '#e2e8f0', '#475569') + `<path d="M${f1(cx)} ${f1(ty - 2 * s)} V${f1(ty - 14 * s)} Q${f1(cx)} ${f1(ty - 18 * s)} ${f1(cx + 8 * s)} ${f1(ty - 18 * s)} L${f1(cx + 10 * s)} ${f1(ty - 13 * s)}" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>` + T(cx, ty - 20 * s, 'Eviye', 8, '#0284c7', 700); });
    g += T(x0 + sum(lo) * s / 2, fy + 39, `${title}Toplam ${f1(sum(lo))} cm${x0 === X0 ? ' • Yükseklik ' + f1(lowH) + ' cm' : ''}`, 10, '#0f172a', 700);
    if (two) g += T(x0 + 2, 31, title.trim(), 9, '#6366f1', 700, 'start');
  };

  if (room === 'mutfak' && (wA > sum(lA) + 0.5 || (two && wB > sum(lB) + 0.5))) g += T(VW - pR, 28, '⚠ Üst dolap alt sıranın dışına taştı', 8.5, '#b45309', 700, 'end');
  if (kLow) g += T(VW - pR, 28, '⚠ Yan dolap kısa: üst dolap üstü hizalanamıyor', 8.5, '#b45309', 700, 'end');
  { const L = room === 'kahve' && kahveLambri();
    if (L) { const x = X0 + sum(lA.slice(0, Math.max(0, lA.findIndex(m => m.k === 'k-alt')))) * s, y = Y(L.alt + L.boy), w = L.en * s, h = L.boy * s;
      g += R(x, y, w, h, L.color, '#475569'); for (let c = 6; c < L.en; c += 6) g += `<line x1="${f1(x + c * s)}" y1="${f1(y)}" x2="${f1(x + c * s)}" y2="${f1(y + h)}" stroke="#000" stroke-opacity=".22" stroke-width="1.5"/>`;
      g += R(x + w / 2 - 42, y + h / 2 - 7, 84, 14, '#ffffff', 'none', 'rx="3" opacity="0.85"') + T(x + w / 2, y + h / 2 + 3, `Lambri ${f1(L.en)} × ${f1(L.boy)}`, 9, '#1e293b', 700); } }
  wall(lA, uA, X0, two ? 'A: ' : '', ivA);
  if (two) { const xB = X0 + wA * s + gap; g += `<line x1="${f1(xB - gap / 2)}" y1="34" x2="${f1(xB - gap / 2)}" y2="${fy}" stroke="#6366f1" stroke-dasharray="5 4"/>` + T(xB - gap / 2, fy + 12, 'KÖŞE', 8, '#6366f1', 700); wall(lB, uB, xB, 'B: ', ivB); }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}" viewBox="0 0 ${VW} ${VH}" font-family="sans-serif" class="w-full h-auto rounded-xl border">${Kapak.defs(pid, st)}<rect width="${VW}" height="${VH}" fill="#f1f5f9"/>${g}</svg>`;
}

function planSvg() {
  if ($('m-plan')?.value !== 'L') return '';
  const { lA, lB, uA, uB } = layout('mutfak');
  if (!lA.length) return '';
  const D = Math.max(60, ...lA.map(x => x.der || 0), ...lB.map(x => x.der || 0)), lenA = lA.reduce((a, x) => a + x.en, 0), lenB = lB.reduce((a, x) => a + x.en, 0);
  const Wp = Math.max(lenA, D + 30), Hp = D + lenB, VW = 520, VH = Math.min(360, Math.max(220, Math.round(Hp * Math.min(380 / Wp, 260 / Hp)) + 88)), ox = 46, oy = 52, s = Math.min((VW - 92) / Wp, (VH - 96) / Hp), f1 = n => +n.toFixed(1);
  let g = `<defs><pattern id="hatchL" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#6366f1" stroke-width="1.5" opacity=".35"/></pattern></defs><text x="${ox}" y="18" font-size="11.5" font-weight="800" fill="#0f172a">L Mutfak Üstten Plan • A Duvarı: ${f1(lenA)} cm • B Duvarı: ${f1(lenB)} cm</text>`;
  g += `<line x1="${ox - 6}" y1="${oy - 4}" x2="${f1(ox + Wp * s + 4)}" y2="${oy - 4}" stroke="#334155" stroke-width="5"/><line x1="${f1(ox + Wp * s + 4)}" y1="${oy - 4}" x2="${f1(ox + Wp * s + 4)}" y2="${oy + Hp * s + 6}" stroke="#334155" stroke-width="5"/>`;
  g += `<rect x="${f1(ox + (Wp - D) * s)}" y="${oy}" width="${f1(D * s)}" height="${f1(D * s)}" fill="url(#hatchL)" stroke="#6366f1" stroke-dasharray="3 2"/><text x="${f1(ox + (Wp - D / 2) * s)}" y="${f1(oy + D * s / 2 + 3)}" text-anchor="middle" font-size="8" font-weight="700" fill="#4338ca">KÖŞE</text>`;
  let x = 0; lA.forEach(m => { const d = m.der || D, rx = ox + x * s, rw = m.en * s, rh = d * s; g += `<rect x="${f1(rx)}" y="${oy}" width="${f1(rw)}" height="${f1(rh)}" fill="${m.ank ? '#fee2e2' : m.fridge ? '#dbeafe' : m.dw ? '#fef3c7' : m.sink ? '#e0f2fe' : '#e2e8f0'}" stroke="#334155" stroke-width="1.2"/>` + (rw > 26 ? `<text x="${f1(rx + rw / 2)}" y="${f1(oy + rh * .44)}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#0f172a">${esc(m.name.slice(0, 9))}</text><text x="${f1(rx + rw / 2)}" y="${f1(oy + rh * .68)}" text-anchor="middle" font-size="8" fill="#475569">${f1(m.en)}×${f1(d)}</text>` : ''); x += m.en; });
  let y = D; lB.forEach(m => { const d = m.der || D, rx = ox + (Wp - d) * s, ry = oy + y * s, rw = d * s, rh = m.en * s; g += `<rect x="${f1(rx)}" y="${f1(ry)}" width="${f1(rw)}" height="${f1(rh)}" fill="${m.ank ? '#fee2e2' : m.fridge ? '#dbeafe' : m.dw ? '#fef3c7' : m.sink ? '#e0f2fe' : '#e2e8f0'}" stroke="#334155" stroke-width="1.2"/>` + (rh > 20 ? `<text x="${f1(rx + rw / 2)}" y="${f1(ry + rh * .45)}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#0f172a">${esc(m.name.slice(0, 9))}</text><text x="${f1(rx + rw / 2)}" y="${f1(ry + rh * .72)}" text-anchor="middle" font-size="8" fill="#475569">${f1(m.en)}×${f1(d)}</text>` : ''); y += m.en; });
  x = 0; uA.forEach(m => { g += `<rect x="${f1(ox + x * s)}" y="${oy}" width="${f1(m.en * s)}" height="${f1(33 * s)}" fill="none" stroke="#6366f1" stroke-dasharray="4 3" stroke-width="1.6"/>`; x += m.en; });
  y = D; uB.forEach(m => { g += `<rect x="${f1(ox + (Wp - 33) * s)}" y="${f1(oy + y * s)}" width="${f1(33 * s)}" height="${f1(m.en * s)}" fill="none" stroke="#6366f1" stroke-dasharray="4 3" stroke-width="1.6"/>`; y += m.en; });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}" viewBox="0 0 ${VW} ${VH}" font-family="sans-serif" class="w-full max-w-lg h-auto rounded-xl border mt-2"><rect width="${VW}" height="${VH}" fill="#f8fafc"/>${g}</svg>`;
}

function selModel(n) { $('f-model').value = n; renderFace(); recalc(); }
function loadSample() {
  $('f-room').value = 'mutfak';
  Object.entries({ 'm-alt-sol-en': 90, 'm-alt-sol-boy': 85, 'm-alt-sol-kapak': 2, 'm-alt-sol-raf-adet': 1, 'm-lavabo-en': 80, 'm-lavabo-boy': 85, 'm-lavabo-kapak': 2, 'm-lavabo-sira': 2, 'm-bulasik-en': 60, 'm-bulasik-boy': 85, 'm-bulasik-sira': 3, 'm-ank-en': 60, 'm-ank-sira': 4, 'm-buz-en': 75, 'm-buz-sira': 6, 'm-cek-adet': 3, 'm-cek-en': 60, 'm-cek-boy': 25, 'm-cek-der': 50, 'm-cek-sira': 5, 'm-ust-sol-en': 90, 'm-ust-sol-boy': 100, 'm-ust-sol-kapak': 2, 'm-ust-sol-raf-adet': 2, 'm-ust-orta-en': 60, 'm-ust-orta-boy': 100, 'm-ust-orta-kapak': 1, 'm-ust-orta-raf-adet': 1, 'm-ust-sag-en': 75, 'm-ust-sag-boy': 100, 'm-ust-sag-kapak': 2, 'm-ust-sag-raf-adet': 2 }).forEach(([k, v]) => { const e = $(k); if (e) e.value = v; });
  recalc();
}
function renderFace() {
  const r = $('f-room').value, svg = facadeSvg(r, { detail: $('f-view').value === 'detail', xray: $('f-int').checked });
  $('face-gal').innerHTML = Kapak.gallery(C.kapak || 'MDFLAM', $('f-renk').value, $('f-kulp').value, $('f-model').value);
  $('face-svg').innerHTML = (svg || '<div class="p-6 text-center text-xs text-slate-500 border border-dashed rounded-xl">Bu bölüm için en, boy ve kapak ölçüsü girin; çizim otomatik oluşur.<br><button onclick="loadSample()" class="mt-3 px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-bold">Örnek mutfak ölçülerini yükle</button></div>') + (r === 'mutfak' ? planSvg() : '') + (r === 'yatak' ? facadeSvg('gardirop', { detail: $('f-view').value === 'detail' }) : '') + (svg ? '<div class="text-[11px] text-slate-500 mt-1">Ölçüsünü değiştirmek için çizimde modüle dokunun.</div><button id="face-go" class="hidden mt-2 w-full px-3 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"></button>' : '');
  $('face-svg').onclick = pickMod;
}
function pickMod(e) {
  const r = e.target.closest('[data-mod]'); if (!r) return;
  r.ownerSVGElement.querySelectorAll('[data-mod]').forEach(x => x.removeAttribute('stroke'));
  r.setAttribute('stroke', '#f59e0b'); r.setAttribute('stroke-width', '3');
  const [room, k] = r.getAttribute('data-mod').split('|'), b = $('face-go');
  b.textContent = `✎ ${r.getAttribute('data-name')} ölçülerine git`; b.classList.remove('hidden'); b.onclick = () => goMod(room, k);
}
function goMod(room, k) {
  goTab(room);
  const el = $('card-' + k) || $((room === 'kahve' ? 'k' : 'm') + '-cek-adet')?.closest('.rounded-xl'); if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.style.outline = '3px solid #f59e0b'; setTimeout(() => el.style.outline = '', 2000);
}
function faceDl(png) {
  const svg = $('face-svg').querySelector('svg'); if (!svg) { toast('Önce ölçü girin.'); return; }
  const xml = new XMLSerializer().serializeToString(svg), n = 'cephe-' + $('f-room').value;
  if (!png) { dl(n + '.svg', xml, 'image/svg+xml'); return; }
  const vb = svg.viewBox.baseVal, img = new Image();
  img.onload = () => { const c = document.createElement('canvas'); c.width = vb.width * 2; c.height = vb.height * 2; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = n + '.png'; a.click(); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
}
