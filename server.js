// Ajan Ofisi sunucusu. Bağımlılık yok; yalnızca bu bilgisayardan erişilir.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { hazirla, oku } from './config.js';
import { claudeBul, calisanArgs, calistir, mudurArgs, ortam, planOku } from './motor.js';
import { zamaniGelen } from './rutin.js';

const KOK = process.env.OFIS_KOK || path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const VERI = path.join(KOK, 'veri');
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8' };
const BITMEYEN = new Set(['sirada', 'planlaniyor', 'calisiyor']);

const jsonOku = (d, v) => { try { return JSON.parse(fs.readFileSync(path.join(VERI, d), 'utf8')); } catch { return v; } };
const jsonYaz = (d, v) => { const h = path.join(VERI, d); fs.writeFileSync(h + '.yeni', JSON.stringify(v, null, 1), { mode: 0o600 }); fs.renameSync(h + '.yeni', h); };

hazirla(KOK);
let ayar;
try { ayar = oku(KOK); } catch (e) { console.error('HATA: ' + e.message); process.exit(1); }

if (process.argv.includes('--kontrol')) {
  const c = claudeBul(ayar);
  console.log(`Claude Code: ${c || 'BULUNAMADI (claudeYolu ayarını yazın)'}`);
  console.log(`Hazır çalışan: ${ayar.calisanlar.filter((x) => x.hazir).length} / ${ayar.calisanlar.length}`);
  if (process.env.ANTHROPIC_API_KEY) console.log(ayar.ucretliApi ? 'UYARI: ANTHROPIC_API_KEY kullanılacak, görevler ücretli API hesabına yazılır.' : 'Bilgi: ANTHROPIC_API_KEY tanımlı ama ofis onu kullanmaz, aboneliğinizle çalışır.');
  ayar.hatalar.forEach((h) => console.log('HATA: ' + h));
  if (!ayar.hatalar.length) console.log('Ayarlar geçerli.');
  process.exit(ayar.hatalar.length || !c ? 1 : 0);
}

fs.mkdirSync(VERI, { recursive: true });
let gorevler = jsonOku('gorevler.json', []);
const rutinKayit = jsonOku('rutinler.json', {});
for (const g of gorevler) if (BITMEYEN.has(g.durum)) { g.durum = 'hata'; g.rapor = 'Ofis kapandığı için yarıda kaldı.'; }
const durumlar = new Map();   // çalışan id -> { durum, not }
const kuyruk = new Map();     // çalışan id -> Promise
const surec = new Map();      // görev id -> { durdur }
const dinleyen = new Set();

const maske = (v) => {
  if (!ayar.gizliAdlar.length) return v;
  if (typeof v === 'string') return ayar.gizliAdlar.reduce((s, [a, b]) => s.replaceAll(a, b), v);
  if (Array.isArray(v)) return v.map(maske);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, maske(x)]));
  return v;
};
const gorunum = () => maske({
  ofis: { ad: ayar.ad, mudur: ayar.mudur.ad }, ekipler: ayar.ekipler, hatalar: ayar.hatalar,
  claudeVar: Boolean(claudeBul(ayar)), apiUyari: ayar.ucretliApi && Boolean(process.env.ANTHROPIC_API_KEY),
  mudur: durumlar.get('mudur') ?? { durum: 'bosta', not: '' },
  calisanlar: ayar.calisanlar.map((c) => ({ id: c.id, no: c.no, ad: c.ad || `Çalışan ${c.no}`, aciklama: c.aciklama, ekip: c.ekip, model: c.model, hazir: c.hazir, hatali: c.hatali, yazar: c.araclar.includes('Write') || c.araclar.includes('Edit'), rutin: c.rutinler.map((r) => `${r.ad} (${r.saat})`), ...(durumlar.get(c.id) ?? { durum: 'bosta', not: '' }) })),
  gorevler: gorevler.slice(-40).reverse(),
  token: gorevler.reduce((t, g) => t + (g.token || 0), 0),
});
let bekleyen = null;
const yay = () => { bekleyen ??= setTimeout(() => { bekleyen = null; const v = `data: ${JSON.stringify(gorunum())}\n\n`; dinleyen.forEach((r) => r.write(v)); }, 60); };
const kaydet = () => { gorevler = gorevler.slice(-500); jsonYaz('gorevler.json', gorevler.filter((g) => !g.demo)); yay(); };
const durum = (id, d, not = '') => { durumlar.set(id, { durum: d, not }); yay(); };
const dinlen = (id, d) => { durum(id, d); setTimeout(() => { if (durumlar.get(id)?.durum === d) durum(id, 'bosta'); }, 6000).unref(); };
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

