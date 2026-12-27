// Mobilya ve dekor. Hepsi "sabit" gruba girer ve tek ağda birleşir.
import { T, doku, ekle, karis, kure, kutu, mat, parlak, rastgele, silindir, yumusak } from './ortak.js';

const KOYU = '#2d3742', AHSAP = '#c08a55';
export const cam = () => mat('#cfe6ea', { transparent: true, opacity: 0.17, roughness: 0.04, metalness: 0.1, depthWrite: false });

export const zeminler = {
  parke: (g, d) => new T.MeshStandardMaterial({ roughness: 0.42, map: doku(512, 512, (c) => { const r = rastgele(3); for (let y = 0; y < 8; y++) for (let x = -1; x < 3; x++) { c.fillStyle = `hsl(${27 + r() * 6} ${40 + r() * 10}% ${50 + r() * 11}%)`; const o = (y % 2) * 128 + (y % 3) * 40; c.fillRect(x * 256 + o, y * 64, 254, 62); c.globalAlpha = 0.1; for (let i = 0; i < 5; i++) { c.fillStyle = '#3a1f0c'; c.fillRect(x * 256 + o, y * 64 + r() * 60, 254, 1); } c.globalAlpha = 1; } }, [g / 3.2, d / 3.2]) }),
  terazzo: (g, d) => new T.MeshStandardMaterial({ roughness: 0.3, map: doku(512, 512, (c) => { c.fillStyle = '#d9d8d3'; c.fillRect(0, 0, 512, 512); const r = rastgele(5), k = ['#b9b3a8', '#8f9aa0', '#c9a98a', '#efeee9', '#7d8a86']; for (let i = 0; i < 900; i++) { c.fillStyle = k[Math.floor(r() * 5)]; c.beginPath(); c.ellipse(r() * 512, r() * 512, 1 + r() * 5, 1 + r() * 3, r() * 6, 0, 7); c.fill(); } }, [g / 4, d / 4]) }),
  hali: (renk, g, d) => new T.MeshStandardMaterial({ roughness: 1, map: doku(256, 256, (c) => { c.fillStyle = karis(renk, '#d9d5cc', 0.5); c.fillRect(0, 0, 256, 256); const r = rastgele(9); for (let i = 0; i < 9000; i++) { c.fillStyle = r() < 0.5 ? '#ffffff18' : '#00000014'; c.fillRect(r() * 256, r() * 256, 2, 2); } }, [g / 2, d / 2]) }),
};

