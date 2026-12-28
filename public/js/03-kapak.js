/* kapak.js — Ayrıntılı kapak / çekmece önü çizimi (SVG) */
const Kapak = (() => {
  const f = n => +n.toFixed(1), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
    mix = (a, b, p) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * p).toString(16).padStart(2, '0')).join(''); },
    lt = (c, p) => mix(c, '#ffffff', p), dk = (c, p) => mix(c, '#000000', p);
  const FIN = { MDFLAM: { c: '#d2b894', wood: 1 }, Lake: { c: '#f2f0ea', gl: .12 }, Akrilik: { c: '#e3e8ef', gl: .35 }, Membran: { c: '#cdbba5' }, 'High Gloss': { c: '#eef2ff', gl: .5 } };
  const RENK = { 'Malzemeye göre': null, Beyaz: '#f4f4f2', Krem: '#e9dfc9', 'Açık Gri': '#cfd3d8', Antrasit: '#4b5059', Ceviz: '#7b5a3c', 'Meşe': '#c9a46a', 'Yeşil': '#5f7a63', Lacivert: '#2f3e5c' };
  const MODELS = ['Yivli', 'Düz', 'Kasetli', 'Shaker', 'Gola (kulpsuz)', 'Cam Çerçeveli'], KULP = ['Çubuk', 'Topuz', 'Kulpsuz'];
  const style = (mat, renk) => { const b = FIN[mat] || FIN.MDFLAM, r = RENK[renk]; return { c: r || b.c, wood: r ? (renk === 'Ceviz' || renk === 'Meşe') : !!b.wood, gl: b.gl || 0 }; };
  const defs = (id, st) => {
    const c = st.c;
    return `<defs>
      <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt(c, .1)}"/><stop offset="1" stop-color="${dk(c, .09)}"/></linearGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${st.gl}"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <linearGradient id="${id}gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#7dd3fc"/></linearGradient>
      <pattern id="${id}f" width="7" height="10" patternUnits="userSpaceOnUse"><rect width="7" height="10" fill="${c}"/><rect x="2" width="1.6" height="10" fill="${dk(c, .3)}" opacity=".55"/><rect x="3.6" width="1" height="10" fill="#fff" opacity=".45"/></pattern>
      <pattern id="${id}w" width="12" height="40" patternUnits="userSpaceOnUse"><path d="M3 0Q1 10 3 20T3 40M8 0Q10 12 8 24T8 40" stroke="${dk(c, .4)}" stroke-width=".7" fill="none" opacity=".35"/></pattern>
    </defs>`;
  };
  const mold = (x, y, w, h, fr, c, inset) => {
    const b = Math.max(1.6, fr * .3), X1 = x + fr, Y1 = y + fr, X2 = x + w - fr, Y2 = y + h - fr, P = (d, fl) => `<path d="${d}" fill="${fl}"/>`, q = f;
    const [t, l, bt, r] = inset ? [dk(c, .22), dk(c, .12), lt(c, .6), lt(c, .4)] : [lt(c, .7), lt(c, .45), dk(c, .22), dk(c, .14)];
    return `<rect x="${q(X1)}" y="${q(Y1)}" width="${q(X2 - X1)}" height="${q(Y2 - Y1)}" fill="${dk(c, .06)}" stroke="${dk(c, .25)}" stroke-width=".6"/>`
      + P(`M${q(X1)} ${q(Y1)}L${q(X2)} ${q(Y1)}L${q(X2 - b)} ${q(Y1 + b)}L${q(X1 + b)} ${q(Y1 + b)}Z`, t) + P(`M${q(X1)} ${q(Y1)}L${q(X1 + b)} ${q(Y1 + b)}L${q(X1 + b)} ${q(Y2 - b)}L${q(X1)} ${q(Y2)}Z`, l)
      + P(`M${q(X1)} ${q(Y2)}L${q(X2)} ${q(Y2)}L${q(X2 - b)} ${q(Y2 - b)}L${q(X1 + b)} ${q(Y2 - b)}Z`, bt) + P(`M${q(X2)} ${q(Y1)}L${q(X2)} ${q(Y2)}L${q(X2 - b)} ${q(Y2 - b)}L${q(X2 - b)} ${q(Y1 + b)}Z`, r);
  };
  const glassDoor = (x, y, w, h, id) => {
    const fr = Math.min(4.5, w * .16, h * .16), X = x + fr, Y = y + fr, W = w - 2 * fr, H = h - 2 * fr;
    return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="1.5" fill="#9ca3af" stroke="#4b5563" stroke-width=".9"/>`
      + `<rect x="${f(X)}" y="${f(Y)}" width="${f(W)}" height="${f(H)}" fill="url(#${id}gl)" stroke="#475569" stroke-width=".6"/>`
      + `<path d="M${f(X + W * .12)} ${f(Y + H)}L${f(X + W * .55)} ${f(Y)}L${f(X + W * .78)} ${f(Y)}L${f(X + W * .35)} ${f(Y + H)}Z" fill="#fff" opacity=".32"/>`;
  };
  const handle = (x, y, w, h, o) => {
    if (o.kulp === 'Kulpsuz' || o.model === 'Gola (kulpsuz)') return '';
    if (o.kulp === 'Topuz') {
      const cx = o.hor ? x + w / 2 : (o.side === 'r' ? x + w - 10 : x + 10), cy = o.hor ? (o.hb ? y + h - Math.min(h * .4, 14) : y + Math.min(h * .4, 14)) : (o.pos === 'top' ? y + 12 : o.pos === 'bot' ? y + h - 12 : y + h / 2);
      return `<circle cx="${f(cx + 1)}" cy="${f(cy + 1.2)}" r="3.8" fill="#000" opacity=".25"/><circle cx="${f(cx)}" cy="${f(cy)}" r="3.8" fill="#64748b" stroke="#334155" stroke-width=".7"/><circle cx="${f(cx - 1)}" cy="${f(cy - 1)}" r="1.2" fill="#fff" opacity=".65"/>`;
    }
    const hl = o.hor ? Math.max(16, Math.min(w * .4, 50)) : Math.max(12, Math.min(h * .3, 24 * o.s)); let x1, y1, x2, y2;
    if (o.hor) { x1 = x + w / 2 - hl / 2; x2 = x + w / 2 + hl / 2; y1 = y2 = o.hb ? y + h - Math.min(h * .35, 12) : y + Math.min(h * .35, 12); }
    else { x1 = x2 = o.side === 'r' ? x + w - 8 : x + 8; y1 = o.pos === 'top' ? y + 9 : o.pos === 'bot' ? y + h - 9 - hl : y + h / 2 - hl / 2; y2 = y1 + hl; }
    const L = (dx, dy, c, wd, op = 1) => `<line x1="${f(x1 + dx)}" y1="${f(y1 + dy)}" x2="${f(x2 + dx)}" y2="${f(y2 + dy)}" stroke="${c}" stroke-width="${wd}" stroke-linecap="round" opacity="${op}"/>`;
    return L(1.2, 1.4, '#000', 3.6, .25) + L(0, 0, '#475569', 3.2) + L(-.7, -.7, '#cbd5e1', 1, .85) + `<circle cx="${f(x1)}" cy="${f(y1)}" r="1.2" fill="#1f2937"/><circle cx="${f(x2)}" cy="${f(y2)}" r="1.2" fill="#1f2937"/>`;
  };
  const door = (x, y, w, h, o) => {
    const c = o.st.c, id = o.id, s = o.s, glass = o.glass || o.model === 'Cam Çerçeveli', rc = `x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="1.5"`;
    let q = `<rect x="${f(x + 1.2)}" y="${f(y + 1.4)}" width="${f(w)}" height="${f(h)}" rx="1.5" fill="#000" opacity=".12"/>`;
    if (glass) q += glassDoor(x, y, w, h, id);
    else {
      q += `<rect ${rc} fill="url(#${id}${o.model === 'Yivli' ? 'f' : 'g'})" stroke="${dk(c, .35)}" stroke-width=".9"/>`;
      if (o.st.wood && o.model !== 'Yivli') q += `<rect ${rc} fill="url(#${id}w)"/>`;
      const fr = Math.min(5.5 * s, w * .2, h * .2);
      if ((o.model === 'Kasetli' || o.model === 'Shaker') && fr >= 3) q += mold(x, y, w, h, fr, c, o.model === 'Shaker');
      if (o.model === 'Gola (kulpsuz)') { const gh = Math.max(2, 2 * s); q += `<rect x="${f(x + .5)}" y="${f(o.pos === 'bot' ? y + h - gh : y)}" width="${f(w - 1)}" height="${f(gh)}" fill="#0f172a" opacity=".72"/>`; }
      if (o.st.gl) q += `<rect ${rc} fill="url(#${id}s)"/>`;
      q += `<path d="M${f(x + 1)} ${f(y + h - 1)}V${f(y + 1)}H${f(x + w - 1)}" stroke="#fff" stroke-opacity=".45" fill="none" stroke-width=".8"/>`;
    }
    return q + handle(x, y, w, h, o);
  };
  const gallery = (mat, renk, kulp, sel) => {
    const st = style(mat, renk), id = 'kg', W = 100, H = 150, Gp = 14, s = 1.4; let q = '';
    MODELS.forEach((m, i) => {
      const x = 10 + i * (W + Gp), y = 12;
      q += `<g style="cursor:pointer" onclick="selModel('${m}')">${m === sel ? `<rect x="${x - 5}" y="${y - 5}" width="${W + 10}" height="${H + 30}" rx="8" fill="#eef2ff" stroke="#6366f1" stroke-width="2"/>` : ''}` + door(x, y, W, H, { id, st, model: m, kulp, s, side: 'r', pos: m === 'Gola (kulpsuz)' ? 'top' : 'mid' }) + `<text x="${x + W / 2}" y="${y + H + 17}" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">${m}</text></g>`;
    });
    const VW = 10 + MODELS.length * (W + Gp), VH = H + 36;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VW} ${VH}" width="${VW}" height="${VH}" font-family="sans-serif" class="w-full h-auto rounded-xl border bg-slate-100">${defs(id, st)}${q}</svg>`;
  };
  return { door, defs, style, gallery, MODELS, KULP, RENK };
})();
