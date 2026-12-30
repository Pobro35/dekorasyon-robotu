/* ---------- 3D Oda Çizim Modülü (Three.js) ---------- */
let R3D = { inited: false };
function build3DTab() {
  const el = $('t-3d'); if (!el || el.dataset.built) return; el.dataset.built = '1';
  const chk = (id, l, fn = 'render3D()') =>
    `<label class="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer"><input id="${id}" type="checkbox" checked onchange="${fn}" class="accent-indigo-600"> ${l}</label>`;
  const chkCfg = (k, l, attr = '') =>
    `<label ${attr} class="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer"><input id="r3d-${k}" type="checkbox" onchange="set3D('${k}',this.checked)" class="accent-indigo-600"> ${l}</label>`;
  const numCfg = (k, l, min = 0, max = 1500) =>
    `<label class="block text-[11px] font-semibold text-slate-600">${l}<input id="r3d-${k}" type="number" min="${min}" max="${max}" onchange="set3D('${k}',+this.value)" class="mt-0.5 w-full border rounded-lg px-2 py-1 text-xs bg-white font-bold"></label>`;
  const grp = (title, body, open = false, extraAttr = '') =>
    `<details ${open ? 'open' : ''} ${extraAttr} class="group rounded-xl border bg-slate-50/80 overflow-hidden">
      <summary class="cursor-pointer select-none px-3 py-2 text-xs font-extrabold text-slate-800 bg-slate-100/80 hover:bg-slate-200/70 flex items-center justify-between">
        <span>${title}</span><span class="text-[10px] text-slate-400 transition group-open:rotate-180">▼</span>
      </summary>
      <div class="p-2.5 space-y-2 border-t bg-white">${body}</div>
    </details>`;

  el.innerHTML = `
  <div class="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
    <div>
      <h2 class="font-bold text-lg text-slate-900">3D Oda Görünümü</h2>
      <p class="text-[11px] text-slate-500">Fare/parmakla döndürün, yakınlaşın. Parçayı tutup sürükleyince duvara yapışır.</p>
    </div>
    <div class="flex flex-wrap items-center gap-1.5 text-xs font-bold">
      <select id="r3d-room" onchange="render3D();reset3DCam()" class="border rounded-lg px-2.5 py-1.5 bg-white text-slate-800">
        ${Object.entries(ROOMS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}
      </select>
      <button onclick="reset3DCam()" class="px-2.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800">Kamera Sıfırla</button>
      <button onclick="snap3D()" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white">PNG İndir</button>
    </div>
  </div>

  <!-- Solda Büyük 3D Sahne + Sağda Üstte Menü (Altta mevcut #side Özet durur) -->
  <div class="flex flex-col lg:flex-row gap-3 items-stretch">
    <!-- Sol: Geniş ve Yüksek 3D Sahne -->
    <div class="flex-1 min-w-0 flex flex-col gap-1.5">
      <div id="r3d-wrap" class="w-full rounded-2xl overflow-hidden border shadow-inner bg-slate-900" style="min-height:600px;height:74vh;max-height:840px;"></div>
      <div class="flex flex-wrap items-center justify-between gap-2 px-1">
        <div id="r3d-info" class="text-[11px] text-slate-500"></div>
        <div id="r3d-clear" class="text-xs font-bold text-indigo-700"></div>
      </div>
    </div>

    <!-- Sağ: Üstte Gruplanmış Ayarlar Menüsü -->
    <aside class="w-full lg:w-72 shrink-0 space-y-2 lg:max-h-[74vh] lg:overflow-y-auto pr-0.5">
      ${grp('Oda & Görünüm', `
        <div class="flex flex-wrap gap-3 pb-1 border-b">
          ${chk('r3d-walls', 'Duvar/Zemin')}
          ${chk('r3d-doors', 'Kapaklar')}
        </div>
        <div class="grid grid-cols-2 gap-2">
          ${numCfg('w', 'Oda eni (cm)', 150, 1500)}
          ${numCfg('d', 'Oda der. (cm)', 150, 1500)}
        </div>
        <label class="block text-[11px] font-semibold text-slate-600">Parke
          <select id="r3d-floor" onchange="set3D('floor',this.value)" class="mt-0.5 w-full border rounded-lg px-2 py-1 text-xs bg-white font-bold">
            ${Object.keys(PARKE).map(k => `<option>${k}</option>`).join('')}
          </select>
        </label>
        <div class="flex flex-wrap gap-3 pt-1">
          ${chkCfg('kapi', 'Kapı')}
          ${chkCfg('petek', 'Petek')}
          ${chkCfg('kahve', 'Kahve köşesi', 'data-r3d="mutfak"')}
        </div>
        <div class="grid grid-cols-2 gap-1.5 pt-1">
          <button onclick="turn3D()" class="px-2 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold">90° Döndür</button>
          <button onclick="set3D('pos',{})" class="px-2 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-[11px] font-bold">Yerleşimi Sıfırla</button>
        </div>
      `, true)}

      ${grp('Modül Detayı (Patlatma)', `
        <select id="r3d-mod" onchange="render3D();if(R3D.ex)camEx()" class="w-full border rounded-lg px-2 py-1.5 text-xs bg-white font-semibold"></select>
        <button id="r3d-exbtn" onclick="explode3D()" class="w-full px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold">Patlat</button>
        <div id="r3d-parts" class="text-[11px] overflow-x-auto"></div>
      `, false)}

      ${grp('Kapı, Balkon & Pencere', `
        <div class="space-y-2 pb-2 border-b">
          <label data-r3d="mutfak" class="block text-[11px] font-semibold text-slate-600">Mutfak kapı tipi
            <select id="r3d-kapiTip" onchange="set3D('kapiTip',this.value)" class="mt-0.5 w-full border rounded-lg px-2 py-1 text-xs bg-white font-bold">
              <option>Standart</option><option>Sürgülü</option>
            </select>
          </label>
          <div class="grid grid-cols-2 gap-2">
            ${numCfg('kw', 'Kapı eni', 50, 300)}
            ${numCfg('kh', 'Kapı boyu', 150, 270)}
          </div>
        </div>
        <div class="space-y-1.5 pb-2 border-b">
          ${chkCfg('balkon', 'Balkon / bahçe kapısı')}
          <div class="grid grid-cols-3 gap-1.5">
            ${numCfg('bkw', 'En', 60, 400)}
            ${numCfg('bkh', 'Boy', 150, 270)}
            <label class="block text-[11px] font-semibold text-slate-600">Duvar
              <select id="r3d-bwall" onchange="set3D('bwall',this.value)" class="mt-0.5 w-full border rounded-lg px-1 py-1 text-xs bg-white font-bold">
                ${['Arka', 'Sol', 'Sağ', 'Ön'].map(x => `<option>${x}</option>`).join('')}
              </select>
            </label>
          </div>
        </div>
        <div class="space-y-1.5">
          ${chkCfg('pencere', 'Pencere')}
          <div class="grid grid-cols-2 gap-1.5">
            ${numCfg('pw', 'En', 30, 500)}
            ${numCfg('ph', 'Boy', 30, 250)}
            ${numCfg('py', 'Yerden', 0, 500)}
            <label class="block text-[11px] font-semibold text-slate-600">Duvar
              <select id="r3d-pwall" onchange="set3D('pwall',this.value)" class="mt-0.5 w-full border rounded-lg px-1 py-1 text-xs bg-white font-bold">
                ${['Arka', 'Sol', 'Sağ', 'Ön'].map(x => `<option>${x}</option>`).join('')}
              </select>
            </label>
          </div>
        </div>
      `, false)}

      ${grp('Mutfak: Masa & Halı (Görsel)', `
        <div class="space-y-2 pb-2 border-b">
          ${chkCfg('masa', 'Yemek masası')}
          <div class="grid grid-cols-3 gap-1.5">
            ${numCfg('mw', 'En', 50, 300)}
            ${numCfg('md', 'Der.', 50, 300)}
            <label class="block text-[11px] font-semibold text-slate-600">Sandalye
              <select id="r3d-sandalye" onchange="set3D('sandalye',+this.value)" class="mt-0.5 w-full border rounded-lg px-1 py-1 text-xs bg-white font-bold">
                ${[0, 2, 4, 6].map(n => `<option>${n}</option>`).join('')}
              </select>
            </label>
          </div>
        </div>
        <div class="space-y-1.5">
          ${chkCfg('hali', 'Halı')}
          <div class="grid grid-cols-2 gap-1.5">
            ${numCfg('hw', 'En', 50, 500)}
            ${numCfg('hd', 'Boy', 50, 500)}
          </div>
        </div>
      `, false, 'data-r3d="mutfak"')}

      ${grp('Yatak Odası Eşyaları', `
        <div class="flex flex-wrap gap-3">
          ${chkCfg('gard', 'Gardırop')}
          ${chkCfg('yatak', 'Yatak')}
          ${chkCfg('komodin', 'Komodin')}
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          ${numCfg('yw', 'Yatak eni', 80, 250)}
          ${numCfg('yl', 'Yatak boyu', 150, 250)}
        </div>
      `, false, 'data-r3d="yatak"')}

      ${grp('Makyaj Masası (cm)', `
        <div class="grid grid-cols-2 gap-1.5">
          ${[['en', 'En'], ['boy', 'Boy'], ['der', 'Derinlik'], ['ayna-en', 'Ayna eni'], ['ayna-boy', 'Ayna boyu']].map(([k, l]) =>
            `<label class="block text-[11px] font-semibold text-slate-600">${l}<input id="r3d-mk-${k}" type="number" min="0" max="300" onchange="$('y-makyaj-${k}').value=this.value;recalc()" class="mt-0.5 w-full border rounded-lg px-2 py-1 text-xs bg-white font-bold"></label>`
          ).join('')}
        </div>
      `, false, 'data-r3d="yatak"')}

      ${grp('Banyo Ekipmanları', `
        <div class="flex flex-wrap gap-3">
          ${chkCfg('dus', 'Duşakabin')}
          ${chkCfg('klozet', 'Klozet')}
        </div>
      `, false, 'data-r3d="banyo"')}
    </aside>
  </div>`;
}
function size3D() {
  const w = $('r3d-wrap').clientWidth || 720, h = $('r3d-wrap').clientHeight || 540;
  R3D.renderer.setSize(w, h);
  R3D.camera.aspect = w / h;
  R3D.camera.updateProjectionMatrix();
}
function init3DEngine() {
  if (typeof THREE === 'undefined' || !THREE.OrbitControls) return false;
  if (R3D.inited) { size3D(); return true; }
  let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); } catch (_) { return false; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setClearColor(0x0f172a, 1); $('r3d-wrap').appendChild(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1.5, 1, 5000), controls = new THREE.OrbitControls(camera, renderer.domElement), group = new THREE.Group();
  controls.enableDamping = true; controls.maxPolarAngle = Math.PI / 2 - .02;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, .9), group);
  const dir = new THREE.DirectionalLight(0xffffff, .7); dir.position.set(260, 420, 320); scene.add(dir);
  R3D = { renderer, scene, camera, controls, group, inited: true };
  size3D(); reset3DCam(); bindDrag3D();
  (function loop() { requestAnimationFrame(loop); if (S.tab === '3d') { controls.update(); renderer.render(scene, camera); } })();
  window.addEventListener('resize', () => { if (S.tab === '3d') size3D(); });
  return true;
}
const PARKE = { 'Parke yok': null, 'Meşe': '#c9a46a', 'Ceviz': '#7b5a3c', 'Açık': '#e3cfa8', 'Gri': '#9ca3af' };
const cfg3D = () => ({ w: 500, d: 400, floor: 'Meşe', kapi: true, petek: true, kahve: true, bkw: 160, bkh: 220, bwall: 'Sağ', kapiTip: 'Standart', kw: 90, kh: 210, gard: true, yatak: true, yw: 160, yl: 200, komodin: true, dus: false, klozet: false, balkon: false, pencere: false, pw: 120, ph: 120, py: 100, pwall: 'Sağ', masa: false, hali: false, mw: 140, md: 80, sandalye: 4, hw: 200, hd: 140, pos: {}, ...LS.get('krl_3d', {}) });
function set3D(k, v) { const c = cfg3D(); c[k] = v; if (k === 'pwall') delete c.pos['oda:Pencere']; if (k === 'bwall') delete c.pos['oda:Balkon']; LS.set('krl_3d', c); render3D(); }
function save3D(g) { const c = cfg3D(); c.pos[g.userData.id] = { x: g.position.x, z: g.position.z, r: g.rotation.y }; LS.set('krl_3d', c); }
function fit3D(g) { // odanın içinde tut
  const { w, d, depth } = g.userData, c = Math.abs(Math.cos(g.rotation.y)), sn = Math.sin(g.rotation.y), W = R3D.W / 2, D = R3D.D / 2;
  const hx = (c * w + Math.abs(sn) * depth) / 2, cx = g.position.x + sn * depth / 2, hz = (c * depth + Math.abs(sn) * w) / 2, cz = g.position.z + Math.cos(g.rotation.y) * depth / 2;
  g.position.x += Math.max(-W + hx, Math.min(W - hx, cx)) - cx; g.position.z += Math.max(-D + hz, Math.min(D - hz, cz)) - cz;
}
function snapWall(g, px, pz) { // px,pz: parçanın istenen orta noktası
  const { depth } = g.userData, W = R3D.W / 2, D = R3D.D / 2;
  if (g.userData.free) { g.position.set(px - Math.sin(g.rotation.y) * depth / 2, 0, pz - Math.cos(g.rotation.y) * depth / 2); return fit3D(g); }
  const list = [[pz + D, 0, 'z-'], [px + W, Math.PI / 2, 'x-'], [W - px, -Math.PI / 2, 'x+'], [D - pz, Math.PI, 'z+']];
  const side = r => Math.abs(Math.sin(r)) > .5, cur = list.find(l => Math.abs(Math.sin((l[1] - g.rotation.y) / 2)) < .1);
  let best = list.slice().sort((a, b) => a[0] - b[0])[0];
  // köşede: dik duvar belirgin şekilde yakınsa ona dön
  if (cur) { const perp = list.filter(l => side(l[1]) !== side(cur[1])).sort((a, b) => a[0] - b[0])[0]; best = perp[0] < depth / 2 + 30 && perp[0] + 8 < cur[0] ? perp : cur[0] < depth / 2 + 30 ? cur : best; }
  const [dist, r, wall] = best;
  if (dist < depth / 2 + 30) { g.rotation.y = r; g.position.set(wall === 'x-' ? -W : wall === 'x+' ? W : px, 0, wall === 'z-' ? -D : wall === 'z+' ? D : pz); }
  else g.position.set(px - Math.sin(g.rotation.y) * depth / 2, 0, pz - Math.cos(g.rotation.y) * depth / 2);
  fit3D(g);
}
function item3D(id, def, w, depth) {
  const g = new THREE.Group(), p = cfg3D().pos[id] || def;
  g.userData = { id, w, d: depth, depth }; g.position.set(p.x, 0, p.z); g.rotation.y = p.r; R3D.group.add(g); fit3D(g); R3D.tgt = g; return g;
}
// Masa, sandalye, halı: yalnızca görsel; teklife ve kesime girmez
function dining3D(c) {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, +v || a));
  const free = (id, w, d) => { const g = item3D(id, { x: 0, z: -d / 2 + 40, r: 0 }, w, d); g.userData.free = true; return g; };
  if (c.hali) { const w = clamp(c.hw, 50, 500), d = clamp(c.hd, 50, 500); free('mutfak:Halı', w, d); r3dBox(w, .6, d, 0x9f4a3c, 0, .4, d / 2); r3dBox(w - 16, .2, d - 16, 0xd9b98f, 0, .85, d / 2); r3dBox(w - 34, .2, d - 34, 0x7c6a58, 0, 1.05, d / 2); }
  if (c.masa) {
    const w = clamp(c.mw, 50, 300), d = clamp(c.md, 50, 300), n = +c.sandalye, wood = 0x8a5a34;
    const gw = w + (n === 6 ? 70 : 0), gd = d + (n ? 70 : 0), mid = gd / 2;
    free('mutfak:Yemek masası', gw, gd);
    r3dBox(w, 4, d, wood, 0, 75, mid);
    [-1, 1].forEach(a => [-1, 1].forEach(b => r3dBox(6, 73, 6, wood, a * (w / 2 - 6), 36.5, mid + b * (d / 2 - 6))));
    const chair = (x, z, bx, bz) => { // bx,bz: sırtlığın yönü
      r3dBox(42, 5, 42, 0x475569, x, 45, z);
      [-1, 1].forEach(a => [-1, 1].forEach(b => r3dBox(4, 43, 4, 0x1f2937, x + a * 17, 21.5, z + b * 17)));
      r3dBox(bx ? 4 : 42, 45, bz ? 4 : 42, 0x475569, x + bx * 19, 70, z + bz * 19);
    };
    const xs = n >= 4 ? [-w / 4, w / 4] : n ? [0] : [];
    xs.forEach(x => [-1, 1].forEach(b => chair(x, mid + b * (d / 2 + 14), 0, b)));
    if (n === 6) [-1, 1].forEach(a => chair(a * (w / 2 + 14), mid, a, 0));
  }
  R3D.tgt = null;
}
function clear3D() { // masa takımının dört yanında kalan boşluk
  const el = $('r3d-clear'); if (!el) return;
  const t = R3D.group.children.find(g => g.userData.id === 'mutfak:Yemek masası'); if (!t) { el.textContent = ''; return; }
  R3D.group.updateMatrixWorld(true);
  const box = g => new THREE.Box3().setFromObject(g), a = box(t), others = R3D.group.children.filter(g => g.userData.id && g !== t && !g.userData.id.endsWith('Halı')).map(box).filter(b => b.min.y < 100);
  const gap = (ax, other, dir) => {
    let v = dir < 0 ? a.min[ax] + (ax === 'x' ? R3D.W : R3D.D) / 2 : (ax === 'x' ? R3D.W : R3D.D) / 2 - a.max[ax];
    others.forEach(b => { if (b.max[other] <= a.min[other] || b.min[other] >= a.max[other]) return; const g = dir < 0 ? a.min[ax] - b.max[ax] : b.min[ax] - a.max[ax]; const beyond = dir < 0 ? b.min[ax] < a.min[ax] : b.max[ax] > a.max[ax]; if (beyond) v = Math.min(v, g); });
    return Math.max(0, Math.round(v));
  };
  const l = [['Arka', gap('z', 'x', -1)], ['Ön', gap('z', 'x', 1)], ['Sol', gap('x', 'z', -1)], ['Sağ', gap('x', 'z', 1)]];
  el.textContent = 'Masa takımı çevresinde kalan: ' + l.map(([n, v]) => `${n} ${v} cm${v < 60 ? ' ⚠' : ''}`).join(' • ') + (l.some(x => x[1] < 60) ? ' (⚠ geçiş için dar: 60 cm altı)' : '');
}
function turn3D() { const g = R3D.group?.children.find(c => c.userData.id === R3D.sel); if (!g) return toast('Önce bir parçaya dokunun.'); g.rotation.y += Math.PI / 2; fit3D(g); save3D(g); clear3D(); }
function bindDrag3D() {
  const el = R3D.renderer.domElement, ray = new THREE.Raycaster(), plane = new THREE.Plane(), pt = new THREE.Vector3(); let drag = null;
  el.style.touchAction = 'none';
  const cast = e => { const r = el.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), R3D.camera); };
  $('r3d-wrap').addEventListener('pointerdown', e => {
    cast(e); const hit = ray.intersectObjects(R3D.group.children, true).find(h => h.object.isMesh); if (!hit) return;
    let g = hit.object; while (g && !g.userData.id) g = g.parent; if (!g) return;
    R3D.controls.enabled = false; e.stopPropagation(); el.setPointerCapture(e.pointerId); R3D.sel = g.userData.id;
    plane.set(new THREE.Vector3(0, 1, 0), -hit.point.y);
    const { depth } = g.userData;
    drag = { g, dx: g.position.x + Math.sin(g.rotation.y) * depth / 2 - hit.point.x, dz: g.position.z + Math.cos(g.rotation.y) * depth / 2 - hit.point.z, x: e.clientX, y: e.clientY, moved: false };
    $('r3d-info').textContent = 'Seçili parça: ' + g.userData.id.split(':').pop() + ' — sürükleyin; duvara yaklaşınca yapışır.';
  }, true);
  el.addEventListener('pointermove', e => { if (!drag) return; if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return; drag.moved = true; cast(e); if (ray.ray.intersectPlane(plane, pt)) snapWall(drag.g, pt.x + drag.dx, pt.z + drag.dz); clear3D(); });
  const end = () => { if (drag?.moved) save3D(drag.g); drag = null; R3D.controls.enabled = true; };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}