export function yazi(metin, renk, { yukseklik = 0.5, parla = false, en = 4.6 } = {}) {
  const f = '700 120px "Avenir Next","Segoe UI",system-ui,sans-serif', o = document.createElement('canvas').getContext('2d'); o.font = f;
  const w = Math.ceil(o.measureText(metin).width) + 80;
  const t = doku(w, 190, (c) => { c.font = f; c.textBaseline = 'middle'; c.fillStyle = renk; if (parla) { c.shadowColor = renk; c.shadowBlur = 16; } c.fillText(metin, 40, 100); });
  const b = Math.min(yukseklik * w / 190, en), m = new T.Mesh(new T.PlaneGeometry(b, b * 190 / w), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.userData.en = b; return m;
}

export function bitki(u, x, z, b = 1, tur = 0) {
  silindir(u, 0.27 * b, 0.2 * b, 0.46 * b, ['#e9e4d8', '#b5654a', '#39434d'][tur % 3], x, 0.23 * b, z);
  silindir(u, 0.24 * b, 0.24 * b, 0.03, '#3d2c22', x, 0.455 * b, z);
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, e = 0.32 + (i / n) * 0.62, g = new T.SphereGeometry(0.17 * b, 10, 8); g.scale(0.42, 2.0, 0.13); g.translate(0, 0.32 * b, 0);
    const y = ekle(u, g, ['#3f7a55', '#5b9a68', '#2f6247'][i % 3], x, (0.45 + (i % 4) * 0.07) * b, z); y.rotation.set(0, a, 0); y.rotateX(1.05 - e);
  }
}
export function sandalye(u, x, z, yon, renk = KOYU) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = yon; u.add(g);
  yumusak(g, 0.6, 0.1, 0.56, renk, 0, 0.3, -0.02, 0.045); const s = yumusak(g, 0.56, 0.62, 0.09, renk, 0, 0.74, -0.34, 0.045); s.rotation.x = -0.1;
  silindir(g, 0.035, 0.035, 0.22, '#9aa3aa', 0, 0.16, -0.02, 10);
  for (let i = 0; i < 5; i++) { const k = kutu(g, 0.05, 0.035, 0.3, '#9aa3aa', Math.sin(i * 1.257) * 0.14, 0.05, Math.cos(i * 1.257) * 0.14 - 0.02); k.rotation.y = i * 1.257; }
}
// Karşılıklı iki kişilik ada masa. Kişiler x ekseninde yüz yüze oturur.
export function adaMasa(u, z, renk, iki, n) {
  yumusak(u, 2.5, 0.07, 1.95, '#e8d3b3', 0, 0.78, z, 0.03);
  for (const x of [-1.1, 1.1]) for (const s of [-0.85, 0.85]) kutu(u, 0.06, 0.75, 0.06, KOYU, x, 0.375, z + s);
  kutu(u, 0.05, 0.34, 1.8, karis(renk, '#ffffff', 0.15), 0, 0.98, z);
  for (const s of iki ? [-1, 1] : [-1]) {
    kutu(u, 0.04, 0.28, 0.08, '#8d979f', s * 0.3, 0.94, z); yumusak(u, 0.22, 0.02, 0.32, '#8d979f', s * 0.34, 0.825, z, 0.01);
    yumusak(u, 0.045, 0.62, 1.06, '#20272f', s * 0.33, 1.3, z, 0.02);
    yumusak(u, 0.2, 0.025, 0.56, '#f3f1eb', s * 0.82, 0.827, z, 0.012); yumusak(u, 0.13, 0.03, 0.09, '#f3f1eb', s * 0.82, 0.83, z + 0.42, 0.014);
    silindir(u, 0.052, 0.045, 0.12, renk, s * 0.6, 0.875, z - 0.62, 16);
    if (n % 2) { kutu(u, 0.3, 0.03, 0.22, karis(renk, '#1b2130', 0.4), s * 0.75, 0.83, z + 0.72); kutu(u, 0.27, 0.03, 0.2, '#f2ede2', s * 0.74, 0.86, z + 0.71); }
    else { silindir(u, 0.07, 0.055, 0.1, '#e9e4d8', s * 0.45, 0.865, z + 0.74, 14); kure(u, 0.09, '#4f8f60', s * 0.45, 0.96, z + 0.74); }
  }
  if (!iki) { bitki(u, 1.75, z + 0.4, 0.9, n); yumusak(u, 0.5, 0.5, 0.7, karis(renk, '#ffffff', 0.3), 1.75, 0.25, z - 0.5, 0.05); }
}
export function lamba(u, x, z, boy, yon = 0) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = yon; u.add(g);
  yumusak(g, 0.1, 0.05, boy, '#dfe3e4', 0, 2.72, 0, 0.03); ekle(g, new T.BoxGeometry(0.085, 0.02, boy - 0.08), parlak('#ffd9a0', 0.9, 2.6), 0, 2.68, 0, false);
  for (const s of [-1, 1]) silindir(g, 0.006, 0.006, 0.5, '#aab4ba', 0, 2.98, s * boy * 0.4, 6);
}
function kitaplik(u, x, z, tohum) {
  const r = rastgele(tohum + 11), g = 1.7; kutu(u, g, 1.9, 0.04, karis(AHSAP, '#3a2415', 0.35), x, 0.95, z - 0.15);
  for (const s of [-1, 0, 1]) kutu(u, 0.045, 1.9, 0.36, AHSAP, x + s * g / 2, 0.95, z);
  for (let i = 0; i < 5; i++) kutu(u, g, 0.045, 0.36, AHSAP, x, 0.03 + i * 0.46, z);
  for (let i = 0; i < 4; i++) for (const s of [0, 1]) { let p = 0.05; if (r() < 0.2) { kure(u, 0.13, '#e8b04a', x - g / 2 + s * g / 2 + 0.42, 0.19 + i * 0.46, z); continue; } while (p < 0.68) { const w = 0.045 + r() * 0.05, y = 0.24 + r() * 0.12; kutu(u, w, y, 0.22, ['#d9583b', '#2f7f79', '#4c62b8', '#c98a1b', '#efe9dc', '#7a4c6d', '#33404c'][Math.floor(r() * 7)], x - g / 2 + s * g / 2 + p + w / 2, 0.055 + i * 0.46 + y / 2, z + 0.03); p += w + 0.006; if (r() < 0.12) p += 0.14; } }
}
function pano(u, x, z, tohum) {
  const r = rastgele(tohum + 4); yumusak(u, 2.0, 1.2, 0.05, '#fbfbf8', x, 1.35, z, 0.02); for (const s of [-1, 1]) { kutu(u, 0.05, 1.95, 0.05, '#8d979f', x + s * 0.98, 0.98, z - 0.02); kutu(u, 0.06, 0.04, 0.6, '#8d979f', x + s * 0.98, 0.03, z); }
  for (let i = 0; i < 4; i++) { kutu(u, 0.38, 0.035, 0.01, KOYU, x - 0.72 + i * 0.48, 1.83, z + 0.03); for (let k = 0; k < 2 + Math.floor(r() * 2.9); k++) kutu(u, 0.3, 0.19, 0.012, ['#f7c948', '#f2856d', '#7cc6b8', '#8fa8ef'][Math.floor(r() * 4)], x - 0.72 + i * 0.48, 1.68 - k * 0.235, z + 0.034).rotation.z = (r() - 0.5) * 0.12; }
}
function sunucular(u, x, z, renk) {
  for (const s of [0, 1]) { yumusak(u, 0.72, 1.95, 0.5, '#1f262e', x - 0.4 + s * 0.8, 0.98, z, 0.03); for (let i = 0; i < 9; i++) { kutu(u, 0.6, 0.15, 0.02, '#333e49', x - 0.4 + s * 0.8, 0.25 + i * 0.19, z + 0.255); kutu(u, 0.24, 0.02, 0.012, parlak(['#54e0b0', '#62b6ff', renk][(i + s) % 3], 1, 3), x - 0.5 + s * 0.8, 0.25 + i * 0.19, z + 0.268, false); kutu(u, 0.025, 0.025, 0.012, parlak('#ffb454', 1, 3), x - 0.18 + s * 0.8, 0.25 + i * 0.19, z + 0.268, false); } }
}
function studyo(u, x, z, renk) {
  const f = ekle(u, new T.CylinderGeometry(1.15, 1.15, 1.9, 24, 1, true, Math.PI - 0.62, 1.24), mat(karis(renk, '#ffffff', 0.35), { side: T.DoubleSide }), x - 0.2, 0.98, z + 1.02); f.castShadow = false;
  const uc = (a, b, y) => { for (let i = 0; i < 3; i++) { const k = silindir(u, 0.016, 0.016, y, '#3a444f', a + Math.sin(i * 2.09) * 0.13, y / 2, b + Math.cos(i * 2.09) * 0.13, 6); k.rotation.set(-Math.cos(i * 2.09) * 0.2, 0, Math.sin(i * 2.09) * 0.2); } };
  uc(x + 0.95, z + 0.1, 1.7); const s = yumusak(u, 0.62, 0.62, 0.16, '#20272f', x + 0.95, 1.85, z + 0.1, 0.03); s.rotation.y = -0.6; const e = ekle(u, new T.BoxGeometry(0.54, 0.54, 0.02), parlak('#fff0d8', 1, 2.4), x + 0.9, 1.85, z + 0.19, false); e.rotation.y = -0.6;
  yumusak(u, 0.44, 0.42, 0.44, '#f1ede4', x - 0.2, 0.21, z + 0.35, 0.05); kure(u, 0.17, '#e8b04a', x - 0.2, 0.6, z + 0.35);
}
export function dekor(u, i, x, z, renk) { [kitaplik, pano, (a, b, c) => sunucular(a, b, c, renk), (a, b, c) => studyo(a, b, c, renk)][i % 4](u, x, z, i); }

