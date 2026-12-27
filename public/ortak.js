// Ortak malzeme, şekil ve doku yardımcıları.
import * as T from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
export { T };

const depo = new Map();
export function mat(renk, ek = {}) {
  const k = renk + JSON.stringify(ek);
  if (!depo.has(k)) depo.set(k, new T.MeshStandardMaterial({ color: renk, roughness: 0.72, ...ek }));
  return depo.get(k);
}
// Gece parlayan yüzeyler: guc, sahne moduna göre çarpılır.
export const isiklar = [];
export function parlak(renk, gunduz = 0.4, gece = 2.4) {
  const k = `parlak${renk}${gunduz}${gece}`;
  if (!depo.has(k)) { const m = new T.MeshBasicMaterial({ color: renk }); isiklar.push({ m, taban: new T.Color(renk), gunduz, gece }); depo.set(k, m); }
  return depo.get(k);
}
export const karis = (a, b, o) => '#' + new T.Color(a).lerp(new T.Color(b), o).getHexString();

export function ekle(ust, geo, malzeme, x = 0, y = 0, z = 0, golge = true) {
  const o = new T.Mesh(geo, typeof malzeme === 'string' ? mat(malzeme) : malzeme);
  o.position.set(x, y, z); o.castShadow = golge; o.receiveShadow = true; ust.add(o); return o;
}
export const kutu = (ust, g, y, d, m, x, yy, z, golge) => ekle(ust, new T.BoxGeometry(g, y, d), m, x, yy, z, golge);
export const yumusak = (ust, g, y, d, m, x, yy, z, r = 0.06) => ekle(ust, new RoundedBoxGeometry(g, y, d, 3, Math.min(r, g / 2.01, y / 2.01, d / 2.01)), m, x, yy, z);
export const silindir = (ust, r1, r2, y, m, x, yy, z, n = 24) => ekle(ust, new T.CylinderGeometry(r1, r2, y, n), m, x, yy, z);
export const kure = (ust, r, m, x, y, z) => ekle(ust, new T.SphereGeometry(r, 22, 16), m, x, y, z);

export function doku(g, y, ciz, tekrar) {
  const c = document.createElement('canvas'); c.width = g; c.height = y; ciz(c.getContext('2d'), g, y);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  if (tekrar) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...tekrar); }
  return t;
}
export function rastgele(tohum) { let s = tohum * 9301 + 49297; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

// Duran parçaları malzemeye göre tek ağda toplar; yüzlerce çizim çağrısı birkaç düzineye iner.
export function birlestir(grup) {
  grup.updateMatrixWorld(true);
  const kume = new Map(), ters = grup.matrixWorld.clone().invert();
  grup.traverse((o) => {
    if (!o.isMesh) return;
    const k = `${o.material.uuid}|${o.castShadow}|${o.renderOrder}`;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
    g.applyMatrix4(o.matrixWorld.clone().premultiply(ters)); o.geometry.dispose();
    if (!kume.has(k)) kume.set(k, { m: o.material, golge: o.castShadow, sira: o.renderOrder, liste: [] });
    kume.get(k).liste.push(g);
  });
  grup.clear();
  for (const { m, golge, sira, liste } of kume.values()) {
    const o = new T.Mesh(mergeGeometries(liste), m); liste.forEach((g) => g.dispose());
    o.castShadow = golge; o.receiveShadow = true; o.renderOrder = sira; grup.add(o);
  }
}
