/* ---------- Marka Logosu & Arayüz Yardımcıları ---------- */
function brandLogo(dark = true, sub = 'Ölçü • Kesim • Plaka Yerleşim • Teklif • Muhasebe') {
  const txt = dark ? '#ffffff' : '#0f172a';
  const subC = dark ? '#cbd5e1' : '#64748b';
  const w1 = dark ? '#818cf8' : '#4f46e5';
  const w2 = dark ? '#38bdf8' : '#0284c7';
  const w3 = dark ? '#e2e8f0' : '#0f172a';
  return `<div class="flex items-center gap-2.5">
    <svg viewBox="0 0 64 64" class="w-10 h-10 shrink-0" xmlns="http://www.w3.org/2000/svg" aria-label="KIRLANGIÇ Logo">
      <defs>
        <linearGradient id="swG${dark ? 1 : 0}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${w2}"/>
          <stop offset="1" stop-color="${w1}"/>
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="${dark ? '#1e293b' : '#f1f5f9'}"/>
      <path d="M12 42 L34 22 L54 14 L38 30 L50 38 L30 34 L18 52 L22 36 Z" fill="url(#swG${dark ? 1 : 0})"/>
      <path d="M34 22 L54 14 L42 26 Z" fill="${w3}" opacity="0.9"/>
      <path d="M18 52 L22 36 L28 38 Z" fill="${w3}" opacity="0.65"/>
      <circle cx="43" cy="21" r="1.4" fill="${dark ? '#0f172a' : '#fff'}"/>
    </svg>
    <div>
      <div class="text-lg font-black tracking-[0.18em] leading-none" style="color:${txt}">KIRLANGIÇ</div>
      <div class="text-[10px] font-medium mt-1" style="color:${subC}">${sub}</div>
    </div>
  </div>`;
}

function toast(msg) {
  const el = $('ui-toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2400);
}

function showModal(title, bodyHtml, buttons) {
  $('ui-modal-title').textContent = title;
  $('ui-modal-body').innerHTML = bodyHtml;
  const act = $('ui-modal-actions');
  act.innerHTML = '';
  buttons.forEach(b => {
    const btn = document.createElement('button');
    btn.className = b.cls || 'px-3 py-1.5 rounded-lg bg-slate-200 text-slate-800 text-xs font-bold';
    btn.textContent = b.label;
    btn.onclick = () => { closeModal(); b.onClick && b.onClick(); };
    act.appendChild(btn);
  });
  $('ui-modal').classList.remove('hidden');
  $('ui-modal').classList.add('flex');
}
function closeModal() {
  $('ui-modal').classList.add('hidden');
  $('ui-modal').classList.remove('flex');
}
function askChoice(title, body, opts) {
  showModal(title, body, [
    ...opts.map(o => ({ label: o.label, cls: o.cls, onClick: o.onClick })),
    { label: 'Vazgeç', cls: 'px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold' }
  ]);
}
function askConfirm(title, body, onYes) {
  showModal(title, body, [
    { label: 'Vazgeç', cls: 'px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold' },
    { label: 'Evet, Onayla', cls: 'px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold', onClick: onYes }
  ]);
}