export function tablo(u, x, y, z, i, yon = 0) {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = yon; u.add(g); const k = [['#f0b67f', '#d9583b', '#29434e'], ['#bfd7c8', '#2f7f79', '#f3e3c3'], ['#cdd4f2', '#4c62b8', '#f2856d']][i % 3];
  yumusak(g, 0.86, 1.1, 0.05, '#2a2622', 0, 0, 0, 0.015); kutu(g, 0.76, 1.0, 0.02, k[0], 0, 0, 0.025); ekle(g, new T.CylinderGeometry(0.22, 0.22, 0.012, 26), k[1], 0.06, 0.16, 0.036, false).rotation.x = Math.PI / 2; kutu(g, 0.76, 0.3, 0.012, k[2], 0, -0.35, 0.034);
}
export function sefMasa(u, z) {
  const c = '#6d432a'; yumusak(u, 2.7, 0.09, 1.05, c, 0, 0.78, z, 0.03); kutu(u, 2.4, 0.6, 0.05, karis(c, '#000000', 0.25), 0, 0.42, z + 0.35); for (const s of [-1, 1]) yumusak(u, 0.5, 0.72, 0.85, c, s * 1.05, 0.38, z, 0.03);
  yumusak(u, 0.62, 0.02, 0.42, '#c3c9ce', 0, 0.835, z - 0.05, 0.008); const k = yumusak(u, 0.62, 0.4, 0.02, '#c3c9ce', 0, 1.02, z + 0.2, 0.008); k.rotation.x = 0.25;
  kutu(u, 0.36, 0.025, 0.46, '#f5f2ea', -0.75, 0.84, z); silindir(u, 0.09, 0.11, 0.03, '#b98a3c', 0.85, 0.84, z - 0.1, 18); silindir(u, 0.015, 0.015, 0.4, '#b98a3c', 0.85, 1.04, z - 0.1, 8); const l = ekle(u, new T.CylinderGeometry(0.09, 0.19, 0.17, 20), parlak('#5fc79c', 0.8, 1.7), 0.85, 1.27, z - 0.1, false); l.castShadow = false;
}
export function koltuk(u, x, z, yon, renk, boy = 3.0) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = yon; u.add(g);
  yumusak(g, boy, 0.24, 0.95, karis(renk, '#000000', 0.12), 0, 0.17, 0, 0.08); const n = Math.round(boy); for (let i = 0; i < n; i++) { const w = (boy - 0.3) / n, a = -boy / 2 + 0.15 + w * (i + 0.5); yumusak(g, w - 0.03, 0.17, 0.76, renk, a, 0.31, 0.06, 0.07); const s = yumusak(g, w - 0.03, 0.5, 0.22, renk, a, 0.6, -0.33, 0.09); s.rotation.x = -0.14; }
  for (const s of [-1, 1]) yumusak(g, 0.2, 0.46, 0.95, karis(renk, '#000000', 0.12), s * (boy / 2), 0.33, 0, 0.09); yumusak(g, 0.42, 0.4, 0.14, '#f3c65a', boy / 2 - 0.45, 0.6, -0.12, 0.07).rotation.set(-0.3, 0, 0.2);
}
export function toplanti(u, d) {
  const h = ekle(u, new T.CylinderGeometry(1, 1, 0.03, 48), mat('#8aa7b8', { roughness: 1 }), 0, 0.075, 0.2, false); h.scale.set(3.0, 1, d * 0.36);
  yumusak(u, 3.6, 0.08, 1.4, '#e8d3b3', 0, 0.78, 0.2, 0.035); for (const s of [-1, 1]) yumusak(u, 0.14, 0.74, 0.9, KOYU, s * 1.2, 0.38, 0.2, 0.03);
  for (const s of [-1.15, 0, 1.15]) { sandalye(u, s, -0.95, 0, '#d9583b'); sandalye(u, s, 1.35, Math.PI, '#2f7f79'); }
  for (const [a, b] of [[-1, 0.4], [0.3, -0.05], [1.2, 0.45]]) { kutu(u, 0.28, 0.02, 0.38, '#fbfaf5', a, 0.83, b).rotation.y = a; silindir(u, 0.05, 0.045, 0.11, '#ffffff', a + 0.35, 0.875, b - 0.1, 14); }
}
export function mutfak(u, x, z) {
  yumusak(u, 4.3, 0.86, 0.72, '#2f4a4b', x, 0.43, z, 0.03); yumusak(u, 4.4, 0.07, 0.8, '#efe8db', x, 0.89, z, 0.025); for (let i = 0; i < 6; i++) kutu(u, 0.3, 0.025, 0.03, '#d3a24a', x - 1.8 + i * 0.72, 0.72, z + 0.375);
  yumusak(u, 0.66, 0.6, 0.5, '#c9ced2', x - 1.2, 1.22, z, 0.05); kutu(u, 0.5, 0.12, 0.02, '#1d242b', x - 1.2, 1.4, z + 0.255); kutu(u, 0.06, 0.03, 0.012, parlak('#5df0b0', 1, 3), x - 1.35, 1.4, z + 0.268, false); kutu(u, 0.4, 0.2, 0.2, '#1d242b', x - 1.2, 1.05, z + 0.2); silindir(u, 0.055, 0.045, 0.1, '#ffffff', x - 1.2, 0.98, z + 0.28, 14);
  for (let i = 0; i < 4; i++) silindir(u, 0.055, 0.045, 0.11, ['#d9583b', '#ffffff', '#4c62b8', '#c98a1b'][i], x - 0.55 + i * 0.17, 0.98, z - 0.1, 14);
  const k = silindir(u, 0.26, 0.17, 0.12, '#e9e4d8', x + 0.75, 0.98, z); k.receiveShadow = true; for (let i = 0; i < 6; i++) kure(u, 0.09, ['#e2543a', '#f0a53a', '#8fb84a'][i % 3], x + 0.75 + Math.cos(i * 1.05) * 0.13, 1.08 + (i % 2) * 0.05, z + Math.sin(i * 1.05) * 0.13);
  yumusak(u, 0.82, 1.95, 0.74, '#e6563f', x + 2.7, 0.98, z, 0.1); kutu(u, 0.8, 0.02, 0.02, '#8e2c1c', x + 2.7, 1.32, z + 0.37); for (const y of [1.55, 1.05]) kutu(u, 0.04, 0.3, 0.05, '#f0e6d6', x + 2.4, y, z + 0.39);
}
export function atari(u, x, z) {
  yumusak(u, 0.86, 0.95, 0.75, '#3b2a63', x, 0.48, z, 0.04); yumusak(u, 0.86, 1.05, 0.55, '#3b2a63', x, 1.42, z - 0.1, 0.05); yumusak(u, 0.86, 0.3, 0.7, '#4c377e', x, 2.02, z - 0.02, 0.04); ekle(u, new T.BoxGeometry(0.72, 0.18, 0.02), parlak('#ff5fa8', 1, 3), x, 2.02, z + 0.34, false);
  const p = yumusak(u, 0.8, 0.06, 0.34, '#1d1833', x, 0.98, z + 0.36, 0.02); p.rotation.x = 0.2; silindir(u, 0.015, 0.015, 0.14, '#cccccc', x - 0.2, 1.06, z + 0.36, 8); kure(u, 0.045, '#e2543a', x - 0.2, 1.14, z + 0.36); for (const s of [0.05, 0.18, 0.31]) silindir(u, 0.035, 0.035, 0.03, parlak('#ffd24a', 1, 2), x + s, 1.02, z + 0.36, 12);
}
export function pinpon(u, x, z) {
  yumusak(u, 1.55, 0.06, 2.8, '#1f6f78', x, 0.78, z, 0.015); kutu(u, 1.5, 0.004, 0.03, '#ffffff', x, 0.813, z, false); kutu(u, 0.02, 0.004, 2.75, '#ffffff', x, 0.813, z, false); for (const s of [-1, 1]) { kutu(u, 0.03, 0.004, 2.75, '#ffffff', x + s * 0.74, 0.813, z, false); for (const k of [-1, 1]) kutu(u, 0.07, 0.75, 0.07, KOYU, x + s * 0.6, 0.375, z + k * 1.1); }
  kutu(u, 1.7, 0.16, 0.015, mat('#ffffff', { transparent: true, opacity: 0.55 }), x, 0.89, z, false);
}
export function bistro(u, x, z) { silindir(u, 0.42, 0.42, 0.05, '#efe8db', x, 1.08, z, 30); silindir(u, 0.035, 0.035, 1.05, KOYU, x, 0.53, z, 10); silindir(u, 0.26, 0.3, 0.04, KOYU, x, 0.02, z, 26); silindir(u, 0.05, 0.06, 0.16, '#d9583b', x, 1.18, z, 14); for (let i = 0; i < 5; i++) kure(u, 0.05, ['#f7c948', '#ffffff', '#f2856d'][i % 3], x + Math.cos(i * 1.26) * 0.07, 1.33 + (i % 2) * 0.05, z + Math.sin(i * 1.26) * 0.07); }
