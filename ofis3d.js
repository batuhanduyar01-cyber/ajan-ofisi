// 3D ofis: ekipler oda, çalışanlar masa. Yalnızca bir şey değişince çizer.
import * as T from './vendor/three.module.js';
import { OrbitControls } from './vendor/OrbitControls.js';

const ODA_G = 7.4, ARA = 0.7, MASA_D = 3.1;
const TEN = ['#f3c9a4', '#d9a071', '#a86f48', '#f0bd95', '#7d4f33'], SAC = ['#2b211d', '#6b4027', '#c99a4b', '#17181c', '#8d3b25'];
const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function kur(kap, etiketKap, sec) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  kap.append(r.domElement);
  const sahne = new T.Scene(), kamera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 200), kontrol = new OrbitControls(kamera, r.domElement);
  Object.assign(kontrol, { enableDamping: false, maxPolarAngle: 1.25, minPolarAngle: 0.35, minZoom: 0.6, maxZoom: 4 });
  sahne.add(new T.HemisphereLight('#ffffff', '#b9c4b8', 2.1));
  const gunes = new T.DirectionalLight('#fff1da', 2.3); gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048); gunes.shadow.bias = -0.0006; gunes.shadow.normalBias = 0.03; sahne.add(gunes, gunes.target);
  const mat = new Map();
  const m = (renk, ek) => { const k = renk + JSON.stringify(ek ?? ''); if (!mat.has(k)) mat.set(k, new T.MeshStandardMaterial({ color: renk, roughness: 0.8, ...ek })); return mat.get(k); };
  const kutu = (g, y, d, renk, x, yy, z, ust, ek) => { const o = new T.Mesh(new T.BoxGeometry(g, y, d), m(renk, ek)); o.position.set(x, yy, z); o.castShadow = !ek?.transparent; o.receiveShadow = true; ust.add(o); return o; };
  const sekil = (geo, malzeme, x, y, z, ust) => { const o = new T.Mesh(geo, malzeme); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; ust.add(o); return o; };

  let ofis = null, imza = '', kisiler = new Map(), odalar = [], sinir = { g: 10, d: 10 }, kirli = true;

  function insan(renk, n, hazir) {
    const g = new T.Group(), gri = !hazir;
    const ust = m(gri ? '#c3cbc6' : renk), ten = m(gri ? '#dde2de' : TEN[n % TEN.length]), sac = m(gri ? '#b3bcb7' : SAC[(n * 3 + 1) % SAC.length]);
    sekil(new T.CapsuleGeometry(0.3, 0.42, 6, 16), ust, 0, 1.02, 0, g);
    const bas = new T.Group(); bas.position.y = 1.75; g.add(bas);
    sekil(new T.SphereGeometry(0.31, 24, 18), ten, 0, 0, 0, bas);
    const s = sekil(new T.SphereGeometry(0.34, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), sac, 0, 0.04, -0.03, bas); s.rotation.x = -0.32;
    if (n % 3 === 1) sekil(new T.SphereGeometry(0.15, 14, 12), sac, 0, 0.4, -0.12, bas);
    if (n % 3 === 2) sekil(new T.CapsuleGeometry(0.2, 0.3, 4, 12), sac, 0, -0.14, -0.2, bas);
    for (const x of [-0.11, 0.11]) sekil(new T.SphereGeometry(0.036, 10, 8), m(gri ? '#97a29c' : '#22201f'), x, 0.0, 0.29, bas);
    const kol = [-1, 1].map((y) => { const k = new T.Group(); k.position.set(0.33 * y, 1.22, 0.04); k.rotation.x = -1.12; const c = sekil(new T.CapsuleGeometry(0.09, 0.46, 4, 10), ust, 0, -0.27, 0, k); c.rotation.z = -0.12 * y; sekil(new T.SphereGeometry(0.1, 12, 10), ten, -0.05 * y, -0.57, 0, k); g.add(k); return k; });
    return { g, bas, kol };
  }
  function masa(x, z, renk, n, hazir, id, ust) {
    const g = new T.Group(); g.position.set(x, 0, z); ust.add(g);
    kutu(2.3, 0.1, 1.05, hazir ? '#d9ab6c' : '#d8d5cb', 0, 0.98, 0.75, g);
    for (const a of [-1.05, 1.05]) kutu(0.08, 0.93, 0.9, '#3a4743', a, 0.465, 0.75, g);
    kutu(0.72, 0.1, 0.7, '#3a4743', 0, 0.55, -0.12, g); kutu(0.72, 0.75, 0.1, '#3a4743', 0, 0.98, -0.48, g); kutu(0.1, 0.5, 0.1, '#3a4743', 0, 0.27, -0.12, g);
    kutu(0.72, 0.03, 0.46, '#5d6a66', 0, 1.045, 0.72, g);
    const kapak = kutu(0.72, 0.46, 0.03, '#5d6a66', 0, 1.27, 1.0, g); kapak.rotation.x = 0.22;
    const ekran = new T.Mesh(new T.PlaneGeometry(0.64, 0.38), new T.MeshStandardMaterial({ color: '#26302d', emissive: '#9fe0cf', emissiveIntensity: 0 })); ekran.position.set(0, 1.27, 0.98); ekran.rotation.set(-0.22, Math.PI, 0, 'YXZ'); g.add(ekran);
    if (hazir) { sekil(new T.CylinderGeometry(0.08, 0.07, 0.17, 14), m(renk), 0.8, 1.12, 0.6, g); kutu(0.36, 0.05, 0.48, '#fbfcfa', -0.78, 1.055, 0.75, g); }
    const k = insan(renk, n, hazir); k.g.position.set(0, 0, -0.05); g.add(k.g);
    const halka = new T.Mesh(new T.RingGeometry(1.42, 1.52, 48), new T.MeshBasicMaterial({ color: '#1f5c50' })); halka.rotation.x = -Math.PI / 2; halka.position.set(0, 0.075, 0.35); halka.visible = false; g.add(halka);
    const alan = new T.Mesh(new T.BoxGeometry(2.4, 2.2, 2.2), new T.MeshBasicMaterial({ visible: false })); alan.position.set(0, 1.1, 0.35); alan.userData.id = id; g.add(alan);
    return { ...k, ekran, halka, alan, durum: 'bosta', basla: 0, konum: () => g.localToWorld(new T.Vector3(0, 2.4, 0)) };
  }
  function bitki(x, z, ust, b = 1) {
    sekil(new T.CylinderGeometry(0.28 * b, 0.21 * b, 0.45 * b, 18), m('#b5674a'), x, 0.28 * b, z, ust);
    for (let i = 0; i < 6; i++) { const y = sekil(new T.SphereGeometry(0.2 * b, 10, 8), m(i % 2 ? '#4f8060' : '#3d6b52'), x + Math.cos(i * 1.05) * 0.16 * b, (0.85 + (i % 3) * 0.2) * b, z + Math.sin(i * 1.05) * 0.16 * b, ust); y.scale.set(0.55, 1.55, 0.55); y.rotation.set(Math.sin(i) * 0.4, 0, -Math.cos(i * 1.05) * 0.45); }
  }
  function oda(x, z, g, d, renk, ust) {
    const o = new T.Group(); o.position.set(x, 0, z); ust.add(o);
    kutu(g, 0.06, d, '#e6cfa6', 0, 0.03, 0, o); kutu(g - 1, 0.02, d - 1, new T.Color(renk).lerp(new T.Color('#f3efe4'), 0.72).getStyle(), 0, 0.062, 0, o);
    const cam = { transparent: true, opacity: 0.26, roughness: 0.1 };
    // Arka ve sol duvar yüksek; kameraya bakan yüzler alçak kalır.
    kutu(g, 2.5, 0.12, '#f6f4ec', 0, 1.25, -d / 2, o); kutu(g, 0.28, 0.13, renk, 0, 2.36, -d / 2 + 0.005, o);
    kutu(0.07, 1.9, d, '#bcd6d2', -g / 2, 0.95, 0, o, cam); kutu(0.1, 0.08, d, '#3a4743', -g / 2, 1.94, 0, o);
    kutu(0.1, 0.5, d, '#f6f4ec', g / 2, 0.25, 0, o); kutu(g * 0.36, 0.5, 0.1, '#f6f4ec', -g * 0.32, 0.25, d / 2, o); kutu(g * 0.36, 0.5, 0.1, '#f6f4ec', g * 0.32, 0.25, d / 2, o);
    return o;
  }
  function insaEt(v) {
    if (ofis) { sahne.remove(ofis); ofis.traverse((o) => { o.geometry?.dispose(); if (o.material && ![...mat.values()].includes(o.material)) o.material.dispose(); }); }
    ofis = new T.Group(); sahne.add(ofis); kisiler = new Map(); odalar = []; etiketKap.replaceChildren();
    const liste = [{ ad: v.ofis.mudur, renk: '#23302d', uye: [{ id: 'mudur', ad: v.ofis.mudur, hazir: true, no: 4 }], mudur: true }, ...v.ekipler.map((e) => ({ ...e, uye: v.calisanlar.filter((c) => c.ekip === e.id) })).filter((e) => e.uye.length)];
    const sutun = liste.length <= 3 ? liste.length : liste.length <= 9 ? 3 : 4;
    const satirlar = []; for (let i = 0; i < liste.length; i += sutun) satirlar.push(liste.slice(i, i + sutun));
    const derin = satirlar.map((s) => Math.max(...s.map((e) => Math.ceil(e.uye.length / 2))) * MASA_D + 2);
    const G = sutun * (ODA_G + ARA) + ARA, D = derin.reduce((a, b) => a + b + ARA, ARA); sinir = { g: G, d: D };
    kutu(G + 0.6, 0.3, D + 0.6, '#cbb58c', 0, -0.15, 0, ofis);
    let z = -D / 2 + ARA, n = 0;
    satirlar.forEach((s, i) => {
      const d = derin[i];
      for (let j = 0; j < sutun; j++) {
        const x = -G / 2 + ARA + ODA_G / 2 + j * (ODA_G + ARA), e = s[j];
        if (!e) { // Boş köşe: dinlenme alanı
          const a = new T.Group(); a.position.set(x, 0, z + d / 2); ofis.add(a);
          if (j === s.length) { const h = sekil(new T.CylinderGeometry(2.2, 2.2, 0.03, 48), m('#8fb0a4'), 0, 0.03, 0.2, a); h.castShadow = false; kutu(3, 0.45, 0.95, '#d9583b', 0, 0.35, -1.1, a); kutu(3, 0.65, 0.25, '#c34a30', 0, 0.8, -1.5, a); kutu(0.25, 0.65, 0.95, '#c34a30', -1.55, 0.5, -1.1, a); kutu(0.25, 0.65, 0.95, '#c34a30', 1.55, 0.5, -1.1, a); sekil(new T.CylinderGeometry(0.65, 0.65, 0.08, 28), m('#d9ab6c'), 0, 0.5, 0.5, a); sekil(new T.CylinderGeometry(0.08, 0.3, 0.48, 14), m('#3a4743'), 0, 0.24, 0.5, a); }
          bitki(2.6, -1.4, a, 1.35); continue;
        }
        const o = oda(x, z + d / 2, ODA_G, d, e.renk, ofis);
        bitki(ODA_G / 2 - 0.6, -d / 2 + 0.65, o);
        if (e.mudur) { kutu(1.7, 1.5, 0.35, '#9a6b42', -2.3, 0.8, -d / 2 + 0.3, o); for (let k = 0; k < 8; k++) kutu(0.13, 0.42, 0.25, ['#d9583b', '#2f7f79', '#4c62b8', '#c98a1b'][k % 4], -2.95 + k * 0.18, 1.76, -d / 2 + 0.3, o); }
        e.uye.forEach((c, k) => {
          const tek = e.uye.length % 2 && k === e.uye.length - 1;
          const p = masa(tek ? 0 : k % 2 ? 1.72 : -1.72, -d / 2 + 1.75 + Math.floor(k / 2) * MASA_D, e.renk, c.no ?? n, c.hazir, c.id, o); n++;
          const et = document.createElement('button'); et.type = 'button'; et.tabIndex = -1; et.append(document.createElement('i'), document.createElement('span'), document.createElement('small'));
          et.style.setProperty('--renk', e.renk); et.onclick = () => sec(c.id === 'mudur' ? 'otomatik' : c.id); etiketKap.append(et); p.et = et; kisiler.set(c.id, p);
        });
        if (!e.mudur) { const t = document.createElement('div'); t.className = 'oda'; t.textContent = e.ad; t.style.setProperty('--renk', e.renk); etiketKap.append(t); odalar.push({ t, k: new T.Vector3(x - ODA_G / 2 + 1.1, 2.75, z) }); }
      }
      z += d + ARA;
    });
    const R = Math.max(G, D); gunes.position.set(-R * 0.35, R * 0.95, R * 0.55); Object.assign(gunes.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: R * 3 }); gunes.shadow.camera.updateProjectionMatrix();
    kontrol.target.set(0, 0, 0); kamera.position.set(R * 1.0, R * 1.12, R * 1.25); kamera.zoom = 1; boyut();
  }
  function boyut() {
    const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); kamera.updateMatrixWorld(); kamera.lookAt(kontrol.target); kamera.updateMatrixWorld();
    // Ofisin köşelerini kadraja sığdır; altta görev kutusuna yer bırak.
    const ters = kamera.matrixWorld.clone().invert(), b = new T.Box3();
    for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [0, 3]) b.expandByPoint(new T.Vector3(x * sinir.g / 2, y, z * sinir.d / 2).applyMatrix4(ters));
    const alt = innerWidth > 820 ? 165 : 12, ustB = 128, kul = Math.max(120, h - alt - ustB);
    const birim = Math.max((b.max.x - b.min.x) / (w - 40), (b.max.y - b.min.y) / kul), ox = (b.max.x + b.min.x) / 2, oy = (b.max.y + b.min.y) / 2 + ((ustB - alt) / 2) * birim;
    Object.assign(kamera, { left: ox - (w / 2) * birim, right: ox + (w / 2) * birim, top: oy + (h / 2) * birim, bottom: oy - (h / 2) * birim }); kamera.updateProjectionMatrix(); kirli = true;
  }
  const yerlestir = (el, k) => { const p = k.clone().project(kamera), w = kap.clientWidth, h = kap.clientHeight; el.style.transform = `translate(${((p.x + 1) / 2) * w}px,${((1 - p.y) / 2) * h}px) translate(-50%,-100%)`; };

  function kare(t) {
    requestAnimationFrame(kare);
    if (kap.hidden || document.hidden) return;
    let hareket = false;
    for (const p of kisiler.values()) {
      const s = (t - p.basla) / 1000; let y = 0, bas = 0, k0 = -1.12, k1 = -1.12;
      if (p.durum === 'calisiyor') { hareket = !sakin; if (!sakin) { k0 += Math.sin(s * 17) * 0.09; k1 += Math.sin(s * 15 + 2) * 0.09; bas = 0.12 + Math.sin(s * 1.7) * 0.05; p.ekran.material.emissiveIntensity = 0.85 + Math.sin(s * 5) * 0.15; } }
      else if (p.durum === 'bitti' && s < 1.6 && !sakin) { hareket = true; y = Math.abs(Math.sin(s * 5.9)) * 0.25 * (1 - s / 1.6); k0 = k1 = -2.8; }
      else if (p.durum === 'hata') bas = 0.42;
      if (p.y !== y || p.b !== bas || p.k !== k0) { p.g.position.y = p.y = y; p.bas.rotation.x = p.b = bas; p.kol[0].rotation.x = p.k = k0; p.kol[1].rotation.x = k1; kirli = true; }
    }
    if (!kirli && !hareket) return;
    kirli = false; r.render(sahne, kamera);
    for (const p of kisiler.values()) yerlestir(p.et, p.konum());
    for (const o of odalar) yerlestir(o.t, o.k);
  }
  kontrol.addEventListener('change', () => { kirli = true; });
  new ResizeObserver(boyut).observe(kap);
  const isin = new T.Raycaster(); let bas = null;
  r.domElement.addEventListener('pointerdown', (e) => { bas = [e.clientX, e.clientY]; });
  r.domElement.addEventListener('pointerup', (e) => {
    if (!bas || Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 5) return;
    const k = r.domElement.getBoundingClientRect(); isin.setFromCamera(new T.Vector2(((e.clientX - k.left) / k.width) * 2 - 1, 1 - ((e.clientY - k.top) / k.height) * 2), kamera);
    const v = isin.intersectObjects([...kisiler.values()].map((p) => p.alan))[0]; if (v) sec(v.object.userData.id === 'mudur' ? 'otomatik' : v.object.userData.id);
  });
  requestAnimationFrame(kare);

  return { guncelle(v, secili) {
    const yeni = JSON.stringify([v.ofis, v.ekipler, v.calisanlar.map((c) => [c.id, c.ad, c.ekip, c.hazir])]);
    if (yeni !== imza) { imza = yeni; insaEt(v); }
    for (const c of [...v.calisanlar, { id: 'mudur', ad: v.ofis.mudur, hazir: true, ...v.mudur }]) {
      const p = kisiler.get(c.id); if (!p) continue;
      if (p.durum !== c.durum) { p.durum = c.durum; p.basla = performance.now(); }
      p.ekran.material.emissiveIntensity = c.durum === 'calisiyor' ? 0.9 : 0;
      const s = secili === (c.id === 'mudur' ? 'otomatik' : c.id); p.halka.visible = s;
      p.et.className = 'etiket' + (s ? ' secili' : '') + (c.hazir || c.durum !== 'bosta' ? '' : ' bos');
      p.et.children[1].textContent = c.ad; p.et.children[2].textContent = c.durum === 'calisiyor' ? c.not : c.durum === 'bitti' ? 'Bitti' : c.durum === 'hata' ? 'Hata' : '';
      p.et.style.zIndex = c.durum === 'calisiyor' || s ? 2 : 1;
    }
    kirli = true;
  } };
}