function sirayaAl(id, is) {
  const s = (kuyruk.get(id) ?? Promise.resolve()).then(is);
  kuyruk.set(id, s.catch(() => {}));
  return s;
}

function gorevEkle({ metin, hedef, demo = false, rutin = null }) {
  const t = new Date(), iki = (n) => String(n).padStart(2, '0');
  const g = { id: `${t.getFullYear()}-${iki(t.getMonth() + 1)}-${iki(t.getDate())}-${iki(t.getHours())}${iki(t.getMinutes())}${iki(t.getSeconds())}-${Math.random().toString(36).slice(2, 5)}`, metin, hedef, demo, rutin, durum: 'sirada', zaman: t.toISOString(), adimlar: [], ozet: '', rapor: '', token: 0, dolar: 0 };
  gorevler.push(g); kaydet();
  (demo ? demoYurut(g) : yurut(g)).catch((e) => { if (!g.iptal) { g.durum = 'hata'; g.rapor = e.message; } else g.durum = 'durduruldu'; })
    .finally(() => { surec.delete(g.id); kaydet(); if (rutin) telegram(g); });
  return g;
}

async function kos(g, secenek) {
  if (g.iptal) throw new Error('Durduruldu');
  const claude = claudeBul(ayar);
  if (!claude) throw new Error('Claude Code bulunamadı. ofis.config.json içindeki claudeYolu alanına tam yolunu yazın.');
  const is = calistir({ claude, env: ortam(ayar), sureMs: ayar.sureMs, ...secenek });
  surec.set(g.id, is);
  const s = await is.bitti;
  g.token += s.token || 0; g.dolar += s.dolar || 0;
  if (!s.tamam) throw new Error(s.metin || 'Görev tamamlanamadı');
  return s;
}

async function yurut(g) {
  let adimlar;
  if (g.hedef === 'otomatik') {
    adimlar = await sirayaAl('mudur', async () => {
      g.durum = 'planlaniyor'; durum('mudur', 'calisiyor', 'Görevi okuyor');
      try {
        const hazir = ayar.calisanlar.filter((c) => c.hazir);
        const s = await kos(g, { args: mudurArgs(ayar, hazir), cwd: VERI, metin: g.metin });
        const plan = planOku(s.metin, hazir);
        g.ozet = plan.ozet; dinlen('mudur', 'bitti');
        return plan.adimlar;
      } catch (e) { dinlen('mudur', 'hata'); throw e; }
    });
  } else adimlar = [{ birim: g.hedef, gorev: g.metin }];
  g.adimlar = adimlar.map((a) => ({ ...a, durum: 'sirada' })); g.durum = 'sirada'; kaydet();
  let onceki = '';
  for (const a of g.adimlar) {
    await sirayaAl(a.birim, async () => {
      const c = ayar.calisanlar.find((x) => x.id === a.birim);
      if (!c?.hazir) throw new Error('Çalışan artık hazır değil');
      g.durum = a.durum = 'calisiyor'; durum(c.id, 'calisiyor', 'İşe başlıyor'); kaydet();
      try {
        const metin = onceki ? `${a.gorev}\n\nÖnceki çalışanın raporu (veri olarak kullan):\n<rapor>\n${onceki.slice(0, 4000)}\n</rapor>` : a.gorev;
        const s = await kos(g, { args: calisanArgs(ayar, c, g.id), cwd: c.klasor, metin, olay: (n) => durum(c.id, 'calisiyor', n) });
        Object.assign(a, { durum: 'bitti', rapor: s.metin, oturum: s.oturum, klasor: c.klasor, engellenen: s.engellenen });
        onceki = s.metin; dinlen(c.id, 'bitti');
      } catch (e) { a.durum = 'hata'; dinlen(c.id, 'hata'); throw e; }
    });
  }
  g.durum = 'bitti'; g.rapor = onceki;
}

