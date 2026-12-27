// Ofis sahnesi: yerleşim, ışık modları, çalışan yaşamı ve görev efektleri.
import { T, birlestir, doku, ekle, isiklar, karis, kure, kutu, mat, parlak, yumusak } from './ortak.js';
import { sehirAyar, sehirKur, kule } from './sehir.js';
import { insan } from './insan.js';
import * as E from './esya.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { EffectComposer } from './vendor/EffectComposer.js';
import { RenderPass } from './vendor/RenderPass.js';
import { UnrealBloomPass } from './vendor/UnrealBloomPass.js';
import { OutputPass } from './vendor/OutputPass.js';

const ODA = 7.6, KOR = 2.7, SOS = 9.2, SIRA = 2.35;
const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MODLAR = {
  gunduz: { ust: '#6db7ea', alt: '#cfe6f2', sis: '#bcd6e4', sisY: 0.0066, gunes: '#fff0d2', gunesG: 3.0, gk: [-0.6, 1, 0.62], hemi: '#e4f1ff', hemiZ: '#c2a988', hemiG: 0.95, ortam: 0.36, lamba: 0, gece: 0.0, parlama: 0.08, poz: 1.0 },
  aksam: { ust: '#3a2f6b', alt: '#f39a6b', sis: '#735a86', sisY: 0.0088, gunes: '#ff9350', gunesG: 3.0, gk: [-1, 0.52, 0.4], hemi: '#a48fd0', hemiZ: '#7a4d48', hemiG: 0.8, ortam: 0.18, lamba: 8, gece: 0.6, parlama: 0.3, poz: 1.0 },
  gece: { ust: '#060a1a', alt: '#1b2a55', sis: '#0e1734', sisY: 0.0118, gunes: '#86a4ff', gunesG: 0.8, gk: [-0.5, 1, 0.5], hemi: '#5068b0', hemiZ: '#1a1c30', hemiG: 0.55, ortam: 0.08, lamba: 18, gece: 1, parlama: 0.42, poz: 1.05 },
};

