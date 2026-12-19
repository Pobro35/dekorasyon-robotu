/* kapak.js — Birlik Mobilya kapak çizim ve ölçülendirme motoru.
   API: Kapak.MODELS, Kapak.RENK, Kapak.KULP, Kapak.style(), Kapak.door(), Kapak.defs()
   Ölçüler SVG koordinatıdır; üretim ölçüleri mm/cm olarak ayrıca hesaplanır.
*/
(function (global) {
  'use strict';

  const MODELS = ['Düz', 'Çerçeveli', 'Çıtalı', 'Camlı'];
  const RENK = {
    'Beyaz': '#f4f4f1',
    'Kırık Beyaz': '#e9e5dc',
    'Açık Gri': '#cbd0d4',
    'Antrasit': '#42474d',
    'Siyah': '#242629',
    'Meşe': '#b98b58',
    'Ceviz': '#765238',
    'Açık Meşe': '#d0ad7c',
    'Krem': '#d9cfb9',
    'Adaçayı': '#9da995',
    'Lacivert': '#34465d',
    'Vizon': '#a99b8a'
  };
  const KULP = ['Çubuk', 'Düğme', 'Gizli', 'Kanallı', 'Kulpsuz'];

  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function style(material, color) {
    const base = RENK[color] || color || RENK['Beyaz'];
    const dark = ['Antrasit', 'Siyah', 'Lacivert'].includes(color);
    return {
      fill: base,
      stroke: dark ? '#17191c' : '#77736c',
      text: dark ? '#f8fafc' : '#334155',
      edge: dark ? '#252a30' : '#b7b0a5',
      material: material || 'MDFLAM'
    };
  }

  function defs(id, st) {
    const safe = esc(id || 'kapak');
    const fill = st?.fill || '#f4f4f1';
    return `<defs>
      <linearGradient id="${safe}-face" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".28"/>
        <stop offset=".48" stop-color="${fill}" stop-opacity="0"/>
        <stop offset="1" stop-color="#000000" stop-opacity=".10"/>
      </linearGradient>
      <linearGradient id="${safe}-glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#dff4fb" stop-opacity=".82"/>
        <stop offset=".55" stop-color="#8db5c7" stop-opacity=".48"/>
        <stop offset="1" stop-color="#eaf7fb" stop-opacity=".72"/>
      </linearGradient>
      <filter id="${safe}-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="1" dy="1.5" stdDeviation="1.2" flood-color="#0f172a" flood-opacity=".18"/>
      </filter>
    </defs>`;
  }

  function handle(x, y, w, h, opts) {
    const type = opts.kulp || 'Çubuk';
    const dark = ['Antrasit', 'Siyah', 'Lacivert'].includes(opts.color);
    const metal = dark ? '#d1d5db' : '#525b64';
    const midX = x + w / 2;
    const midY = y + h / 2;
    let hx = opts.side === 'l' ? x + Math.min(9, w * .12) : x + w - Math.min(9, w * .12);
    let hy = midY;

    if (type === 'Kulpsuz') return '';
    if (type === 'Gizli' || type === 'Kanallı') {
      const gy = opts.pos === 'top' ? y + 2 : opts.pos === 'bot' ? y + h - 5 : midY - 2;
      return `<rect x="${x + 2}" y="${gy}" width="${Math.max(2, w - 4)}" height="3" rx="1" fill="#26313a" opacity=".65"/>
        <rect x="${x + 2}" y="${gy}" width="${Math.max(2, w - 4)}" height="1" fill="#ffffff" opacity=".4"/>`;
    }
    if (type === 'Düğme') {
      hx = opts.side === 'l' ? x + 8 : x + w - 8;
      hy = opts.pos === 'top' ? y + Math.min(35, h * .18) : opts.pos === 'bot' ? y + h - Math.min(35, h * .18) : midY;
      return `<circle cx="${hx}" cy="${hy}" r="3.4" fill="${metal}" stroke="#1f2937" stroke-width=".7"/>
        <circle cx="${hx - .8}" cy="${hy - .8}" r="1" fill="#fff" opacity=".65"/>`;
    }
    if (opts.hor) {
      return `<rect x="${midX - Math.min(18, w * .22)}" y="${midY - 1.8}" width="${Math.min(36, w * .44)}" height="3.6" rx="1.8" fill="${metal}" stroke="#1f2937" stroke-width=".5"/>`;
    }
    const length = Math.max(10, Math.min(34, h * .24));
    return `<rect x="${hx - 1.7}" y="${hy - length / 2}" width="3.4" height="${length}" rx="1.7" fill="${metal}" stroke="#1f2937" stroke-width=".5"/>
      <circle cx="${hx}" cy="${hy - length / 2 + 1.5}" r="1.2" fill="#f8fafc" opacity=".7"/>`;
  }

  function door(x, y, w, h, opts = {}) {
    const st = opts.st || style('MDFLAM', 'Beyaz');
    const model = opts.model || 'Düz';
    const id = esc(opts.id || 'kapak');
    const stroke = st.stroke || '#77736c';
    const fill = opts.glass ? `url(#${id}-glass)` : (st.fill || '#f4f4f1');
    const inset = Math.max(2, Math.min(5, Math.min(w, h) * .035));
    let out = `<g filter="url(#${id}-shadow)">`;
    out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.2" fill="${fill}" stroke="${stroke}" stroke-width=".8"/>`;

    if (!opts.glass && model === 'Çerçeveli' && w > 12 && h > 12) {
      out += `<rect x="${x + inset}" y="${y + inset}" width="${Math.max(1, w - inset * 2)}" height="${Math.max(1, h - inset * 2)}" rx=".7" fill="none" stroke="${st.edge || '#b7b0a5'}" stroke-width="${Math.max(1, inset * .55)}"/>`;
      out += `<rect x="${x + inset * 2}" y="${y + inset * 2}" width="${Math.max(1, w - inset * 4)}" height="${Math.max(1, h - inset * 4)}" fill="url(#${id}-face)" opacity=".45"/>`;
    } else if (!opts.glass && model === 'Çıtalı' && w > 12 && h > 12) {
      const n = Math.max(2, Math.min(6, Math.floor(w / 14)));
      for (let i = 1; i < n; i++) {
        const xx = x + w * i / n;
        out += `<line x1="${xx}" y1="${y + inset}" x2="${xx}" y2="${y + h - inset}" stroke="${st.edge || '#b7b0a5'}" stroke-width="${Math.max(.8, inset * .35)}" opacity=".85"/>`;
      }
    } else if (opts.glass || model === 'Camlı') {
      out += `<rect x="${x + inset}" y="${y + inset}" width="${Math.max(1, w - inset * 2)}" height="${Math.max(1, h - inset * 2)}" rx=".5" fill="url(#${id}-glass)" stroke="#647b88" stroke-width=".8"/>`;
      out += `<path d="M${x + inset + 2} ${y + h - inset - 2}L${x + w * .42} ${y + inset + 2}L${x + w * .62} ${y + inset + 2}L${x + inset + 2} ${y + h * .72}Z" fill="#fff" opacity=".22"/>`;
    } else {
      out += `<rect x="${x + 1}" y="${y + 1}" width="${Math.max(1, w - 2)}" height="${Math.max(1, h - 2)}" fill="url(#${id}-face)" opacity=".5"/>`;
    }

    out += handle(x, y, w, h, {
      kulp: opts.kulp || 'Çubuk',
      side: opts.side || 'r',
      pos: opts.pos || 'mid',
      hor: !!opts.hor,
      color: opts.color
    });
    out += '</g>';
    return out;
  }

  // Net kapak ölçüsü: gövde açıklığından toplam boşluk düşülür, eşit bölünür.
  // gap: kapaklar arası boşluk (mm); edgeGap: dış kenar boşluğu (mm).
  function dimensions(openingW, openingH, count = 1, options = {}) {
    const n = Math.max(1, Math.floor(Number(count) || 1));
    const gap = Math.max(0, Number(options.gap ?? 2));
    const edgeGap = Math.max(0, Number(options.edgeGap ?? 2));
    const w = Number(openingW), h = Number(openingH);
    if (!(w > 0 && h > 0)) throw new Error('Kapak açıklık ölçüleri sıfırdan büyük olmalıdır.');
    const doorW = (w - 2 * edgeGap - (n - 1) * gap) / n;
    const doorH = h - 2 * edgeGap;
    if (doorW <= 0 || doorH <= 0) throw new Error('Boşluk değerleri kapak ölçüsünü geçersiz kılıyor.');
    return {
      count: n,
      width: Math.round(doorW * 10) / 10,
      height: Math.round(doorH * 10) / 10,
      gap,
      edgeGap,
      areaM2: +(n * doorW * doorH / 1000000).toFixed(4)
    };
  }

  // Yaklaşık menteşe adedi; gerçek seçim kapak ağırlığı ve menteşe üreticisine göre doğrulanmalıdır.
  function hingeCount(heightMm, widthMm, material = 'MDFLAM') {
    const h = Number(heightMm), w = Number(widthMm);
    if (!(h > 0 && w > 0)) return 0;
    let count = h <= 900 ? 2 : h <= 1600 ? 3 : h <= 2000 ? 4 : 5;
    if (w > 600) count += 1;
    if (material === 'Cam' || material === 'Ağır') count += 1;
    return Math.min(7, count);
  }

  global.Kapak = Object.freeze({
    MODELS, RENK, KULP, style, door, defs, dimensions, hingeCount
  });
})(typeof window !== 'undefined' ? window : globalThis);