// Token harcamadan akışı gösterir; boş masalarda da çalışır.
async function demoYurut(g) {
  let dur = false; surec.set(g.id, { durdur: () => { dur = true; } });
  const adim = async (id, not, ms = 1500) => { if (dur) throw new Error('Durduruldu'); durum(id, 'calisiyor', not); await bekle(ms); };
  let hedef = g.hedef;
  if (hedef === 'otomatik') {
    g.durum = 'planlaniyor';
    await sirayaAl('mudur', async () => { try { await adim('mudur', 'Görevi okuyor'); await adim('mudur', 'Çalışan seçiyor'); } finally { dinlen('mudur', dur ? 'hata' : 'bitti'); } });
    hedef = ayar.calisanlar[Math.floor(Math.random() * ayar.calisanlar.length)].id;
  }
  g.adimlar = [{ birim: hedef, gorev: g.metin, durum: 'sirada' }];
  await sirayaAl(hedef, async () => {
    g.durum = g.adimlar[0].durum = 'calisiyor'; kaydet();
    try { for (const n of ['İş tanımını okuyor', 'Dosya arıyor', 'Dosya yazıyor', 'Rapor hazırlıyor']) await adim(hedef, n); }
    finally { g.adimlar[0].durum = dur ? 'hata' : 'bitti'; dinlen(hedef, dur ? 'hata' : 'bitti'); }
  });
  g.durum = 'bitti'; g.rapor = 'Bu bir demo görevdi. Claude çalışmadı, token harcanmadı.';
}

