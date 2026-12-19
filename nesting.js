/* nesting.js — Basit, deterministik plaka yerleşim motoru.
   Ölçüler cm'dir. Malzemeler ayrı plak gruplarında yerleştirilir.
   API: Nesting.nest(parts, options), Nesting.renderHtml(result), Nesting.toCsv(result)
*/
(function (global) {
  'use strict';

  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function nest(parts, options = {}) {
    const sheetW = Number(options.sheetW) || 366;
    const sheetH = Number(options.sheetH) || 183;
    const kerf = Math.max(0, Number(options.kerf) || 0);
    const margin = Math.max(0, Number(options.margin) || 0);
    const usableW = sheetW - margin * 2;
    const usableH = sheetH - margin * 2;
    const grouped = new Map();

    (parts || []).forEach((part, partIndex) => {
      const qty = Math.max(0, Math.floor(Number(part.adet) || 0));
      const w = Number(part.en), h = Number(part.boy);
      if (!(w > 0 && h > 0 && qty > 0)) return;
      const material = String(part.mat || 'Belirtilmemiş');
      if (!grouped.has(material)) grouped.set(material, []);
      for (let i = 0; i < qty; i++) grouped.get(material).push({
        material, part: part.part || 'Parça', section: part.sec || '', module: part.mod || '',
        width: w, height: h, sourceIndex: partIndex, unit: i + 1
      });
    });

    const sheets = [];
    const unplaced = [];
    const byMaterial = {};

    for (const [material, pieces] of grouped.entries()) {
      pieces.sort((a, b) => (b.width * b.height) - (a.width * a.height));
      const materialSheets = [];
      for (const piece of pieces) {
        let placed = false;
        // Önce mevcut plakaların mevcut satırlarında ve yeni satırlarında yer ara.
        for (const sheet of materialSheets) {
          for (const row of sheet.rows) {
            const candidates = [
              { w: piece.width, h: piece.height, rotated: false },
              { w: piece.height, h: piece.width, rotated: true }
            ];
            const fit = candidates.find(c => c.w <= usableW - row.x + 1e-7 && c.h <= row.height + 1e-7);
            if (fit) {
              const item = makePlacement(piece, fit, margin + row.x, margin + row.y);
              sheet.items.push(item); row.x += fit.w + kerf; sheet.usedArea += fit.w * fit.h;
              placed = true; break;
            }
          }
          if (placed) break;
          const y = sheet.rows.length ? sheet.rows[sheet.rows.length - 1].y + sheet.rows[sheet.rows.length - 1].height + kerf : 0;
          const candidates = [
            { w: piece.width, h: piece.height, rotated: false },
            { w: piece.height, h: piece.width, rotated: true }
          ];
          const fit = candidates.find(c => c.w <= usableW + 1e-7 && y + c.h <= usableH + 1e-7);
          if (fit) {
            sheet.rows.push({ y, height: fit.h, x: fit.w + kerf });
            sheet.items.push(makePlacement(piece, fit, margin, margin + y));
            sheet.usedArea += fit.w * fit.h; placed = true; break;
          }
        }
        if (!placed) {
          const candidates = [
            { w: piece.width, h: piece.height, rotated: false },
            { w: piece.height, h: piece.width, rotated: true }
          ];
          const fit = candidates.find(c => c.w <= usableW + 1e-7 && c.h <= usableH + 1e-7);
          if (!fit) { unplaced.push({ ...piece, reason: 'Plaka ölçüsüne sığmıyor' }); continue; }
          const sheet = { material, number: sheets.length + materialSheets.length + 1, rows: [{ y: 0, height: fit.h, x: fit.w + kerf }], items: [], usedArea: 0 };
          sheet.items.push(makePlacement(piece, fit, margin, margin));
          sheet.usedArea += fit.w * fit.h;
          materialSheets.push(sheet); placed = true;
        }
      }
      materialSheets.forEach((sheet, i) => {
        sheet.number = i + 1;
        sheet.area = sheetW * sheetH;
        sheet.utilization = sheet.area ? sheet.usedArea / sheet.area : 0;
        delete sheet.rows;
        sheets.push(sheet);
      });
      byMaterial[material] = materialSheets.length;
    }

    const totalArea = sheets.length * sheetW * sheetH;
    const usedArea = sheets.reduce((sum, sheet) => sum + sheet.usedArea, 0);
    return {
      sheets, unplaced, byMaterial,
      totals: {
        sheets: sheets.length,
        unplaced: unplaced.length,
        utilization: totalArea ? usedArea / totalArea : 0,
        usedArea, sheetArea: totalArea
      },
      options: { sheetW, sheetH, kerf, margin, usableW, usableH }
    };
  }

  function makePlacement(piece, fit, x, y) {
    return {
      material: piece.material, part: piece.part, section: piece.section, module: piece.module,
      width: fit.w, height: fit.h, originalWidth: piece.width, originalHeight: piece.height,
      rotated: fit.rotated, x, y, sourceIndex: piece.sourceIndex, unit: piece.unit
    };
  }

  function renderHtml(result) {
    if (!result || !result.sheets?.length) return '<div class="text-sm text-slate-300">Yerleşim için ölçülü parça bulunamadı.</div>';
    const o = result.options;
    return `<div class="space-y-3"><div class="flex flex-wrap justify-between gap-2"><b>Plaka yerleşimi</b><span class="text-xs">${result.totals.sheets} plaka • %${(result.totals.utilization * 100).toFixed(1)} doluluk</span></div>` +
      result.sheets.map((sheet, index) => {
        const scale = 520 / o.sheetW;
        const rects = sheet.items.map(item => {
          const x = item.x * scale, y = item.y * scale, w = item.width * scale, h = item.height * scale;
          return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c7d2fe" stroke="#334155" stroke-width=".8"/><text x="${x + w/2}" y="${y + h/2}" font-size="8" text-anchor="middle" dominant-baseline="middle" fill="#0f172a">${esc(item.part)}<tspan x="${x + w/2}" dy="9">${item.width.toFixed(1)}×${item.height.toFixed(1)}</tspan></text></g>`;
        }).join('');
        return `<div class="rounded-lg border border-slate-600 p-2 space-y-1"><div class="flex justify-between text-xs"><b>${esc(sheet.material)} — Plaka ${index + 1}</b><span>%${(sheet.utilization * 100).toFixed(1)} dolu</span></div><svg viewBox="0 0 ${o.sheetW * scale} ${o.sheetH * scale}" class="w-full rounded bg-white" role="img" aria-label="Plaka kesim yerleşimi"><rect x="0" y="0" width="${o.sheetW * scale}" height="${o.sheetH * scale}" fill="#f8fafc" stroke="#94a3b8"/>${rects}</svg></div>`;
      }).join('') +
      (result.unplaced.length ? `<div class="text-xs text-rose-200">Plakaya sığmayan parça: ${result.unplaced.length}</div>` : '') + '</div>';
  }

  function toCsv(result) {
    const rows = [['Malzeme','Plaka','Bölüm','Modül','Parça','En_cm','Boy_cm','X_cm','Y_cm','Döndürüldü']];
    (result?.sheets || []).forEach((sheet, i) => sheet.items.forEach(item => rows.push([
      item.material, i + 1, item.section, item.module, item.part,
      item.width.toFixed(1), item.height.toFixed(1), item.x.toFixed(1), item.y.toFixed(1), item.rotated ? 'Evet' : 'Hayır'
    ])));
    (result?.unplaced || []).forEach(item => rows.push([item.material,'Sığmadı',item.section,item.module,item.part,item.width,item.height,'','','']));
    return '\uFEFF' + rows.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(';')).join('\n');
  }

  global.Nesting = Object.freeze({ nest, renderHtml, toCsv });
})(typeof window !== 'undefined' ? window : globalThis);