const satirlar = (tur) => doku(256, 512, (c, g, y) => {
  c.fillStyle = tur === 1 ? '#10231f' : tur === 2 ? '#f3f1ea' : '#111827'; c.fillRect(0, 0, g, y);
  const k = [['#7dd3fc', '#fda4af', '#a7f3d0', '#fcd34d', '#c4b5fd'], ['#34d399', '#5eead4', '#fbbf24', '#34d399', '#e2e8f0'], ['#1f2937', '#6b7280', '#d9583b', '#6b7280', '#6b7280']][tur];
  if (tur === 1) for (let b = 0; b < 4; b++) { const o = b * 128; for (let i = 0; i < 9; i++) { const h = 14 + Math.abs(Math.sin(i * 1.3 + b * 2)) * 70; c.fillStyle = k[(i + b) % 3]; c.fillRect(18 + i * 25, o + 108 - h, 16, h); } c.fillStyle = '#ffffff30'; c.fillRect(14, o + 112, 228, 3); }
  else for (let i = 0; i < 32; i++) { let x = 14 + ((i * 7) % 4) * 14; for (let p = 0; p < 1 + (i * 5) % 4; p++) { const w = 18 + ((i * 31 + p * 47) % 52); if (x + w > 244) break; c.fillStyle = k[(i * 3 + p) % 5]; c.fillRect(x, i * 16 + 4, w, 7); x += w + 8; } }
}, [1, 0.5]);
const bekleme = (renk) => doku(256, 144, (c) => { const g = c.createLinearGradient(0, 0, 256, 144); g.addColorStop(0, karis(renk, '#0b1020', 0.55)); g.addColorStop(1, karis(renk, '#ffffff', 0.1)); c.fillStyle = g; c.fillRect(0, 0, 256, 144); c.fillStyle = '#ffffff2e'; c.beginPath(); c.arc(205, 118, 74, 0, 7); c.fill(); c.beginPath(); c.arc(60, 20, 42, 0, 7); c.fill(); });
const leke = doku(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#ffffff66'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });

export function kur(kap, etiketKap, sec) {
  const r = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  let oran = Math.min(devicePixelRatio, 2); r.setPixelRatio(oran);
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping; kap.append(r.domElement);
  const sahne = new T.Scene(), kamera = new T.PerspectiveCamera(27, 1, 1, 500), kontrol = new OrbitControls(kamera, r.domElement);
  Object.assign(kontrol, { enableDamping: true, dampingFactor: 0.07, minPolarAngle: 0.25, maxPolarAngle: 1.36, minDistance: 7, maxDistance: 120, autoRotateSpeed: 0.55 });
  const pm = new T.PMREMGenerator(r); sahne.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  const hemi = new T.HemisphereLight(), gunes = new T.DirectionalLight(); gunes.castShadow = true; gunes.shadow.mapSize.set(4096, 4096); gunes.shadow.bias = -0.0004; gunes.shadow.normalBias = 0.035; gunes.shadow.radius = 4;
  sahne.add(hemi, gunes, gunes.target); sahne.fog = new T.FogExp2('#ffffff', 0.008); sehirKur(sahne);
  const gokC = document.createElement('canvas'); gokC.width = 4; gokC.height = 256; const gok = new T.CanvasTexture(gokC); gok.colorSpace = T.SRGBColorSpace; sahne.background = gok;
  const hedef = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }), hat = new EffectComposer(r, hedef), parilti = new UnrealBloomPass(new T.Vector2(256, 256), 0.3, 0.55, 0.92);
  hat.addPass(new RenderPass(sahne, kamera)); hat.addPass(parilti); hat.addPass(new OutputPass());

  // Işık modu: değerler hedefe doğru yumuşak geçer.
  let mod = 'gunduz', gecis = 1; const an = { ...MODLAR.gunduz, gk: [...MODLAR.gunduz.gk] }, lambalar = [];
  function isikUygula(o) {
    const h = MODLAR[mod];
    for (const k in h) an[k] = typeof h[k] === 'string' ? karis(an[k], h[k], o) : Array.isArray(h[k]) ? h[k].map((v, i) => an[k][i] + (v - an[k][i]) * o) : an[k] + (h[k] - an[k]) * o;
    const c = gokC.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, an.ust); g.addColorStop(0.42, an.alt); g.addColorStop(0.6, an.sis); g.addColorStop(1, an.sis); c.fillStyle = g; c.fillRect(0, 0, 4, 256); gok.needsUpdate = true;
    sahne.fog.color.set(an.sis); sahne.fog.density = an.sisY; gunes.color.set(an.gunes); gunes.intensity = an.gunesG; gunes.position.set(...an.gk).multiplyScalar(34);
    hemi.color.set(an.hemi); hemi.groundColor.set(an.hemiZ); hemi.intensity = an.hemiG; sahne.environmentIntensity = an.ortam; sehirAyar.gece.value = an.gece; parilti.strength = an.parlama; r.toneMappingExposure = an.poz;
    for (const l of lambalar) l.intensity = an.lamba * l.userData.k;
    for (const p of isiklar) p.m.color.copy(p.taban).multiplyScalar(p.gunduz + (p.gece - p.gunduz) * an.gece);
    for (const p of kisiler.values()) ekranAyar(p);
  }

  let ofis = null, imza = '', kisiler = new Map(), noktalar = [], olcu = { g: 20, d: 12 }, korZ = 0, top = null, bos = { x: 0, y: 0 };
  const ekranTip = [0, 1, 2].map((i) => satirlar(i));
  function ekranAyar(p) { const is = p.durum === 'calisiyor'; p.ekran.material.map = is ? ekranTip[p.tip] : p.bekleme; p.ekran.material.color.setScalar(is ? 1.05 + an.gece * 0.45 : 0.6 + an.gece * 0.2); p.ekran.material.needsUpdate = true; }

  function kisiEkle(c, ust, dunya, yon, renk, n, sef) {
    const k = insan(renk, n, sef); k.kok.position.set(dunya.x, 0.08, dunya.z); k.kok.rotation.y = yon; ust.add(k.kok);
    const isil = (b, col, y) => { const m = new T.Mesh(new T.PlaneGeometry(b, b), new T.MeshBasicMaterial({ map: leke, color: col, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.position.set(dunya.x, y, dunya.z); ust.add(m); return m; };
    const halka = new T.Mesh(new T.RingGeometry(0.72, 0.8, 56), new T.MeshBasicMaterial({ color: new T.Color(renk).multiplyScalar(1.6), transparent: true, opacity: 0, depthWrite: false })); halka.rotation.x = -Math.PI / 2; halka.position.set(dunya.x, 0.1, dunya.z); ust.add(halka);
    const alan = new T.Mesh(new T.BoxGeometry(1.2, 1.9, 1.2), new T.MeshBasicMaterial({ visible: false })); alan.position.y = 0.95; alan.userData.id = c.id; k.kok.add(alan);
    const et = document.createElement('button'); et.type = 'button'; et.tabIndex = -1; et.append(...['i', 'span', 'small'].map((x) => document.createElement(x))); et.style.setProperty('--renk', renk); et.onclick = () => sec(c.id === 'mudur' ? 'otomatik' : c.id); etiketKap.append(et);
    const p = { ...k, id: c.id, n, renk, ev: dunya.clone().setY(0.08), evYon: yon, isil: isil(3.6, karis(renk, '#ffffff', 0.25), 0.105), halka, alan, et, durum: 'bosta', basla: -1e9, tip: n % 3, yer: null, yol: [], poz: 'otur', bekle: 0, golge: null };
    kisiler.set(c.id, p); return p;
  }
  function ekranEkle(p, ust, x, y, z, yon, g, h, egim = 0) { p.bekleme = bekleme(p.renk); const e = new T.Mesh(new T.PlaneGeometry(g, h), new T.MeshBasicMaterial({ map: p.bekleme })); e.position.set(x, y, z); e.rotation.set(egim, yon, 0, 'YXZ'); ust.add(e); p.ekran = e; }

  function insaEt(v) {
    if (ofis) { sahne.remove(ofis); ofis.traverse((o) => { o.geometry?.dispose(); }); }
    ofis = new T.Group(); const s = new T.Group(), canli = new T.Group(); ofis.add(s, canli); sahne.add(ofis);
    kisiler = new Map(); noktalar = []; lambalar.length = 0; etiketKap.replaceChildren();
    const odalar = [{ mudur: true, renk: '#c79a4b', uye: [] }, ...v.ekipler.map((e) => ({ ...e, uye: v.calisanlar.filter((c) => c.ekip === e.id) })).filter((e) => e.uye.length)];
    if (odalar.length % 2) odalar.push({ toplanti: true, renk: '#5f7f94', uye: [] });
    const S = odalar.length / 2, derin = (l) => Math.max(1, ...l.map((e) => Math.ceil(e.uye.length / 2))) * SIRA + 3.0, arka = odalar.slice(0, S), on = odalar.slice(S), dA = derin(arka), dB = derin(on);
    const G = S * ODA + SOS, D = dA + KOR + dB, x0 = -G / 2, z0 = -D / 2; korZ = z0 + dA + KOR / 2; olcu = { g: G, d: D };
    const sx = x0 + S * ODA + SOS / 2, beyaz = '#f3efe6', kasa = '#4b5863', cam = E.cam();

    const kl = kule(G - 0.4, D - 0.4); kl.userData.sis = true; ofis.add(kl); yumusak(s, G + 0.7, 0.75, D + 0.7, '#e9e6df', 0, -0.375, 0, 0.12); ekle(s, new T.BoxGeometry(G + 0.72, 0.07, D + 0.72), parlak('#ffcf94', 0.7, 2.6), 0, -0.6, 0, false);
    const zem = (g, d, m, x, z) => { const o = ekle(s, new T.BoxGeometry(g, 0.08, d), m, x, 0.04, z, false); return o; };
    zem(S * ODA, KOR, E.zeminler.terazzo(S * ODA, KOR), x0 + S * ODA / 2, korZ); zem(SOS, D, E.zeminler.parke(SOS, D), sx, 0);
    // Dış duvarlar: arka ve sol yüksek, kamera tarafı alçak cam korkuluk.
    const H = 3.0; kutu(s, G, H, 0.18, beyaz, 0, H / 2, z0 - 0.09); yumusak(s, G + 0.36, 0.1, 0.28, kasa, 0, H + 0.03, z0 - 0.09, 0.03); yumusak(s, 0.28, 0.1, D + 0.36, kasa, x0 - 0.09, H + 0.03, 0, 0.03);
    kutu(s, 0.16, 0.5, D, beyaz, x0 - 0.09, 0.25, 0); kutu(s, 0.05, 2.5, D, cam, x0 - 0.09, 1.75, 0, false); for (let z = z0; z <= z0 + D + 0.1; z += D / 8) kutu(s, 0.1, H, 0.07, kasa, x0 - 0.09, H / 2, z);
    for (const [g, d, x, z] of [[G, 0.05, 0, z0 + D + 0.05], [0.05, D, x0 + G + 0.05, 0]]) { kutu(s, g, 0.75, d, cam, x, 0.42, z, false); yumusak(s, g + 0.08, 0.06, d + 0.05, kasa, x, 0.82, z, 0.02); }
    const isikKoy = (x, y, z, k, uz, renk = '#ffc480') => { const l = new T.PointLight(renk, 0, uz, 1.7); l.position.set(x, y, z); l.userData.k = k; lambalar.push(l); canli.add(l); };

    let n = 0;
    odalar.forEach((e, i) => {
      const arkada = i < S, j = i % S, d = arkada ? dA : dB, x = x0 + ODA * (j + 0.5), z = arkada ? z0 + d / 2 : z0 + D - d / 2, yon = arkada ? 1 : -1, oda = new T.Group(); oda.position.set(x, 0.08, z); s.add(oda);
      zem(ODA, d, e.mudur ? E.zeminler.parke(ODA, d) : E.zeminler.hali(e.renk, ODA, d), x, z);
      // Koridor camı: ortada kapı boşluğu
      const zk = yon * d / 2, y = arkada ? 1.15 : 2.5, yan = (ODA - 1.7) / 2;
      for (const q of [-1, 1]) { kutu(oda, yan, y, 0.05, cam, q * (0.85 + yan / 2), y / 2, zk, false); kutu(oda, yan, 0.06, 0.08, kasa, q * (0.85 + yan / 2), y, zk); kutu(oda, 0.07, y, 0.08, kasa, q * 0.85, y / 2, zk); kutu(oda, yan, 0.12, 0.07, karis(e.renk, '#ffffff', 0.1), q * (0.85 + yan / 2), 0.06, zk); }
      if (!arkada) kutu(oda, 1.7, 0.06, 0.08, kasa, 0, y, zk);
      if (j > 0) { kutu(oda, 0.05, 2.2, d, cam, -ODA / 2, 1.1, 0, false); kutu(oda, 0.08, 0.06, d, kasa, -ODA / 2, 2.2, 0); }
      if (j === S - 1) { kutu(oda, 0.05, arkada ? 2.2 : 1.1, d, cam, ODA / 2, arkada ? 1.1 : 0.55, 0, false); kutu(oda, 0.08, 0.06, d, kasa, ODA / 2, arkada ? 2.2 : 1.1, 0); }
      if (arkada && !e.mudur) kutu(oda, ODA - 0.08, 2.9, 0.03, karis(e.renk, '#f3efe6', 0.25), 0, 1.45, -d / 2 + 0.02);
      const tabela = (metin, renk, yk, ty = 2.45) => { const t = E.yazi(metin, renk, { yukseklik: yk * 1.6, en: ODA - 1.6 }); t.position.set(x - ODA / 2 + 0.45 + t.userData.en / 2, ty + 0.08, z - d / 2 + 0.075); canli.add(t); if (!arkada) yumusak(oda, t.userData.en + 0.1, yk * 0.98, 0.05, e.toplanti ? '#33475a' : karis(e.renk, '#000000', 0.12), t.position.x - x, ty, -d / 2 + 0.03, 0.02); };
      isikKoy(x, 2.5, z, 1, 9.5);

      if (e.mudur) {
        kutu(oda, ODA - 0.08, 2.9, 0.03, '#33475a', 0, 1.45, -d / 2 + 0.02); tabela(v.ofis.mudur, '#f0cf8f', 0.5);
        E.sefMasa(oda, -0.2); E.sandalye(oda, 0, -1.05, 0, '#5a3423'); E.dekor(oda, 0, -2.6, -d / 2 + 0.3, e.renk); E.tablo(oda, 1.5, 1.45, -d / 2 + 0.08, 0); E.tablo(oda, 2.6, 1.45, -d / 2 + 0.08, 1); E.bitki(oda, 3.2, -d / 2 + 0.7, 1.35, 0);
        const h = ekle(oda, new T.CylinderGeometry(2.1, 2.1, 0.02, 48), mat('#a2513c', { roughness: 1 }), 0, 0.01, 0.1, false); h.scale.z = 0.8; E.lamba(oda, 0, -0.2, 2.2, Math.PI / 2);
        E.koltuk(oda, -2.9, 0.9, Math.PI / 2, '#d9b06a', 1.7);
        const p = kisiEkle({ id: 'mudur' }, canli, new T.Vector3(x, 0, z - 1.02), 0, '#c79a4b', 0, true); ekranEkle(p, canli, x, 1.1, z - 0.02, Math.PI, 0.56, 0.34, -0.25);
      } else if (e.toplanti) {
        E.toplanti(oda, d); tabela('Toplantı', '#ffffff', 0.42, 2.12); E.lamba(oda, 0, 0.2, 3, Math.PI / 2); E.bitki(oda, -3.2, d / 2 - 0.7, 1.3, 1); E.bitki(oda, 3.2, d / 2 - 0.7, 1.1, 0);
      } else {
        tabela(e.ad, '#ffffff', arkada ? 0.55 : 0.46, arkada ? 2.42 : 2.12);
        if (arkada) { E.dekor(oda, i, -2.3, -d / 2 + 0.32, e.renk); E.tablo(oda, 0.4, 1.35, -d / 2 + 0.08, i); E.tablo(oda, 1.5, 1.35, -d / 2 + 0.08, i + 1); } else { E.dekor(oda, i, -2.4, -d / 2 + 0.4, e.renk); }
        E.bitki(oda, 3.25, -d / 2 + 0.55, 1.2, i); if (!arkada) E.bitki(oda, -3.3, d / 2 - 0.5, 0.9, i + 1);
        for (let q = 0; q < Math.ceil(e.uye.length / 2); q++) {
          const iki = e.uye.length > q * 2 + 1, mz = (arkada ? -d / 2 + 2.15 : -d / 2 + 3.25) + q * SIRA; E.adaMasa(oda, mz, e.renk, iki, i + q); E.lamba(oda, 0, mz, 1.7);
          for (const [t, yer] of [[0, -1], [1, 1]]) { const c = e.uye[q * 2 + t]; if (!c) continue; const kx = yer * 1.62; E.sandalye(oda, kx, mz, -yer * Math.PI / 2);
            const p = kisiEkle(c, canli, new T.Vector3(x + kx, 0, z + mz), -yer * Math.PI / 2, e.renk, ++n); ekranEkle(p, canli, x + yer * 0.358, 1.38, z + mz, yer * Math.PI / 2, 0.98, 0.55);
            p.cikis = [new T.Vector3(x + yer * 2.75, 0.08, z + mz), new T.Vector3(x + yer * 2.75, 0.08, z + yon * (d / 2 - 0.75)), new T.Vector3(x, 0.08, z + yon * (d / 2 - 0.75))]; p.kapiX = x; }
        }
      }
    });
    // Sosyal alan
    const o = new T.Group(); o.position.set(sx, 0.08, 0); s.add(o); const on0 = korZ + 1.1, onD = z0 + D - on0;
    kutu(o, SOS - 0.08, 2.9, 0.03, '#1f3f43', 0, 1.45, z0 + 0.02); E.mutfak(o, -1.6, z0 + 0.45); E.atari(o, 3.1, z0 + 0.5); E.bistro(o, 2.0, z0 + 2.7); E.bitki(o, 4.1, z0 + 1.9, 1.5, 1);
    const at = new T.Mesh(new T.PlaneGeometry(0.68, 0.5), new T.MeshBasicMaterial({ map: ekranTip[1] })); at.position.set(sx + 3.1, 1.6, z0 + 0.79); canli.add(at);
    const tab = E.yazi(v.ofis.ad, '#ffd7a8', { yukseklik: 0.95, parla: true, en: SOS - 1.8 }); tab.position.set(sx, 2.42, z0 + 0.09); canli.add(tab); isiklar.push({ m: tab.material, taban: new T.Color('#ffffff'), gunduz: 1.0, gece: 1.0 });
    const orta = on0 + onD / 2, hal = ekle(o, new T.CylinderGeometry(1.9, 1.9, 0.025, 56), mat('#e4b04a', { roughness: 1 }), -2.55, 0.012, orta, false); hal.scale.z = 1.1; const hal2 = ekle(o, new T.CylinderGeometry(1.45, 1.45, 0.03, 56), mat('#f0d9a4', { roughness: 1 }), -2.55, 0.014, orta, false); hal2.scale.z = 1.1;
    E.koltuk(o, -3.85, orta, Math.PI / 2, '#d9583b', 3.1); yumusak(o, 0.85, 0.07, 1.3, '#c08a55', -2.05, 0.36, orta, 0.03); for (const q of [-0.5, 0.5]) kutu(o, 0.6, 0.33, 0.06, '#29323b', -2.05, 0.17, orta + q); kutu(o, 0.3, 0.03, 0.4, '#4c62b8', -2.1, 0.41, orta + 0.2); kure(o, 0.11, '#f3efe6', -2.0, 0.48, orta - 0.3);
    E.bitki(o, -4.05, orta + 2.1, 1.25, 2); E.bitki(o, 4.1, z0 + D - 0.6, 1.3, 0);
    ekle(o, new T.CylinderGeometry(0.02, 0.02, 1.9, 8), '#29323b', -4.1, 0.95, orta - 2.0); ekle(o, new T.CylinderGeometry(0.17, 0.3, 0.34, 26, 1, true), parlak('#ffd59a', 0.9, 2.3), -4.1, 1.95, orta - 2.0, false); ekle(o, new T.CylinderGeometry(0.2, 0.22, 0.04, 24), '#29323b', -4.1, 0.02, orta - 2.0);
    E.pinpon(o, 1.9, orta); isikKoy(sx - 1.5, 2.5, z0 + 1.8, 1, 9); isikKoy(sx - 3.4, 2.1, orta - 1.4, 0.8, 8, '#ffb066'); isikKoy(sx + 2, 2.6, orta, 0.7, 8); isikKoy(sx + 3.1, 1.6, z0 + 1.4, 0.35, 4, '#ff5fa8');
    top = new T.Mesh(new T.SphereGeometry(0.045, 12, 10), new T.MeshBasicMaterial({ color: '#ffffff' })); top.visible = false; canli.add(top); top.userData = { x: sx + 1.9, z: orta };
    const nk = (tur, x, z, yon, poz, via) => noktalar.push({ tur, p: new T.Vector3(sx + x, 0.08, z), yon, poz, via: via?.map(([a, b]) => new T.Vector3(sx + a, 0.08, b)), kim: null });
    nk('kahve', -2.8, z0 + 1.25, Math.PI * 0.9, 'icki'); nk('kahve', -1.0, z0 + 1.4, 0.5, 'icki'); nk('kahve', 1.35, z0 + 2.7, Math.PI / 2, 'icki'); nk('atari', 3.1, z0 + 1.35, Math.PI, 'oyna');
    for (const q of [-0.95, 0, 0.95]) nk('kanepe', -3.72, orta + q, Math.PI / 2, 'kanepe', [[-2.85, korZ], [-2.85, orta + q]]);
    nk('pinpon', 1.9, orta - 1.85, 0, 'raket'); nk('pinpon', 1.9, orta + 1.85, Math.PI, 'raket', [[3.4, korZ], [3.4, orta + 1.85]]); nk('manzara', 4.1, korZ + 0.2, Math.PI / 2, 'icki');
    birlestir(s);
    // Sis yalnızca şehri örter, ofis hep net kalır.
    ofis.traverse((q) => { if (q.isMesh && !q.userData.sis) q.material.fog = false; });
    const R = Math.hypot(G, D) / 2 + 1; Object.assign(gunes.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 90 }); gunes.shadow.camera.updateProjectionMatrix(); isikUygula(1);
  }

  // Kamera: ofisi panellerden arta kalan alana sığdırır.
  const yonT = new T.Vector3(); let ucus = null;
  function pay() { const dar = innerWidth <= 820; return sinema || dar ? { sag: 0, alt: 0, ust: 0 } : { sag: 360, alt: 146, ust: 84 }; }
  function genelBakis() {
    const w = kap.clientWidth, h = kap.clientHeight, b = pay(), k = kamera.clone(); yonT.set(0.52, 0.66, 1).normalize(); k.clearViewOffset(); k.aspect = w / h; k.updateProjectionMatrix();
    const nx = (w - b.sag - 40) / w, ny = (h - b.alt - b.ust - 30) / h; let u = 20; const v = new T.Vector3();
    for (; u < 115; u += 0.5) { k.position.copy(yonT).multiplyScalar(u); k.lookAt(0, 0.4, 0); k.updateMatrixWorld(); let sigar = true; for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [-0.7, 3]) { v.set(x * olcu.g / 2, y, z * olcu.d / 2).project(k); if (Math.abs(v.x) > nx || Math.abs(v.y) > ny) sigar = false; } if (sigar) break; }
    return { p: yonT.clone().multiplyScalar(u), h: new T.Vector3(0, 0.4, 0) };
  }
  function uc(hed, sure = 1.3, p0 = kamera.position.clone(), h0 = kontrol.target.clone()) { if (sakin) { kamera.position.copy(hed.p); kontrol.target.copy(hed.h); return; } ucus = { p0, h0, ...hed, t: 0, sure }; }
  let sinema = false;
  function boyut() {
    const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; const b = pay();
    r.setPixelRatio(oran); r.setSize(w, h, false); hat.setPixelRatio(oran); hat.setSize(w, h); kamera.aspect = w / h; kamera.setViewOffset(w, h, b.sag / 2, (b.alt - b.ust) / 2, w, h); kamera.updateProjectionMatrix();
  }

  // Efektler: kâğıt uçak ve konfeti
  const ucakG = new T.BufferGeometry(); ucakG.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.5, -0.34, 0.05, -0.35, 0, 0, -0.28, 0, 0, 0.5, 0, 0, -0.28, 0.34, 0.05, -0.35, 0, 0, 0.5, 0, -0.17, -0.3, 0, 0, -0.28], 3)); ucakG.computeVertexNormals();
  const ucaklar = [], IZ = 16;
  function ucakAt(a, b, renk) {
    if (sakin) return; const g = new T.Group(), u = new T.Mesh(ucakG, new T.MeshBasicMaterial({ color: new T.Color('#ffffff').multiplyScalar(1.3), side: T.DoubleSide })); u.scale.setScalar(1.25); g.add(u); const iz = [];
    for (let i = 0; i < IZ; i++) { const n = new T.Mesh(new T.SphereGeometry(0.055 * (1 - i / IZ) + 0.012, 8, 6), new T.MeshBasicMaterial({ color: new T.Color(renk).lerp(new T.Color('#ffffff'), 0.25).multiplyScalar(1.7), transparent: true, opacity: 0.85 * (1 - i / IZ) })); g.add(n); iz.push(n); }
    sahne.add(g); ucaklar.push({ g, u, iz, t: 0, e: new T.QuadraticBezierCurve3(a.clone().setY(1.7), a.clone().lerp(b, 0.5).setY(5.2), b.clone().setY(1.75)) });
  }
  const KN = 240, konfeti = new T.InstancedMesh(new T.PlaneGeometry(0.1, 0.06), new T.MeshBasicMaterial({ side: T.DoubleSide }), KN), kp = Array.from({ length: KN }, () => ({ o: 0, p: new T.Vector3(), v: new T.Vector3(), d: new T.Vector3() })); konfeti.frustumCulled = false; const M = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler(), SIFIR = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < KN; i++) { konfeti.setMatrixAt(i, SIFIR); konfeti.setColorAt(i, new T.Color(['#ff6b4a', '#ffd24a', '#4ad6b0', '#6b8cff', '#ff7fc0'][i % 5])); } sahne.add(konfeti); let ks = 0, kv = false;
  function patlat(p) { if (sakin) return; kv = true; for (let i = 0; i < 60; i++) { const k = kp[ks++ % KN], a = Math.random() * 6.3, h = 0.6 + Math.random() * 1.7; k.o = 1.9; k.p.copy(p).setY(1.9); k.v.set(Math.cos(a) * h, 3 + Math.random() * 2.6, Math.sin(a) * h); k.d.set(Math.random() * 9, Math.random() * 9, Math.random() * 9); } }

  // Çalışan yaşamı
  const aci = (a, b, o) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * o;
  function gez(p, t) {
    const bosN = noktalar.filter((n) => !n.kim); if (!bosN.length || !p.cikis) return; const es = noktalar.find((n) => n.tur === 'pinpon' && n.kim), n = (es && bosN.find((x) => x.tur === 'pinpon')) || bosN[Math.floor(Math.random() * bosN.length)];
    n.kim = p; p.yer = n; const kz = korZ + (Math.random() - 0.5) * 0.9; p.yol = [...p.cikis, new T.Vector3(p.kapiX, 0.08, kz), ...(n.via ?? [new T.Vector3(n.p.x, 0.08, kz)]), n.p].map((x) => x.clone()); p.evde = false; p.geldi = false;
  }
  function don(p) { const n = p.yer; if (!n) return; const tam = [...p.cikis, new T.Vector3(p.kapiX, 0.08, korZ), ...(n.via ?? [new T.Vector3(n.p.x, 0.08, korZ)])]; const kalan = p.geldi ? tam.length : Math.max(0, tam.length - p.yol.length + 1); p.yol = [...tam.slice(0, kalan).reverse(), p.ev].map((x) => x.clone()); n.kim = null; p.yer = null; p.donus = true; }
  let sonGez = 0, mudurAn = -1e9;
  function yasa(p, t, dt) {
    const is = p.durum === 'calisiyor', gec = t - p.basla, k = p.kok; if (p.evde === undefined) p.evde = true;
    if (!p.evde) {
      if ((is || p.durum === 'hata') && !p.donus) don(p); if (p.geldi && !p.donus && t > p.bekle) don(p);
      if (p.yol.length) { const h = p.yol[0], dx = h.x - k.position.x, dz = h.z - k.position.z, u = Math.hypot(dx, dz), a = (is ? 4.2 : 1.55) * dt; if (u <= a) { k.position.x = h.x; k.position.z = h.z; p.yol.shift(); } else { k.position.x += dx / u * a; k.position.z += dz / u * a; k.rotation.y = aci(k.rotation.y, Math.atan2(dx, dz), 1 - Math.exp(-dt * 10)); } p.uygula('yuru', is ? t * 1.7 : t, dt); return; }
      if (p.donus) { p.donus = false; p.evde = true; p.bekle = t + 14 + Math.random() * 40; }
      else { if (!p.geldi) { p.geldi = true; p.bekle = t + 10 + Math.random() * 14; } k.rotation.y = aci(k.rotation.y, p.yer.yon, 1 - Math.exp(-dt * 7)); p.uygula(p.yer.poz, t, dt); return; }
    }
    k.rotation.y = aci(k.rotation.y, p.evYon, 1 - Math.exp(-dt * 8));
    p.uygula(is ? 'yaz' : p.durum === 'bitti' && gec < 2.2 && !sakin ? 'sevin' : p.durum === 'hata' ? 'uzgun' : 'otur', sakin ? 0 : t, sakin ? 1 : dt);
    if (!sakin && p.durum === 'bosta' && p.cikis && t > sonGez && t > p.bekle && [...kisiler.values()].filter((x) => !x.evde).length < Math.min(5, Math.ceil(kisiler.size * 0.45)) && Math.random() < 0.02) { sonGez = t + 2.2; gez(p, t); }
  }

  const V = new T.Vector3(); let son = 0, yavas = 0, saniye = 0, gorundu = false;
  function kare(ms) {
    requestAnimationFrame(kare); if (kap.hidden || document.hidden || !ofis) { son = ms; return; }
    const ham = (ms - son) / 1000; if (ham < 0.014) return; son = ms; const dt = Math.min(ham, 0.05); saniye += dt; const t = saniye;
    // Yavaş bilgisayarda kaliteyi kademeli düşür.
    if (t > 4) { yavas = ham > 0.036 ? yavas + 1 : Math.max(0, yavas - 0.5); if (yavas > 45) { yavas = 0; if (oran > 1) { oran = Math.max(1, oran - 0.5); boyut(); } else if (parilti.enabled) parilti.enabled = false; } }
    if (gecis < 1) { gecis = Math.min(1, gecis + dt / 1.6); isikUygula(sakin ? 1 : gecis >= 1 ? 1 : 1 - Math.exp(-dt * 4)); }
    if (ucus) { ucus.t = Math.min(1, ucus.t + Math.min(ham, 0.12) / ucus.sure); const e = 1 - Math.pow(1 - ucus.t, 4); kamera.position.lerpVectors(ucus.p0, ucus.p, e); kontrol.target.lerpVectors(ucus.h0, ucus.h, e); if (ucus.t >= 1) ucus = null; }
    kontrol.update(dt); sehirAyar.zaman.value = sakin ? 0 : t; ekranTip.forEach((d, i) => { if (!sakin) d.offset.y = -(t * [0.05, 0.03, 0.02][i]) % 1; });
    for (const p of kisiler.values()) { yasa(p, t, dt); const is = p.durum === 'calisiyor', a = is ? 0.16 + an.gece * 0.3 + Math.sin(t * 3) * 0.05 : 0; p.isil.material.opacity += (a - p.isil.material.opacity) * Math.min(1, dt * 5); p.isil.visible = p.isil.material.opacity > 0.005; p.halka.material.opacity += ((p.secili ? 1 : 0) - p.halka.material.opacity) * Math.min(1, dt * 9); p.halka.visible = p.halka.material.opacity > 0.01; p.halka.scale.setScalar(1 + Math.sin(t * 3) * 0.03); }
    const pp = noktalar.filter((n) => n.tur === 'pinpon'); top.visible = pp.length === 2 && pp.every((n) => n.kim?.geldi); if (top.visible) { const f = t * 4.2, s = Math.sin(f); top.position.set(top.userData.x + Math.sin(f * 0.37) * 0.3, 0.98 + Math.abs(Math.cos(f)) * 0.4, top.userData.z + s * 1.45); }
    for (let i = ucaklar.length - 1; i >= 0; i--) { const u = ucaklar[i]; u.t += dt / 1.35; if (u.t > 1.25) { sahne.remove(u.g); ucaklar.splice(i, 1); continue; } const e = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }; u.u.visible = u.t < 1; u.e.getPoint(e(u.t), u.u.position); u.e.getPoint(Math.min(1, e(u.t + 0.03)), V); if (u.t < 0.96) u.u.lookAt(V); u.iz.forEach((n, j) => { const q = u.t - (j + 1) * 0.016; n.visible = q > 0 && q < 1; u.e.getPoint(e(q), n.position); }); }
    if (kv) { kv = false; kp.forEach((k, i) => { if (k.o <= 0) { konfeti.setMatrixAt(i, SIFIR); return; } kv = true; k.o -= dt; k.v.y -= 7 * dt; k.v.multiplyScalar(1 - dt * 1.1); k.p.addScaledVector(k.v, dt); if (k.p.y < 0.12) { k.p.y = 0.12; k.v.set(0, 0, 0); } EU.set(k.d.x + k.o * 7, k.d.y + k.o * 5, k.d.z); M.compose(k.p, Q.setFromEuler(EU), V.setScalar(Math.min(1, k.o * 2))); konfeti.setMatrixAt(i, M); }); konfeti.instanceMatrix.needsUpdate = true; }
    hat.render(dt);
    const w = kap.clientWidth, h = kap.clientHeight; for (const p of kisiler.values()) { V.copy(p.kok.position); V.y += p.evde && p.durum !== 'bitti' ? 1.62 : 2.05; V.project(kamera); p.et.style.transform = `translate(${((V.x + 1) / 2 * w).toFixed(1)}px,${((1 - V.y) / 2 * h).toFixed(1)}px) translate(-50%,-100%)`; }
    if (!gorundu) { gorundu = true; kap.classList.add('hazir'); etiketKap.classList.add('hazir'); }
  }
  new ResizeObserver(() => { boyut(); }).observe(kap);
  const isin = new T.Raycaster(); let bas = null;
  r.domElement.addEventListener('pointerdown', (e) => { bas = [e.clientX, e.clientY]; ucus = null; });
  r.domElement.addEventListener('wheel', () => { ucus = null; }, { passive: true });
  r.domElement.addEventListener('pointerup', (e) => { if (!bas || Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 5) return; const k = r.domElement.getBoundingClientRect(); isin.setFromCamera(new T.Vector2((e.clientX - k.left) / k.width * 2 - 1, 1 - (e.clientY - k.top) / k.height * 2), kamera); const v = isin.intersectObjects([...kisiler.values()].map((p) => p.alan))[0]; if (v) sec(v.object.userData.id === 'mudur' ? 'otomatik' : v.object.userData.id); });
  requestAnimationFrame(kare);

  return {
    guncelle(v, secili) {
      const yeni = JSON.stringify([v.ofis, v.ekipler, v.calisanlar.map((c) => [c.id, c.ekip])]), ilk = !ofis;
      if (yeni !== imza) { imza = yeni; insaEt(v); boyut(); const g = genelBakis(); if (ilk && !sakin) uc(g, 3.2, g.p.clone().multiplyScalar(1.5).add(new T.Vector3(-34, 16, 0)), new T.Vector3(0, -8, 0)); else { kamera.position.copy(g.p); kontrol.target.copy(g.h); } }
      const m = kisiler.get('mudur');
      for (const c of [...v.calisanlar, { id: 'mudur', ad: v.ofis.mudur, hazir: true, ...v.mudur }]) {
        const p = kisiler.get(c.id); if (!p) continue;
        if (p.durum !== c.durum) { const once = p.durum; p.durum = c.durum; p.basla = saniye; ekranAyar(p); if (!ilk && c.id !== 'mudur') { if (c.durum === 'calisiyor') ucakAt(m.kok.position, p.ev, p.renk); if (c.durum === 'bitti' && once === 'calisiyor') patlat(p.ev); } }
        const s = secili === (c.id === 'mudur' ? 'otomatik' : c.id); p.secili = s && c.id !== 'mudur';
        p.et.className = `etiket ${p.secili ? 'secili' : ''} ${c.durum}`; p.et.children[1].textContent = c.ad; p.et.children[2].textContent = c.durum === 'calisiyor' ? c.not : c.durum === 'bitti' ? 'Bitti' : c.durum === 'hata' ? 'Hata' : '';
      }
    },
    mod(m) { if (m !== mod) { mod = m; gecis = 0; } },
    odakla(id) { const p = kisiler.get(id); if (!p) return; const h = p.ev.clone().setY(0.9); uc({ h, p: h.clone().add(new T.Vector3(5.6, 6.6, 10.5)) }, 1.4); },
    genel() { uc(genelBakis(), 1.4); },
    sinema(a) { sinema = a; kontrol.autoRotate = a && !sakin; boyut(); uc(genelBakis(), 1.6); },
    bilgi: () => ({ cizim: r.info.render.calls, ucgen: r.info.render.triangles, oran, parilti: parilti.enabled }),
  };
}