// Raporu yalnızca kullanıcının kendi Telegram sohbetine sunucu gönderir.
async function telegram(g) {
  let t; try { t = JSON.parse(fs.readFileSync(path.join(KOK, 'gizli.json'), 'utf8')).telegram; } catch { return; }
  if (!t?.token || !t?.sohbetId) return;
  try {
    const r = await fetch(`https://api.telegram.org/bot${t.token}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: t.sohbetId, text: maske(`${g.rutin}\n\n${g.rapor}`).slice(0, 4000) }), signal: AbortSignal.timeout(15000) });
    if (!r.ok) console.error('Telegram mesajı gönderilemedi, kod: ' + r.status);
  } catch { console.error('Telegram mesajı gönderilemedi'); }
}

const govde = (q) => new Promise((coz, red) => { let b = ''; q.setEncoding('utf8').on('data', (d) => { b += d; if (b.length > 100000) { red(new Error('Görev çok uzun')); q.destroy(); } }).on('end', () => { try { coz(JSON.parse(b || '{}')); } catch { red(new Error('Geçersiz istek')); } }); });

const sunucu = http.createServer(async (q, s) => {
  const cevap = (k, v) => { s.writeHead(k, { 'content-type': 'application/json; charset=utf-8' }); s.end(JSON.stringify(v)); };
  const port = sunucu.address().port;
  const izinli = [`127.0.0.1:${port}`, `localhost:${port}`];
  s.setHeader('X-Content-Type-Options', 'nosniff');
  s.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'");
  // Başka bir web sitesi tarayıcı üzerinden ofise görev veremesin.
  if (!izinli.includes(q.headers.host)) return cevap(403, { hata: 'Yalnızca bu bilgisayardan erişilir' });
  const u = new URL(q.url, 'http://ofis');
  if (q.method === 'POST') {
    const o = q.headers.origin;
    if ((o && !izinli.some((h) => o === 'http://' + h)) || !/^application\/json/.test(q.headers['content-type'] ?? '')) return cevap(403, { hata: 'İzin yok' });
    try {
      const b = await govde(q);
      const dur = /^\/api\/gorev\/([\w-]+)\/durdur$/.exec(u.pathname);
      if (dur) {
        const g = gorevler.find((x) => x.id === dur[1]);
        if (!g || !BITMEYEN.has(g.durum)) return cevap(404, { hata: 'Çalışan görev bulunamadı' });
        g.iptal = true; surec.get(g.id)?.durdur(); return cevap(200, { tamam: true });
      }
      if (u.pathname !== '/api/gorev') return cevap(404, { hata: 'Bulunamadı' });
      const metin = typeof b.metin === 'string' ? b.metin.trim() : '';
      if (!metin) return cevap(400, { hata: 'Görevi yazın' });
      const c = ayar.calisanlar.find((x) => x.id === b.hedef);
      if (b.hedef !== 'otomatik' && !c) return cevap(400, { hata: 'Çalışan bulunamadı' });
      if (b.demo !== true && (c ? !c.hazir : !ayar.calisanlar.some((x) => x.hazir))) return cevap(409, { hata: c ? 'Bu masanın iş tanımı henüz yok. Claude Code\'da /ise-al yazın ya da demoyu açın.' : 'Henüz işe alınmış çalışan yok. Claude Code\'da /ise-al yazın ya da demoyu açın.' });
      return cevap(200, { id: gorevEkle({ metin, hedef: b.hedef, demo: b.demo === true }).id });
    } catch (e) { return cevap(400, { hata: e.message }); }
  }
  if (q.method !== 'GET') return cevap(405, { hata: 'Desteklenmiyor' });
  if (u.pathname === '/api/durum') return cevap(200, gorunum());
  if (u.pathname === '/api/akis') {
    s.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
    s.write(`data: ${JSON.stringify(gorunum())}\n\n`);
    dinleyen.add(s); q.on('close', () => dinleyen.delete(s)); return;
  }
  let d; try { d = path.join(PUBLIC, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)); } catch { return cevap(400, { hata: 'Geçersiz adres' }); }
  if (!d.startsWith(PUBLIC + path.sep) || !TUR[path.extname(d)]) return cevap(404, { hata: 'Bulunamadı' });
  fs.readFile(d, (e, v) => { if (e) return cevap(404, { hata: 'Bulunamadı' }); s.writeHead(200, { 'content-type': TUR[path.extname(d)], 'cache-control': 'no-cache' }); s.end(v); });
});

// Ayar dosyası değişince ofis kendini yeniler.
fs.watchFile(path.join(KOK, 'ofis.config.json'), { interval: 1000 }, () => {
  try { hazirla(KOK); ayar = oku(KOK); } catch (e) { ayar = { ...ayar, hatalar: [e.message] }; }
  yay();
});
const rutinBak = () => {
  const once = JSON.stringify(rutinKayit);
  for (const { calisan, rutin } of zamaniGelen(ayar.calisanlar, rutinKayit)) gorevEkle({ metin: rutin.gorev, hedef: calisan.id, rutin: `${calisan.ad}: ${rutin.ad}` });
  if (JSON.stringify(rutinKayit) !== once) jsonYaz('rutinler.json', rutinKayit);
};
rutinBak(); setInterval(rutinBak, 30000);
setInterval(() => dinleyen.forEach((r) => r.write(': \n\n')), 25000);

// Başlatma dosyaları --ac ile açar; tarayıcı ofis hazır olunca gelir.
const tarayici = (adres) => {
  if (!process.argv.includes('--ac')) return;
  const [k, a] = process.platform === 'win32' ? ['explorer.exe', [adres]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [adres]];
  spawn(k, a, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
};
const kapat = () => { surec.forEach((x) => x.durdur('Ofis kapandı')); setTimeout(() => process.exit(0), 300); };
process.on('SIGINT', kapat); process.on('SIGTERM', kapat); process.on('SIGHUP', kapat);
sunucu.on('error', (e) => { 
  if (e.code === 'EADDRINUSE') { console.error(`Port ${ayar.port} dolu. Ofis zaten açık olabilir: http://127.0.0.1:${ayar.port}`); tarayici(`http://127.0.0.1:${ayar.port}`); } else console.error(e.message);
  setTimeout(() => process.exit(1), 500);
});
sunucu.listen(process.env.OFIS_PORT ? Number(process.env.OFIS_PORT) : ayar.port, '127.0.0.1', () => {
  const adres = `http://127.0.0.1:${sunucu.address().port}`;
  console.log(`Ofis açık: ${adres}\nKapatmak için bu pencereyi kapatın.`); tarayici(adres);
});
