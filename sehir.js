// Ofisin altındaki şehir: binalar, pencereler, akan trafik ve kulenin gövdesi.
import { T, rastgele } from './ortak.js';

const ZEMIN = -44, ARALIK = 10.5;
export const sehirAyar = { gece: { value: 0 }, zaman: { value: 0 } };

// Pencereleri dünya konumundan hesaplar; doku gerekmez, her bina farklı görünür.
function pencereli(m) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uGece = sehirAyar.gece;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDunya; varying vec3 vYon;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 dny = vec4(transformed, 1.0); vec3 yn = objectNormal;
        #ifdef USE_INSTANCING
          dny = instanceMatrix * dny;
        #endif
        vDunya = (modelMatrix * dny).xyz; vYon = yn;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vDunya; varying vec3 vYon; uniform float uGece;
      float karma(vec2 p){ p = fract(p * vec2(127.31, 311.7)); p += dot(p, p + 34.53); return fract(p.x * p.y); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (abs(vYon.y) < 0.5) {
          vec2 yuz = vec2(abs(vYon.x) > 0.5 ? vDunya.z : vDunya.x, vDunya.y) / vec2(0.62, 0.95);
          vec2 ic = fract(yuz), no = floor(yuz) + floor(vDunya.xz / ${ARALIK.toFixed(1)}) * 17.0 + vYon.xz * 5.0;
          float cam = step(0.2, ic.x) * step(ic.x, 0.8) * step(0.26, ic.y) * step(ic.y, 0.8), h = karma(no);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.55 + vec3(0.02, 0.05, 0.08), cam * 0.8);
          vec3 isik = mix(vec3(1.0, 0.62, 0.28), vec3(0.65, 0.82, 1.0), step(0.8, karma(no + 9.0)));
          totalEmissiveRadiance += isik * cam * step(1.0 - 0.3 * uGece, h) * (0.15 + karma(no + 3.0) * 0.6) * uGece * smoothstep(-52.0, -14.0, vDunya.y) * smoothstep(0.0, -3.5, vDunya.y);
        }`);
  };
  return m;
}

export function sehirKur(sahne) {
  const r = rastgele(7), N = 13, liste = [];
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
    const x = i * ARALIK, z = j * ARALIK, u = Math.hypot(x, z);
    if (u > N * ARALIK) continue;
    const parca = r() < 0.35 ? 2 : 1;
    for (let p = 0; p < parca; p++) {
      const g = parca === 1 ? 5.6 + r() * 2 : 3.2 + r() * 0.6, d = 5.4 + r() * 2.2;
      // Yakındaki binalar alçak kalır ki ofisin önünü kapatmasın.
      const tavan = u < 45 ? 14 : 27, y = 7 + Math.pow(r(), 1.7) * tavan;
      liste.push([x + (parca === 1 ? 0 : (p - 0.5) * 4.1), z, g, d, y]);
      if (r() < 0.45) liste.push([x + (parca === 1 ? 0 : (p - 0.5) * 4.1), z, g * 0.55, d * 0.55, y + 2 + r() * 3]);
    }
  }
  const bina = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), pencereli(new T.MeshLambertMaterial()), liste.length), m = new T.Matrix4(), q = new T.Quaternion();
  const renk = ['#9fb4c9', '#d9c4a8', '#7f97b3', '#ece3d4', '#c98f74', '#a8b8b4'];
  liste.forEach(([x, z, g, d, y], i) => { bina.setMatrixAt(i, m.compose(new T.Vector3(x, ZEMIN + y / 2, z), q, new T.Vector3(g, y, d))); bina.setColorAt(i, new T.Color(renk[Math.floor(r() * renk.length)])); });
  sahne.add(bina);
  const zemin = new T.Mesh(new T.PlaneGeometry(900, 900), new T.MeshLambertMaterial({ color: '#66727c' })); zemin.rotation.x = -Math.PI / 2; zemin.position.y = ZEMIN; sahne.add(zemin);

  // Trafik: her araç bir nokta, konumu ekran kartında hesaplanır.
  const A = 1100, yol = new Float32Array(A * 4), kn = new Float32Array(A * 3);
  for (let i = 0; i < A; i++) yol.set([r() < 0.5 ? 0 : 1, (Math.floor(r() * 2 * N) - N + 0.5) * ARALIK, r() * 280, (r() < 0.5 ? -1 : 1) * (4 + r() * 4)], i * 4);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(kn, 3)); g.setAttribute('yol', new T.BufferAttribute(yol, 4));
  const trafik = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uGece: sehirAyar.gece, uZaman: sehirAyar.zaman },
    vertexShader: `attribute vec4 yol; uniform float uZaman; varying vec3 vR; varying float vF;
      void main(){ float s = mod(yol.z + uZaman * yol.w, 280.0) - 140.0, e = yol.y + sign(yol.w) * 0.55; vec3 p = yol.x < 0.5 ? vec3(s, ${ZEMIN + 0.4}, e) : vec3(e, ${ZEMIN + 0.4}, s);
      vR = yol.w > 0.0 ? vec3(1.0, 0.85, 0.6) : vec3(1.0, 0.16, 0.08); vec4 v = modelViewMatrix * vec4(p, 1.0); vF = exp(-pow(-v.z * 0.0062, 2.0)); gl_PointSize = 420.0 / -v.z; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `uniform float uGece; varying vec3 vR; varying float vF; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vR * 2.2, smoothstep(0.5, 0.05, d) * uGece * vF); }` }));
  trafik.frustumCulled = false; sahne.add(trafik);
}

export function kule(g, d) {
  const o = new T.Mesh(new T.BoxGeometry(g, -ZEMIN, d), pencereli(new T.MeshLambertMaterial({ color: '#6d8199' }))); o.position.y = ZEMIN / 2 - 0.7; return o;
}
