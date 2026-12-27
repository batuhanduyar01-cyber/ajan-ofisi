// Tanıtım sayfası: ofis internetten açıldığında sunucu yerine geçer. Claude çalışmaz, token harcanmaz.
const RENK = ['#d9583b', '#2f7f79', '#4c62b8', '#c98a1b'];
const v = {
  tanitim: true, ofis: { ad: 'Ajan Ofisi', mudur: 'Genel Müdür' }, hatalar: [], claudeVar: true, apiUyari: false, token: 0, gorevler: [],
  mudur: { durum: 'bosta', not: '' }, ekipler: RENK.map((renk, i) => ({ id: `ekip-${i + 1}`, ad: `Ekip ${i + 1}`, renk })),
  calisanlar: Array.from({ length: 8 }, (_, i) => ({ id: `calisan-${i + 1}`, no: i + 1, ad: `Çalışan ${i + 1}`, aciklama: '', ekip: `ekip-${Math.floor(i / 2) + 1}`, model: 'sonnet', hazir: false, hatali: false, rutin: [], durum: 'bosta', not: '' })),
};
const ORNEK = ['Bu haftanın planını çıkar', 'Dosyaları özetle', 'Yeni fikirler araştır', 'Aylık raporu hazırla', 'Metni gözden geçir'];
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
let yay = () => {}, no = 0;

async function yurut(g) {
  const adim = async (k, not, ms = 1500) => { if (g.iptal) throw 0; Object.assign(k, { durum: 'calisiyor', not }); yay(v); await bekle(ms); };
  const birak = (k, durum) => { Object.assign(k, { durum, not: '' }); yay(v); setTimeout(() => { if (k.durum === durum) { k.durum = 'bosta'; yay(v); } }, 6000); };
  let kim = v.mudur;
  try {
    if (g.hedef === 'otomatik') {
      while (v.mudur.durum === 'calisiyor') await bekle(300);
      g.durum = 'planlaniyor'; await adim(kim, 'Görevi okuyor'); await adim(kim, 'Çalışan seçiyor'); birak(kim, 'bitti');
      const bos = v.calisanlar.filter((c) => c.durum !== 'calisiyor'), l = bos.length ? bos : v.calisanlar; kim = l[Math.floor(Math.random() * l.length)];
    } else kim = v.calisanlar.find((c) => c.id === g.hedef);
    g.adimlar = [{ birim: kim.id, gorev: g.metin }]; g.durum = 'sirada'; yay(v);
    while (kim.durum === 'calisiyor') { if (g.iptal) { kim = null; throw 0; } await bekle(300); }
    g.durum = 'calisiyor';
    for (const n of ['İş tanımını okuyor', 'Dosya arıyor', 'Dosya yazıyor', 'Rapor hazırlıyor']) await adim(kim, n);
    g.durum = 'bitti'; g.rapor = 'Bu bir demo görevdi. Claude çalışmadı, token harcanmadı.'; birak(kim, 'bitti');
  } catch { g.durum = 'durduruldu'; g.rapor = 'Görev durduruldu.'; if (kim) birak(kim, 'hata'); }
  yay(v);
}
function ekle(metin, hedef) { const g = { id: `demo-${++no}`, metin, hedef, demo: true, durum: 'sirada', zaman: new Date().toISOString(), adimlar: [], ozet: '', rapor: '', token: 0, dolar: 0 }; v.gorevler.unshift(g); v.gorevler.length = Math.min(v.gorevler.length, 30); yurut(g); }
export function basla(dinle) {
  yay = dinle; yay(v);
  // Ziyaretçi bir şey yapmasa da ofis canlı kalsın.
  const oto = () => { if (!document.hidden && v.calisanlar.filter((c) => c.durum === 'calisiyor').length < 2) ekle(ORNEK[no % ORNEK.length], no % 2 ? `calisan-${(no * 3) % 8 + 1}` : 'otomatik'); };
  setTimeout(oto, 5000); setInterval(oto, 13000);
}
export async function gonder(adres, b) {
  const d = /gorev\/([\w-]+)\/durdur/.exec(adres);
  if (d) { const g = v.gorevler.find((x) => x.id === d[1]); if (g) g.iptal = true; return {}; }
  if (!b.metin.trim()) throw new Error('Görevi yazın'); ekle(b.metin.trim(), b.hedef); return {};
}
