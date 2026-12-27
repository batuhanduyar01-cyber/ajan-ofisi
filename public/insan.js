// Çalışan karakteri: oturur, yazar, yürür, sevinir.
import { T, ekle, kure, mat, karis, yumusak } from './ortak.js';

const TEN = ['#f2c6a0', '#d79c6c', '#a56b45', '#f5d2b3', '#7a4a31', '#c98a5b'], SAC = ['#2a201d', '#6a3f27', '#c8964a', '#15161b', '#8f3a24', '#4a3b63'];
const PANT = ['#2c3547', '#46403c', '#31443f', '#56607a'];
const yuv = (u, a) => ekle(u, new T.CapsuleGeometry(...a, 5, 14), a[2], 0, 0, 0);

export function insan(renk, n, sef) {
  const kok = new T.Group(), govde = new T.Group(); kok.add(govde);
  const ust = mat(sef ? '#20262f' : [renk, karis(renk, '#ffffff', 0.42), karis(renk, '#1b2130', 0.35)][n % 3], { roughness: 0.85 }), ten = mat(TEN[(n * 5 + 1) % TEN.length], { roughness: 0.6 }), sac = mat(SAC[(n * 7 + 2) % SAC.length], { roughness: 0.55 }), pant = mat(sef ? '#20262f' : PANT[n % PANT.length]), kundura = mat(sef ? '#3b2418' : '#f4f2ec');
  const kapsul = (u, r, h, m, x, y, z) => ekle(u, new T.CapsuleGeometry(r, h, 5, 14), m, x, y, z);

  const profil = [[0, 0], [0.25, 0.01], [0.285, 0.1], [0.275, 0.3], [0.245, 0.5], [0.17, 0.62], [0.09, 0.67], [0, 0.68]].map(([a, b]) => new T.Vector2(a, b));
  const t = ekle(govde, new T.LatheGeometry(profil, 26), ust, 0, 0.7, 0); t.scale.z = 0.84;
  if (sef) { ekle(govde, new T.ConeGeometry(0.1, 0.24, 4), '#ffffff', 0, 1.2, 0.17).rotation.x = Math.PI - 0.2; yumusak(govde, 0.055, 0.26, 0.03, '#d9583b', 0, 1.13, 0.215, 0.012); }
  else if (n % 3 === 1) ekle(govde, new T.TorusGeometry(0.15, 0.05, 8, 22), ust, 0, 1.33, -0.02).rotation.x = 1.4;

  const bacak = [-1, 1].map((s) => {
    const k = new T.Group(); k.position.set(0.135 * s, 0.74, 0); kapsul(k, 0.105, 0.24, pant, 0, -0.17, 0);
    const d = new T.Group(); d.position.y = -0.35; kapsul(d, 0.085, 0.22, pant, 0, -0.14, 0); yumusak(d, 0.17, 0.12, 0.3, kundura, 0, -0.32, 0.055, 0.055); k.add(d); govde.add(k); return { k, d };
  });
  const kol = [-1, 1].map((s) => {
    const k = new T.Group(); k.position.set(0.285 * s, 1.25, 0); kapsul(k, 0.078, 0.2, ust, 0, -0.13, 0);
    const d = new T.Group(); d.position.y = -0.28; kapsul(d, 0.066, 0.18, n % 4 === 3 ? ten : ust, 0, -0.12, 0); kure(d, 0.078, ten, 0, -0.27, 0); k.add(d); govde.add(k); return { k, d };
  });

  const bas = new T.Group(); bas.position.y = 1.4; govde.add(bas);
  ekle(bas, new T.CylinderGeometry(0.085, 0.095, 0.12, 14), ten, 0, 0, 0);
  const y = kure(bas, 0.29, ten, 0, 0.29, 0); y.scale.set(1, 1.04, 0.96);
  for (const s of [-1, 1]) {
    const g = kure(bas, 0.036, mat('#1c1a1c', { roughness: 0.2 }), 0.1 * s, 0.3, 0.262); g.scale.set(0.9, 1.25, 0.5);
    kure(bas, 0.05, ten, 0.285 * s, 0.28, 0.0);
    const ya = kure(bas, 0.045, mat(karis(TEN[(n * 5 + 1) % TEN.length], '#ef6a5a', 0.35)), 0.165 * s, 0.215, 0.215); ya.scale.set(1, 0.6, 0.4);
    ekle(bas, new T.CapsuleGeometry(0.012, 0.07, 3, 8), sac, 0.1 * s, 0.385, 0.262).rotation.z = Math.PI / 2 + 0.12 * s;
  }
  const ag = ekle(bas, new T.TorusGeometry(0.052, 0.013, 6, 16, Math.PI), '#8d3f38', 0, 0.2, 0.268); ag.rotation.z = Math.PI;
  // Saç modelleri
  const kep = ekle(bas, new T.SphereGeometry(0.315, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.53), sac, 0, 0.315, -0.025); kep.rotation.x = -0.36;
  const model = sef ? 4 : n % 5;
  if (model === 0) { const p = kure(bas, 0.17, sac, 0.09, 0.55, 0.12); p.scale.set(1.5, 0.6, 0.9); p.rotation.z = -0.2; }
  if (model === 1) kure(bas, 0.14, sac, 0, 0.66, -0.08);
  if (model === 2) { const u = ekle(bas, new T.CapsuleGeometry(0.25, 0.22, 6, 18), sac, 0, 0.17, -0.12); u.scale.set(1.12, 1, 0.75); }
  if (model === 3) for (let i = 0; i < 11; i++) kure(bas, 0.12, sac, Math.cos(i * 2.4) * 0.2, 0.48 + (i % 3) * 0.06, Math.sin(i * 2.4) * 0.2 - 0.04);
  if (model === 4) { const p = kure(bas, 0.2, sac, -0.05, 0.53, 0.08); p.scale.set(1.35, 0.5, 1.05); }
  if (n % 4 === 2 || sef) { for (const s of [-1, 1]) ekle(bas, new T.TorusGeometry(0.075, 0.011, 8, 22), mat('#1d2128', { roughness: 0.3 }), 0.1 * s, 0.3, 0.285); }
  if (n % 4 === 1 && !sef) { ekle(bas, new T.TorusGeometry(0.325, 0.026, 8, 26, Math.PI), '#262b33', 0, 0.3, 0); for (const s of [-1, 1]) ekle(bas, new T.CylinderGeometry(0.09, 0.09, 0.07, 18), mat(renk), 0.325 * s, 0.28, 0).rotation.z = Math.PI / 2; }
  const fincan = ekle(kol[1].d, new T.CylinderGeometry(0.06, 0.05, 0.12, 14), '#ffffff', 0, -0.31, 0.07); fincan.visible = false; fincan.rotation.x = 1.6;

  // Hedef duruşa yumuşak geçiş
  const poz = { kalca: 0, bk: [0, 0], bd: [0, 0], kk: [0, 0], kd: [0, 0], kz: 0.1, bx: 0, by: 0, y: 0 };
  return { kok, fincan, uygula(d, t, dt) {
    const h = { kalca: 0, bk: [0, 0], bd: [0, 0], kk: [0.04, 0.04], kd: [-0.15, -0.15], kz: 0.12, bx: 0, by: 0, y: 0 }, f = n * 1.7;
    if (d === 'yaz' || d === 'otur' || d === 'uzgun' || d === 'kanepe') { h.kalca = d === 'kanepe' ? -0.36 : -0.3; h.bk = [-1.5, -1.5]; h.bd = [1.45, 1.45]; }
    if (d === 'yaz') { h.kk = [-1.0 + Math.sin(t * 13 + f) * 0.05, -1.0 + Math.sin(t * 11 + f * 2) * 0.05]; h.kd = [-0.72 + Math.sin(t * 19 + f) * 0.08, -0.72 + Math.sin(t * 17) * 0.08]; h.bx = 0.1 + Math.sin(t * 1.3 + f) * 0.05; h.by = Math.sin(t * 0.6 + f) * 0.16; }
    if (d === 'otur') { h.kk = [-0.62, -0.62]; h.kd = [-0.98, -0.98]; h.bx = Math.sin(t * 0.5 + f) * 0.05; h.by = Math.sin(t * 0.33 + f) * 0.4; h.y = Math.sin(t * 1.5 + f) * 0.006; }
    if (d === 'kanepe') { h.kk = [-0.35, -1.0]; h.kd = [-0.8, -1.5]; h.by = Math.sin(t * 0.5 + f) * 0.45; }
    if (d === 'uzgun') { h.kk = [-1.3, -1.3]; h.kd = [-1.9, -1.9]; h.bx = 0.45; }
    if (d === 'yuru') { const s = Math.sin(t * 9 + f); h.bk = [s * 0.62, -s * 0.62]; h.bd = [Math.max(0, -s) * 0.8 + 0.05, Math.max(0, s) * 0.8 + 0.05]; h.kk = [-s * 0.5, s * 0.5]; h.kd = [-0.4, -0.4]; h.y = Math.abs(Math.cos(t * 9 + f)) * 0.045; }
    if (d === 'icki') { h.kk = [0.05, -0.75 - Math.max(0, Math.sin(t * 0.8 + f) - 0.6) * 1.2]; h.kd = [-0.15, -1.45]; h.by = Math.sin(t * 0.7 + f) * 0.35; }
    if (d === 'oyna') { h.kk = [-0.8, -0.8]; h.kd = [-0.7 + Math.sin(t * 15) * 0.1, -0.7 + Math.sin(t * 12) * 0.1]; h.bx = 0.12; h.y = Math.sin(t * 6) * 0.01; }
    if (d === 'raket') { const s = Math.sin(t * 4.2 + (n % 2) * Math.PI); h.kk = [-0.3, -0.8 - s * 0.6]; h.kd = [-0.8, -0.8]; h.y = Math.abs(s) * 0.03; h.bk = [-0.15, 0.15]; h.bd = [0.3, 0.3]; }
    if (d === 'sevin') { h.kk = [-2.9, -2.9]; h.kd = [-0.2, -0.2]; h.kz = 0.35; h.y = Math.abs(Math.sin(t * 7)) * 0.26; h.bx = -0.15; }
    const a = 1 - Math.exp(-dt * 11), g = (x, z) => x + (z - x) * a;
    for (const k of ['kalca', 'kz', 'bx', 'by', 'y']) poz[k] = g(poz[k], h[k]);
    for (const k of ['bk', 'bd', 'kk', 'kd']) for (const i of [0, 1]) poz[k][i] = g(poz[k][i], h[k][i]);
    govde.position.y = poz.kalca + poz.y; bas.rotation.set(poz.bx, poz.by, 0);
    for (const i of [0, 1]) { bacak[i].k.rotation.x = poz.bk[i]; bacak[i].d.rotation.x = poz.bd[i]; kol[i].k.rotation.set(poz.kk[i], 0, (i ? 1 : -1) * poz.kz); kol[i].d.rotation.x = poz.kd[i]; }
    fincan.visible = d === 'icki' ;
  } };
}