function room3D(c) { // zemin + içe bakan 4 duvar (kameraya yakın duvar kendiliğinden görünmez)
  const W = c.w, D = c.d, H = 280, plane = (w, h, mat, x, y, z, rx, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); R3D.group.add(m); };
  let map = null;
  if (PARKE[c.floor]) {
    const cv = document.createElement('canvas'), q = cv.getContext('2d'); cv.width = cv.height = 512;
    for (let i = 0; i < 8; i++) for (let j = -1; j < 3; j++) { const y = j * 256 + (i * 97) % 256; q.fillStyle = PARKE[c.floor]; q.fillRect(i * 64, y, 64, 256); q.fillStyle = `rgba(0,0,0,${((i * 5 + j * 3 + 9) % 5) * .03})`; q.fillRect(i * 64, y, 64, 256); q.strokeStyle = 'rgba(0,0,0,.35)'; q.strokeRect(i * 64, y, 64, 256); }
    map = new THREE.CanvasTexture(cv); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(W / 120, D / 240);
  }
  plane(W, D, new THREE.MeshStandardMaterial(map ? { map } : { color: 0x334155 }), 0, 0, 0, -Math.PI / 2, 0);
  if (!$('r3d-walls').checked) return;
  const wm = new THREE.MeshStandardMaterial({ color: 0x8792a5 });
  plane(W, H, wm, 0, H / 2, -D / 2, 0, 0); plane(W, H, wm, 0, H / 2, D / 2, 0, Math.PI); plane(D, H, wm, -W / 2, H / 2, 0, 0, Math.PI / 2); plane(D, H, wm, W / 2, H / 2, 0, 0, -Math.PI / 2);
}
function r3dRound(r, depth, color, x, y, z, o = {}) { // ön yüze bakan disk veya halka
  const geo = o.tube ? new THREE.TorusGeometry(r, o.tube, 12, 36) : new THREE.CylinderGeometry(r, r, depth, 36);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? .35, metalness: o.metal ?? .2, transparent: !!o.alpha, opacity: o.alpha ?? 1 }));
  if (!o.tube) m.rotation.x = Math.PI / 2; m.position.set(x, y, z); (R3D.tgt || R3D.group).add(m); return m;
}
function r3dBox(w, h, d, color, x, y, z, o = {}) {
  const geo = new THREE.BoxGeometry(Math.max(.1, w), Math.max(.1, h), Math.max(.1, d));
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? .55, metalness: o.metal ?? .05, transparent: !!o.alpha, opacity: o.alpha ?? 1, emissive: o.glow || 0 }));
  mesh.position.set(x, y, z);
  if (o.edge !== false) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x1e293b, transparent: true, opacity: .35 })));
  (R3D.tgt || R3D.group).add(mesh); return mesh;
}
function render3D() {
  build3DTab();
  if (!init3DEngine()) { $('r3d-info').textContent = '3D açılamadı: internet bağlantınızı ve tarayıcının WebGL desteğini kontrol edin.'; return; }
  R3D.group.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); R3D.group.clear(); R3D.tgt = null; $('r3d-clear').textContent = '';
  const c3 = cfg3D(); R3D.W = Math.max(150, c3.w); R3D.D = Math.max(150, c3.d);
  ['w', 'd', 'floor', 'mw', 'md', 'sandalye', 'hw', 'hd', 'pw', 'ph', 'py', 'pwall', 'kapiTip', 'kw', 'kh', 'bkw', 'bkh', 'bwall', 'yw', 'yl'].forEach(k => $('r3d-' + k).value = c3[k]); ['kapi', 'petek', 'kahve', 'masa', 'hali', 'balkon', 'pencere', 'gard', 'yatak', 'komodin', 'dus', 'klozet'].forEach(k => $('r3d-' + k).checked = c3[k]);
  ['en', 'boy', 'der', 'ayna-en', 'ayna-boy'].forEach(k => $('r3d-mk-' + k).value = $('y-makyaj-' + k)?.value || 0);
  const room = $('r3d-room').value, walls = $('r3d-walls').checked, doors = $('r3d-doors').checked && !R3D.ex;
  const hex = c => new THREE.Color(c).getHex(), st = Kapak.style(C.kapak || 'MDFLAM', $('f-renk')?.value), doorCol = hex(st.c), body = 0xe2e8f0, dark = 0x64748b;
  room3D(c3);
  const back = x => ({ x, z: -R3D.D / 2, r: 0 });
  if (c3.kapi) {
    const w = Math.max(50, Math.min(300, +c3.kw || 90)), h = Math.max(150, Math.min(270, +c3.kh || 210)), slide = room === 'mutfak' && c3.kapiTip === 'Sürgülü';
    item3D('oda:Kapı', { x: -R3D.W / 2, z: R3D.D / 4, r: Math.PI / 2 }, w, 8);
    if (slide) { r3dBox(w * 1.15, 5, 8, 0x475569, 0, h + 4, 5); r3dBox(w, h, 4, 0x8b5e34, w * .12, h / 2, 6); r3dBox(2.5, 50, 3, 0xe5e7eb, w * .12 - w / 2 + 8, h * .5, 10, { metal: .7 }); }
    else { r3dBox(w, h, 5, 0x8b5e34, 0, h / 2, 3); [h * .72, h * .27].forEach(y => r3dBox(w - 20, h * .38, 1, 0xa16207, 0, y, 6)); r3dBox(10, 3, 4, 0xe5e7eb, w / 2 - 13, h / 2, 8, { metal: .8 }); }
  }
  if (c3.petek) { item3D('oda:Petek', { x: R3D.W / 2, z: R3D.D / 4, r: -Math.PI / 2 }, 100, 12); for (let i = 0; i < 12; i++) r3dBox(6.5, 60, 8, 0xf8fafc, -45.7 + i * 8.3, 45, 7); r3dBox(100, 3, 10, 0xe2e8f0, 0, 76, 7); }
  const glass = { alpha: .45, rough: .05, metal: .3 };
  if (c3.balkon) {
    const w = Math.max(60, Math.min(400, +c3.bkw || 160)), h = Math.max(150, Math.min(270, +c3.bkh || 220)), W = R3D.W / 2, D = R3D.D / 2;
    const g = item3D('oda:Balkon', { Arka: { x: W / 2, z: -D, r: 0 }, Sol: { x: -W, z: -D / 2, r: Math.PI / 2 }, 'Sağ': { x: W, z: -D / 2, r: -Math.PI / 2 }, 'Ön': { x: 0, z: D, r: Math.PI } }[c3.bwall], w, 8);
    const n = w >= 120 ? 2 : 1, pw = w / n;
    for (let i = 0; i < n; i++) { const x = -w / 2 + pw * (i + .5); r3dBox(pw - 8, h - 20, 2, 0x93c5fd, x, h / 2, 3, glass); [-1, 1].forEach(a => r3dBox(7, h, 6, 0xf8fafc, x + a * (pw / 2 - 3.5), h / 2, 4)); [5, h - 5].forEach(y => r3dBox(pw - 12, 10, 6, 0xf8fafc, x, y, 4)); }
    r3dBox(3, 16, 5, 0x475569, n === 2 ? 8 : w / 2 - 12, h / 2, 9, { metal: .6 });
    // oda kapısıyla üst üste gelirse karşı duvara al
    const kapi = R3D.group.children.find(c => c.userData.id === 'oda:Kapı');
    if (kapi) { R3D.group.updateMatrixWorld(true); if (new THREE.Box3().setFromObject(g).intersectsBox(new THREE.Box3().setFromObject(kapi))) { const right = kapi.position.x > 0; g.position.set(right ? -W : W, 0, -D / 2); g.rotation.y = right ? Math.PI / 2 : -Math.PI / 2; fit3D(g); } }
  }
  if (c3.pencere) {
    const w = Math.max(30, Math.min(500, +c3.pw || 120)), h = Math.max(30, Math.min(250, +c3.ph || 120)), y = Math.max(0, +c3.py || 0), W = R3D.W / 2, D = R3D.D / 2;
    item3D('oda:Pencere', { Arka: { x: 0, z: -D, r: 0 }, Sol: { x: -W, z: 0, r: Math.PI / 2 }, 'Sağ': { x: W, z: D / 5, r: -Math.PI / 2 }, 'Ön': { x: 0, z: D, r: Math.PI } }[c3.pwall], w, 6);
    r3dBox(w, h, 2, 0x93c5fd, 0, y + h / 2, 2, glass);
    [y, y + h].forEach(v => r3dBox(w + 6, 6, 7, 0xf8fafc, 0, v, 4)); [-w / 2, 0, w / 2].forEach(x => r3dBox(5, h, 6, 0xf8fafc, x, y + h / 2, 4));
  }
  R3D.tgt = null;

  document.querySelectorAll('[data-r3d]').forEach(e => e.classList.toggle('hidden', e.dataset.r3d !== room));
  R3D.tgt = null;
  if (room === 'banyo') {
    if (c3.dus) { item3D('banyo:Duşakabin', { x: R3D.W / 2 - 45, z: -R3D.D / 2, r: 0 }, 90, 90); const gl = { alpha: .28, rough: .05, metal: .3 };
      r3dBox(90, 8, 90, 0xf8fafc, 0, 4, 45); r3dBox(90, 190, 1.5, 0x93c5fd, 0, 103, 89, gl); [-44, 44].forEach(x => { r3dBox(1.5, 190, 88, 0x93c5fd, x, 103, 45, gl); r3dBox(3, 192, 3, 0x9ca3af, x, 104, 88, { metal: .7 }); });
      r3dBox(2, 100, 2, 0x9ca3af, 0, 140, 3, { metal: .8 }); r3dRound(10, 3, 0x9ca3af, 0, 190, 10, { metal: .8 }); }
    if (c3.klozet) { item3D('banyo:Klozet', { x: -R3D.W / 2, z: -R3D.D / 4, r: Math.PI / 2 }, 40, 68);
      r3dBox(38, 38, 16, 0xf8fafc, 0, 60, 9); r3dBox(8, 2, 4, 0x9ca3af, 0, 80, 9, { metal: .8 }); r3dBox(26, 36, 34, 0xf1f5f9, 0, 18, 32);
      const bowl = r3dRound(19, 8, 0xf8fafc, 0, 40, 43); bowl.rotation.x = 0; bowl.scale.z = 1.3; const seat = r3dRound(14, 0, 0xcbd5e1, 0, 45, 45, { tube: 3 }); seat.rotation.x = Math.PI / 2; seat.scale.y = 1.3; }
  }
  if (room === 'yatak') {
    const yw = Math.max(80, +c3.yw || 160), yl = Math.max(150, +c3.yl || 200);
    if (c3.yatak || c3.komodin) item3D('yatak:Yatak', { x: 0, z: -R3D.D / 2, r: 0 }, c3.komodin ? yw + 118 : yw + 8, yl + 12);
    if (c3.yatak) {
      const lw = num('y-lam-en'), lh = num('y-lam-boy');
      if (lw && lh) { const col = new THREE.Color(Kapak.RENK[$('y-lam-renk')?.value] || '#c9a46a').getHex(); r3dBox(lw, lh, 1, col, 0, lh / 2, .5, { edge: false }); for (let x = -lw / 2 + 3; x < lw / 2; x += 6) r3dBox(2.5, lh, 1, col, x, lh / 2, 1.5); }
      r3dBox(yw + 8, 110, 10, 0x475569, 0, 55, 7); r3dBox(yw, 30, yl, 0x64748b, 0, 17, 12 + yl / 2); r3dBox(yw - 4, 20, yl - 4, 0xf8fafc, 0, 42, 12 + yl / 2);
      r3dBox(yw - 2, 4, yl * .6, 0x7c9cbf, 0, 53, 12 + yl * .7); [-1, 1].forEach(a => r3dBox(yw * .4, 10, 34, 0xffffff, a * yw * .24, 57, 34)); }
    if (c3.komodin) [-1, 1].forEach(a => { const cx = a * (yw / 2 + 34); r3dBox(50, 45, 40, 0xc9a46a, cx, 28, 21); [18, 38].forEach(y => { r3dBox(46, 18, 1, 0xd2b894, cx, y, 42); r3dBox(12, 2, 2, 0x475569, cx, y, 43); }); [-20, 20].forEach(x => r3dBox(4, 6, 4, 0x1f2937, cx + x, 3, 36)); });
  }
  R3D.tgt = null;
  if (room === 'tv') {
    const tvMods = activeMods('tv');
    const panel = tvMods.find(m => m.tvPanel), consoleMod = tvMods.find(m => m.tvConsole), lambriMod = tvMods.find(m => m.lam);
    const pw = panel ? num(panel.k+'-en') : 0, ph = panel ? num(panel.k+'-boy') : 0, pt = panel ? (num(panel.k+'-der') || 1.8) : 1.8;
    const cw = consoleMod ? num(consoleMod.k+'-en') : 0, ch = consoleMod ? num(consoleMod.k+'-boy') : 0, cd = consoleMod ? (num(consoleMod.k+'-der') || 40) : 40;
    const px = panel ? (parseFloat($(panel.k+'-x')?.value) || 0) : 0, py = panel ? (num(panel.k+'-y') || 90) : 90;
    const cx = consoleMod ? (parseFloat($(consoleMod.k+'-x')?.value) || 0) : 0, cy = consoleMod ? (num(consoleMod.k+'-y') || 10) : 10;
    if (pw && ph) { item3D('tv:MDF Taşıyıcı Pano', back(px), pw, pt); r3dBox(pw, ph, pt, doorCol, px, py + ph/2, pt/2); }
    if (cw && ch && cd) { item3D('tv:Bağımsız Alt Konsol', back(cx), cw, cd); r3dBox(cw, ch, cd, body, cx, cy + ch/2, cd/2); r3dBox(cw-.6, ch-.6, 2, doorCol, cx, cy + ch/2, cd+1); }
    const lw = lambriMod ? num(lambriMod.k+'-duv-en') : 0, lh = lambriMod ? num(lambriMod.k+'-duv-boy') : 0;
    if (lw > 0 && lh > 0) {
      item3D('tv:Bağımsız Lambri Paneli', back(0), lw, 1.2);
      r3dBox(lw, lh, 1.2, doorCol, 0, lh/2, .6);
      for (let gx = -lw/2 + 4; gx < lw/2; gx += 8) r3dBox(.8, lh, 1.4, 0x64748b, gx, lh/2, 1.3);
    }
    $('r3d-info').textContent = pw || cw || (lw && lh) ? 'TV MDF panosu, isteğe bağlı lambri paneli ve bağımsız alt konsol' : 'Bu bölümde henüz ölçü yok.';
    return;
  }

  const { lA, lB, uA, uB, isL, refH } = layout(room);
  if (!(lA.length + lB.length + uA.length + uB.length) && room !== 'yatak' && room !== 'banyo') { $('r3d-info').textContent = 'Bu bölümde henüz ölçü yok.'; return; }
  const kYan = lA.find(m => m.k === 'k-yan'), kUst = uA.find(m => m.k === 'k-ust');
  const upBase = room === 'banyo' ? Math.max(125, refH + 60) : room === 'kahve' ? (kYan && kUst ? Math.max(lA.find(m => m.k === 'k-alt')?.boy || 0, kYan.boy - kUst.boy) : (refH || 85) + 63) : ustKot();
  const len = l => l.reduce((a, m) => a + m.en, 0), lenA = len(lA), maxD = Math.max(60, ...lA.concat(lB).map(m => m.der || 0));
  const ox = isL ? R3D.W / 2 - lenA : -lenA / 2, oz = -R3D.D / 2, maxH = Math.max(240, ...lA.concat(lB).map(m => m.tot), ...uA.concat(uB).map(m => upBase + m.boy));
  let grp = null, gLen = 0;
  // Tek modül: (a = duvar boyunca başlangıç, y = alt kot). side=true ise L'nin B duvarı
  const mod = (m, a, y, side, up) => {
    const w = m.en, h = m.boy, d = m.der || (up ? 33 : 60);
    // u: modül içinde soldan, v: yukarı, f: arka duvardan öne
    let off = 0;
    if (grp) off = a - gLen / 2 + w / 2;
    else item3D(room + ':' + (m.name || m.k || 'Aspiratör dolabı'), m.mk ? { x: R3D.W / 2, z: -R3D.D / 4, r: -Math.PI / 2 } : side ? { x: R3D.W / 2, z: oz + a + w / 2, r: -Math.PI / 2 } : back(ox + a + w / 2), w, d);
    const box = (bw, bh, bd, col, u, v, f, o) => r3dBox(bw, bh, bd, col, u - w / 2 + off, v, f, o);
    const round = (r, t, col, u, v, f, o) => r3dRound(r, t, col, u - w / 2 + off, v, f, o);
    const steel = { metal: .25, rough: .35 }, flat = { edge: false, metal: .5, rough: .3 };
    if (m.fridge) { // Buzdolabı nişi: cihaz üzerinde 10 cm net pay, seçilebilir yan paneller
      const n = m.nis, pt = Math.max(.3, num(m.k + '-nis-panel') || 1.8), pd = Math.max(1, num(m.k + '-nis-der') || d);
      const nicheH = n + 10 + 2 * pt, fw = w - 4, split = n * .34;
      const sideChoice = document.getElementById(m.k + '-nis-yan')?.value || 'İkisi';
      const hasLeft = sideChoice === 'İkisi' || sideChoice === 'Sol';
      const hasRight = sideChoice === 'İkisi' || sideChoice === 'Sağ';
      const innerW = w - (hasLeft ? pt : 0) - (hasRight ? pt : 0);
      if (hasLeft) box(pt, nicheH, pd, body, pt / 2, nicheH / 2, pd / 2);
      if (hasRight) box(pt, nicheH, pd, body, w - pt / 2, nicheH / 2, pd / 2);
      box(innerW, pt, pd, body, (hasLeft ? pt : 0) + innerW / 2, pt / 2, pd / 2);
      box(innerW, pt, pd, body, (hasLeft ? pt : 0) + innerW / 2, nicheH - pt / 2, pd / 2);
      box(fw, n - 3, d - 8, 0x9ca3af, w / 2, n / 2 + 1.5, (d - 8) / 2, steel);
      box(fw, n - split - 2, 5, 0xd1d5db, w / 2, split + (n - split) / 2, d - 5.5, steel);
      box(fw, split - 5, 5, 0xd1d5db, w / 2, split / 2 + 2, d - 5.5, steel);
      box(2.2, (n - split) * .45, 3, 0x374151, w * .16, split + (n - split) * .35, d - 1, flat);
      box(fw * .55, 2.2, 3, 0x374151, w / 2, split - 9, d - 1, flat);
      box(w * .26, n * .17, 1, 0x111827, w * .66, n * .68, d - 2.6, { metal: .4 });
      box(w * .16, 3, 1, 0x38bdf8, w * .66, n * .73, d - 2, { edge: false, glow: 0x0ea5e9 });
      box(fw - 6, 3, d - 10, 0x1f2937, w / 2, 1.5, (d - 10) / 2);
      if (h > 0) box(w, h, d, body, w / 2, nicheH + h / 2, d / 2); return; }
    if (m.mk) { const pw = w / 4;
      box(w, 3, d, 0xc9a46a, w / 2, h - 1.5, d / 2); [1, w - 1].forEach(u => box(2, h - 3, d, body, u, (h - 3) / 2, d / 2));
      [pw / 2, w - pw / 2].forEach(u => { box(pw, 33, d - 2, body, u, h - 20, (d - 2) / 2); [h - 11, h - 27].forEach(v => { box(pw - 2, 14, 1.5, doorCol, u, v, d); box(9, 1.6, 2, 0x475569, u, v, d + 1.5); }); });
      const aw = num(m.k + '-ayna-en'), ab = num(m.k + '-ayna-boy'); if (aw && ab) { box(aw + 6, ab + 6, 2, 0x8a5a34, w / 2, h + 8 + ab / 2, 2); box(aw, ab, 1, 0xdbeafe, w / 2, h + 8 + ab / 2, 3.5, { metal: .8, rough: .05 }); }
      return; }
    if (m.mirror) { box(w, h, 2, 0xbae6fd, w / 2, y + h / 2, 1, { metal: .85, rough: .08 }); return; }
    if (m.dw) { // bulaşık makinesi: kontrol paneli, kulp, baza
      box(w - 2, h - 10, d - 4, 0xd1d5db, w / 2, y + 10 + (h - 10) / 2, (d - 4) / 2, steel);
      box(w - 2, 9, 2, 0x111827, w / 2, y + h - 5, d - 1, { metal: .4 });
      box(12, 4, .6, 0x38bdf8, w / 2, y + h - 5, d + .4, { edge: false, glow: 0x0ea5e9 });
      for (let i = 0; i < 4; i++) round(1.1, 1, 0xe5e7eb, w * .12 + i * 3.6, y + h - 5, d + .4);
      box(w * .7, 2.4, 3.5, 0x6b7280, w / 2, y + h - 15, d - .5, flat);
      box(w - 4, 9, d - 8, 0x1f2937, w / 2, y + 4.5, (d - 8) / 2); return; }
    if (m.wm) { // kabin + çamaşır / kurutma makinesi
      box(1.8, h, d, body, .9, h / 2, d / 2); box(1.8, h, d, body, w - .9, h / 2, d / 2); box(w, 1.8, d, body, w / 2, h - .9, d / 2);
      const mw = w - 5, mh = Math.min(85, h - 3), f = d - 5, r = Math.min(mw, mh) * .29;
      box(mw, mh - 2, f - 2, 0xf8fafc, w / 2, 2 + (mh - 2) / 2, (f - 2) / 2 + 1);
      box(mw - 1, mh * .17, 1.5, 0xe2e8f0, w / 2, mh * .89, f);
      box(mw * .3, mh * .09, .8, 0xcbd5e1, 2.5 + mw * .2, mh * .89, f + 1);
      round(mh * .045, 3, 0x9ca3af, w / 2 + mw * .08, mh * .89, f + 1.5, { metal: .8 });
      box(mw * .2, mh * .07, .8, 0x111827, w / 2 + mw * .32, mh * .89, f + 1);
      round(r, 1.5, m.kur ? 0x1f2937 : 0x1e3a5f, w / 2, mh * .43, f + .5, { metal: .5, rough: .1 });
      round(r, 0, m.kur ? 0x9ca3af : 0xd1d5db, w / 2, mh * .43, f + 1.5, { tube: r * .16, metal: .85 });
      round(r * .68, 1, m.kur ? 0x78350f : 0x7dd3fc, w / 2, mh * .43, f + 1.6, { alpha: .55, rough: .05 });
      box(3, r * .7, 2.5, 0x6b7280, w / 2 + r * 1.05, mh * .43, f + 2, flat);
      if (m.kur) for (let i = 0; i < 6; i++) box(mw * .3, .7, .6, 0x475569, w / 2 - mw * .22, 5 + i * 1.6, f, { edge: false });
      else box(10, 6, .8, 0xcbd5e1, w / 2 - mw * .34, 7, f);
      return; }
    const baza = m.ward ? wardCfg(m.k).baza : (room === 'vestiyer' && !up) || (room === 'mutfak' && !grp && !up && !m.notez) ? 10 : 0, ih = h - baza, iy = y + baza, di = m.ward && wardCfg(m.k).slide ? d - 10 : d;
    if (baza) box(w - 3.6, baza, d - 2, dark, w / 2, y + baza / 2, (d - 2) / 2);
    if (m.ank) {
      // Ankastre fırın: altındaki küçük aşağı açılır kapak + üstte fırın; ocak tezgâh seviyesindedir.
      box(w, ih, d, body, w / 2, iy + ih / 2, d / 2);
      const flapH = Math.max(8, m.altb || 17.3), ovenH = Math.max(35, m.firin || 57.6);
      box(w - 4, flapH - 1, 2, doorCol, w / 2, y + flapH / 2, d + 1);
      box(w - 4, ovenH, d - 7, 0x111827, w / 2, y + flapH + ovenH / 2, (d - 7) / 2 + 2, { metal: .45, rough: .25 });
      box(w - 10, ovenH * .72, 1.2, 0x334155, w / 2, y + flapH + ovenH * .48, d + 1, { metal: .35, rough: .18 });
      box(w - 8, 3, 1.5, 0x64748b, w / 2, y + flapH + ovenH * .9, d + 1.8, { metal: .7 });
      // Ocak, fırın kapağına değil tezgâh düzlemine oturur.
      box(w - 4, 1.2, d - 4, 0x171717, w / 2, y + h + 1, d / 2, { metal: .5, rough: .2 });
    } else if (!m.drawer && doors && m.kp > 0) {
      box(w, ih, d, body, w / 2, iy + ih / 2, d / 2);
      const kw = w / m.kp, o = m.glass ? { alpha: .6, rough: .15, metal: .2 } : {};
      for (let i = 0; doors && i < m.kp; i++) box(kw - .5, ih - .5, 2, m.glass ? 0x7dd3fc : doorCol, kw * (i + .5), iy + ih / 2, d + 1, o);
    } else if (doors && m.drawer) {
      box(w, h - 10, d, body, w / 2, y + 10 + (h - 10) / 2, d / 2);
      const dh = (h - 10) / m.dn; for (let i = 0; i < m.dn; i++) box(w - .6, dh - .6, 2, doorCol, w / 2, y + 10 + dh * (i + .5), d + 1);
    } else {
      // Açık gövde: yanlar, tabla, arkalık, raflar
      box(1.8, h, d, body, .9, y + h / 2, d / 2); box(1.8, h, d, body, w - .9, y + h / 2, d / 2);
      if (!up && (room === 'mutfak' || room === 'banyo' || room === 'kahve') && !m.tall) [5, d - 5].forEach(f => box(w - 3.6, 1.8, 10, 0xc9b38a, w / 2, y + h - .9, f));
      else box(w - 3.6, 1.8, d, body, w / 2, y + h - .9, d / 2);
      box(w - 3.6, 1.8, d, body, w / 2, iy + .9, d / 2);
      if (m.sink) {
        const shape = new THREE.Shape(); shape.moveTo(-w/2, -h/2); shape.lineTo(w/2, -h/2); shape.lineTo(w/2, h/2); shape.lineTo(-w/2, h/2); shape.closePath();
        [1,2,3].forEach(i => { const dia = num(m.k + `-delik-${i}-cap`), hx = num(m.k + `-delik-${i}-x`), hy = num(m.k + `-delik-${i}-y`); if (dia > 0 && hx >= dia/2 && hx <= w-dia/2 && hy >= dia/2 && hy <= h-dia/2) { const hole = new THREE.Path(); hole.absarc(hx-w/2, hy-h/2, dia/2, 0, Math.PI*2, true); shape.holes.push(hole); } });
        const geo = new THREE.ShapeGeometry(shape), mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xcbd5e1, side: THREE.DoubleSide })); mesh.position.set(off, y + h/2, .4); (R3D.tgt || R3D.group).add(mesh);
      } else box(w, ih, .8, 0xcbd5e1, w / 2, iy + ih / 2, .4);
      const shelf = (v, u = w / 2, sw = w - 3.6) => box(sw, 1.8, di - 2, 0xc9b38a, u, v, (di - 2) / 2);
      const rail = (v, u, sw) => box(sw, 2, 2, 0x475569, u, v, di / 2, { metal: .7 });
      if (m.ward || (room === 'vestiyer' && !up)) {
        const c = m.ward ? wardCfg(m.k) : null, n = c ? c.n : m.dikme + 1, bw = (w - 3.6) / n, sy = y + h - 1.8 - 40;
        for (let i = 0; i < n; i++) {
          const u = 1.8 + bw * (i + .5);
          if (i) box(1.8, ih - 3.6, di - 2, body, 1.8 + bw * i, iy + ih / 2, (di - 2) / 2);
          shelf(sy, u, bw);
          if (!c) { shelf(iy + 32.7, u, bw); shelf(iy + 64.5, u, bw); rail(sy - 7, u, bw); }
          else if (i === 0 || i === n - 1) { rail(sy - 11, u, bw); for (let j = 0; j < c.ca; j++) box(bw - 1, c.ch - 1, di - 4, doorCol, u, iy + 1.8 + c.ch * (j + .5), (di - 4) / 2); }
          else for (let j = 1; j <= c.ra; j++) shelf(iy + 1.8 + (sy - iy - 1.8) * j / (c.ra + 1), u, bw);
        }
      } else for (let i = 1; i <= m.ra; i++) shelf(y + h * i / (m.ra + 1));
    }
    if (m.k === 'k-alt') { const L = kahveLambri(); if (L) { box(w, L.boy, 1.2, hex(L.color), w / 2, h + L.boy / 2, .6, { edge: false }); for (let c = 3; c < w; c += 6) box(2.5, L.boy, .8, hex(L.color), c, h + L.boy / 2, 1.6); } }
    if (m.glass && (room === 'kahve' || grp)) for (let i = 0; i <= m.ra; i++) box(w - 6, 1, 1.5, 0xfacc15, w / 2, y + h * (i + 1) / (m.ra + 1) - 3, d - 4, { glow: 0xeab308, edge: false });
    if (up && typeof m.k === 'string' && m.k.startsWith('m-ust')) {
      // Dekoratif kuşak, üst dolap alt tablasının altına gizli/içten bağlantı görünümüyle oturur.
      box(w, 5, 5, doorCol, w / 2, y - 2.5, d - 3);
    }
  };

  const list = modList3D(room), pick = $('r3d-mod'), prevKey = pick.value, tapped = list.find(u => R3D.sel === room + ':' + u.m.name);
  pick.innerHTML = list.map(u => `<option value="${u.key}">${esc(ROOMS[u.r][0])} • ${esc(u.m.name)} (${u.m.en} cm)</option>`).join('');
  const cur = (tapped && tapped.key !== R3D.lastTap ? tapped : list.find(u => u.key === prevKey)) || list[0]; R3D.lastTap = tapped?.key; if (cur) pick.value = cur.key;
  $('r3d-exbtn').textContent = R3D.ex ? 'Odaya dön' : 'Patlat'; $('r3d-parts').innerHTML = '';
  if (R3D.ex && cur) {
    R3D.group.clear(); $('r3d-clear').textContent = '';
    const m = cur.m, w = m.en, h = m.boy, d = m.der || 33, t = C.panel, lift0 = 30, col = m.glass ? 0x7dd3fc : doorCol;
    grp = new THREE.Group(); R3D.group.add(grp); R3D.tgt = grp; gLen = w; R3D.exBox = { w: w * 1.4, h: h * 1.3, d };
    mod(m, 0, 0, false, false);
    const cy = h / 2, cz = d / 2;
    grp.children.forEach(o => { o.position.x *= 1.35; o.position.y = cy + (o.position.y - cy) * 1.25; o.position.z = cz + (o.position.z - cz) * 1.4; });
    if (m.drawer) for (let i = 0; i < m.dn; i++) { const dh = (h - 10) / m.dn, y = cy + (10 + dh * (i + .5) - cy) * 1.25; r3dBox(w - 1, dh - 1, 2, doorCol, 0, y, d + 45); r3dBox(w - 2 * t - 3, Math.max(5, dh - 8), d - 8, 0xc9b38a, 0, y, d + 14, { alpha: .75 }); }
    else for (let i = 0; $('r3d-doors').checked && i < m.kp; i++) { const kw = w / m.kp, bz = m.ward ? wardCfg(m.k).baza : cur.r === 'vestiyer' ? 10 : 0; r3dBox(kw - .5, h - bz - .5, 2, col, (-w / 2 + kw * (i + .5)) * 1.35, cy + bz / 2, d + Math.max(35, w * .3), { alpha: .3 }); }
    grp.position.y = lift0; R3D.group.children.filter(o => o !== grp).forEach(o => o.position.y += lift0); R3D.tgt = null; grp = null;
    const n = m.ward ? wardCfg(m.k).n : (m.dikme || 0) + 1, bay = (w - 2 * t - (n - 1) * t) / n, baza = m.ward ? wardCfg(m.k).baza : cur.r === 'vestiyer' ? 10 : 0, ic = h - baza - 2 * t, top = lift0 + cy + h * .625;
    label3D(`Dış: ${f3(w)} × ${f3(h)} × ${f3(d)} cm`, 0, top + h * .2, cz, '#ffffff');
    label3D(`İç en ${f3(w - 2 * t)}${n > 1 ? ` • bölme ${f3(bay)}` : ''}`, 0, top + h * .09, cz);
    label3D(`İç yükseklik ${f3(ic)}`, -w * .7 - 25, lift0 + cy, d);
    label3D(`Derinlik ${f3(d)}`, w * .7 + 25, lift0 + 12, cz);
    if (m.ward) { const c = wardCfg(m.k); label3D(`Üst bölüm ${c.ust}`, w * .7 + 25, lift0 + h, d); if (n > 2) label3D(`Orta raf arası ${f3((ic - c.ust - t - c.ra * t) / (c.ra + 1))}`, 0, lift0 + cy, d + 20); if (c.ca) label3D(`Çekmece ${c.ch}`, -w * .7 - 25, lift0 + 30, d); }
    else if (cur.r === 'vestiyer') label3D('Alt raflar 30 • üst bölüm 40', 0, lift0 + cy, d + 20);
    else if (m.drawer) label3D(`${m.dn} çekmece • ön ${f3((h - 10) / m.dn)}`, 0, lift0 + cy, d + 60);
    else if (m.ra > 0) label3D(`${m.ra} raf • aralık ${f3((ic - m.ra * t) / (m.ra + 1))}`, 0, lift0 + cy, d + 8);
    const sec = ROOMS[cur.r][0], parts = S.calc.parts.filter(q => q.sec === sec && q.mod === (m.drawer ? 'Çekmece' : m.name));
    $('r3d-parts').innerHTML = parts.length ? `<table class="w-full border rounded"><thead class="bg-slate-900 text-white"><tr><th class="text-left p-1.5">Parça</th><th>En</th><th>Boy</th><th>Adet</th></tr></thead><tbody class="divide-y">${parts.map(q => `<tr class="text-center"><td class="text-left p-1.5 font-semibold">${esc(q.part)}</td><td>${q.en}</td><td>${q.boy}</td><td class="font-bold">${q.adet}</td></tr>`).join('')}</tbody></table>` : '';
    $('r3d-info').textContent = `${sec} • ${m.name} • patlatılmış görünüm`;
    return;
  }
  const tez = hex(TCOL[$('cfg-tez')?.value] || '#d6d3d1');
  const lift = m => room === 'banyo' && !m.wm ? 15 : room === 'mutfak' ? 10 : 0;
  // Üst dolaplar: cephe çizimindeki gibi buzdolabı ve aspiratör alanını atla
  const upper = (lo, up, start, side) => {
    const iv = []; let x = 0;
    lo.forEach(m => { if (room !== 'kahve' && (m.fridge || m.boy > 140 || m.ank)) { const w = m.uc ? Math.max(m.en, m.uc.en) : m.en, s = x + m.en / 2 - w / 2; iv.push([s, s + w]); } if (m.ank && m.uc) mod({ en: m.uc.en, boy: m.uc.boy, der: 33, kp: m.uc.kp, ra: 0 }, start + x + m.en / 2 - m.uc.en / 2, upBase + Math.max(0, ...up.map(u => u.boy)) - m.uc.boy, side, true); x += m.en; });
    x = room === 'banyo' && lo[0] ? Math.max(0, lo[0].en / 2 - len(up) / 2) : 0;
    up.forEach(m => { let moved = true; while (moved) { moved = false; for (const [a, b] of iv) if (x < b - .01 && x + m.en > a + .01) { x = b; moved = true; } } mod(m, start + x, upBase, side, true); x += m.en; });
  };
  const lower = (lo, start, side) => { let a = start; lo.forEach(m => { mod(m, a, lift(m), side, false); if (room === 'mutfak' && !m.notez) { const d = Math.max(...lo.filter(u => !u.notez).map(u => u.der || 60)) + 5; r3dBox(m.en, 3, d, tez, 0, lift(m) + m.boy + 1.5, d / 2); } a += m.en; }); };
  lower(lA, 0, false); upper(lA, uA, 0, false);
  if (isL) { lower(lB, maxD, true); upper(lB, uB, maxD, true); }
  if (room === 'yatak' && c3.gard) {
    const std = !(num('g-ana-en') > 0), keys = ['g-ana-en', 'g-ana-boy', 'g-ana-der'], old = keys.map(k => $(k).value);
    if (std) [250, 240, 70].forEach((v, i) => $(keys[i]).value = v);
    const G = layout('gardirop');
    if (G.lA.length) { gLen = len(G.lA); grp = item3D('yatak:Gardırop', { x: -R3D.W / 2, z: -R3D.D / 2 + gLen / 2 + 5, r: Math.PI / 2 }, gLen, Math.max(...G.lA.map(m => m.der || 70))); let a = 0; G.lA.forEach(m => { mod(m, a, 0, false, false); a += m.en; }); grp = null; }
    if (std) keys.forEach((k, i) => $(k).value = old[i]);
  }
  if (c3.kahve && room === 'mutfak') {
    const k = layout('kahve');
    if (k.lA.length) {
      gLen = len(k.lA); const gap = isL ? ox + R3D.W / 2 : (R3D.W - lenA) / 2;
      const def = gap >= gLen ? back(ox - gLen / 2) : { x: -R3D.W / 2, z: -R3D.D / 2 + maxD + 5 + gLen / 2, r: Math.PI / 2 };
      grp = item3D('mutfak:Kahve köşesi', def, gLen, Math.max(...k.lA.map(m => m.der || 50))); let a = 0;
      const top = k.lA.find(m => m.k === 'k-yan'), ust = k.uA[0], alt = k.lA[0];
      k.lA.forEach(m => { mod(m, a, 0, false, false); a += m.en; });
      if (ust) mod(ust, 0, top ? Math.max(alt.boy, top.boy - ust.boy) : alt.boy + 63, false, true);
      grp = null;
    } else $('r3d-info').dataset.k = '1';
  }
  R3D.tgt = null;
  if (room === 'mutfak') dining3D(c3);
  clear3D();
  $('r3d-info').textContent = `${c3.kahve && room === 'mutfak' && !layout('kahve').lA.length ? 'Kahve köşesi için Kahve Köşesi sekmesinde ölçü girin. • ' : ''}${ROOMS[room][0]} • A duvarı: ${lenA.toFixed(1)} cm${isL ? ' • B duvarı: ' + len(lB).toFixed(1) + ' cm' : ''}`;
}
// ---- Patlatılmış modül görünümü ----
function modList3D(room) {
  const rooms = [room]; if (room === 'yatak') rooms.push('gardirop'); if (room === 'mutfak') rooms.push('kahve');
  return rooms.filter(r => r !== 'tv').flatMap(r => { const L = layout(r); return L.lA.concat(L.lB, L.uA, L.uB).filter(m => !m.fridge && !m.dw && !m.mirror).map(m => {
    if (m.ank) { m.firin = num(m.k + '-firin') || 57.6; m.altb = num(m.k + '-altb') || 17.3; m.ust = num(m.k + '-ust') || 8.2; }
    return { r, m, key: r + '|' + m.k };
  }); });
}
function explode3D() { R3D.ex = !R3D.ex; render3D(); R3D.ex ? camEx() : reset3DCam(); }
function camEx() { const b = R3D.exBox; if (!b) return; const s = Math.max(b.w, b.h); R3D.camera.position.set(s * .9, b.h / 2 + 60 + s * .35, s * 1.9 + b.d); R3D.controls.target.set(0, b.h / 2 + 30, b.d / 2); R3D.controls.update(); }
function label3D(text, x, y, z, color = '#fbbf24') {
  const cv = document.createElement('canvas'), q = cv.getContext('2d'); cv.width = 512; cv.height = 80;
  q.font = 'bold 40px sans-serif'; const w = q.measureText(text).width + 30; q.fillStyle = 'rgba(15,23,42,.88)'; q.fillRect(256 - w / 2, 8, w, 64); q.fillStyle = color; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, 256, 41);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false }));
  const k = Math.max(.7, (R3D.exBox?.h || 100) / 130); sp.scale.set(64 * k, 10 * k, 1); sp.position.set(x, y, z); sp.renderOrder = 9; R3D.group.add(sp);
}
const f3 = v => +v.toFixed(1);
function reset3DCam() { if (!R3D.inited) return; R3D.camera.position.set(0, 330, (R3D.D || 400) / 2 + 430); R3D.controls.target.set(0, 90, 0); R3D.controls.update(); }
function snap3D() { if (!R3D.inited) return; R3D.renderer.render(R3D.scene, R3D.camera); const a = document.createElement('a'); a.href = R3D.renderer.domElement.toDataURL('image/png'); a.download = '3d-oda-' + $('r3d-room').value + '.png'; a.click(); }
