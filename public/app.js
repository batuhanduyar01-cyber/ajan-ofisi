const $ = (id) => document.getElementById(id);
const yap = (etiket, ozellik = {}, ...cocuk) => { const e = Object.assign(document.createElement(etiket), ozellik); e.append(...cocuk.filter((x) => x != null)); return e; };
const DURUM = { bosta: 'Boşta', calisiyor: 'Çalışıyor', bitti: 'Bitti', hata: 'Hata', sirada: 'Sırada', planlaniyor: 'Planlanıyor', durduruldu: 'Durduruldu' };
const sayi = new Intl.NumberFormat('tr-TR');
// Kendi bilgisayarı dışında açılırsa tanıtım sayfası olarak çalışır.
const TANITIM = !['127.0.0.1', 'localhost'].includes(location.hostname) || new URLSearchParams(location.search).has('tanitim');
const tanitim = TANITIM ? await import('./tanitim.js') : null;
let veri = null, secili = 'otomatik', ofis = null, kart = false;
const acik = new Set();

function sec(id) { secili = id; $('hedef').value = id; $('formHata').textContent = ''; ciz(); if (id === 'otomatik') ofis?.genel(); else ofis?.odakla(id); $('metin').focus({ preventScroll: true }); }

function kisi(c) {
  const b = yap('button', { type: 'button', className: 'kisi', onclick: () => sec(c.id) },
    yap('b', { textContent: c.ad }), yap('em', { className: c.durum, textContent: c.hatali ? 'Ayar hatası' : c.durum === 'bosta' && !c.hazir ? 'Boş masa' : DURUM[c.durum] }),
    yap('span', { textContent: c.durum === 'calisiyor' ? c.not : c.aciklama || (TANITIM ? 'İş tanımını kuran kişi yazar' : 'İş tanımı henüz yazılmadı') }));
  if (c.rutin.length) b.append(yap('span', { textContent: 'Rutin: ' + c.rutin.join(', ') }));
  b.dataset.odak = 'kisi-' + c.id;
  b.setAttribute('aria-pressed', String(secili === c.id));
  return b;
}
function gruplar(sar) {
  return veri.ekipler.map((e) => {
    const uye = veri.calisanlar.filter((c) => c.ekip === e.id);
    if (!uye.length) return null;
    const nokta = yap('i', { className: 'nokta' }); nokta.style.setProperty('--renk', e.renk);
    return sar(yap('h2', {}, nokta, e.ad), uye.map(kisi));
  }).filter(Boolean);
}
const kabukTirnak = (s) => (/^[\w./:\\-]+$/.test(s) ? s : `"${s.replace(/(["$`])/g, '\\$1')}"`);
function gorevKarti(g) {
  const kim = (id) => veri.calisanlar.find((c) => c.id === id)?.ad ?? id;
  const k = yap('article', { className: 'gorev' }, yap('p', { textContent: g.metin }));
  const parca = [DURUM[g.durum], g.adimlar.map((a) => kim(a.birim)).join(' → ') || (g.hedef === 'otomatik' ? veri.ofis.mudur : kim(g.hedef)), g.demo ? 'demo' : g.token ? `${sayi.format(g.token)} token` : null, new Date(g.zaman).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })];
  k.append(yap('p', { className: 'bilgi' + (g.durum === 'hata' ? ' hata' : ''), textContent: parca.filter(Boolean).join(', ') }));
  if (['sirada', 'planlaniyor', 'calisiyor'].includes(g.durum)) {
    const d = yap('button', { type: 'button', className: 'ikincil', textContent: 'Durdur', onclick: () => gonder(`/api/gorev/${g.id}/durdur`, {}).catch((e) => { $('formHata').textContent = e.message; }) });
    d.dataset.odak = 'dur-' + g.id; k.append(d);
  } else if (g.rapor || g.adimlar.length) {
    const son = g.adimlar.findLast((a) => a.oturum);
    const engel = [...new Set(g.adimlar.flatMap((a) => a.engellenen ?? []))];
    const s = yap('summary', { textContent: 'Raporu göster' }); s.dataset.odak = 'rapor-' + g.id;
    const d = yap('details', { open: acik.has(g.id) }, s, g.ozet ? yap('p', { className: 'bilgi', textContent: g.ozet }) : null, yap('pre', { textContent: g.rapor || 'Rapor yok' }),
      engel.length ? yap('p', { className: 'bilgi', textContent: 'İzin verilmediği için kullanılamayan araçlar: ' + engel.join(', ') }) : null,
      g.dolar ? yap('p', { className: 'bilgi', textContent: `API fiyatıyla tahmini karşılığı ${g.dolar.toFixed(2)} dolar. Abonelikte karttan çekilmez, limitten düşer.` }) : null,
      son ? yap('p', { className: 'bilgi', textContent: 'Konuşmaya terminalde devam et:' }) : null, son ? yap('code', { textContent: `cd ${kabukTirnak(son.klasor)} && claude --resume ${son.oturum}` }) : null);
    d.ontoggle = () => (d.open ? acik.add(g.id) : acik.delete(g.id));
    k.append(d);
  }
  return k;
}
function ciz() {
  if (!veri) return;
  // Yeniden çizim klavye odağını ve kaydırmayı bozmasın.
  const odak = document.activeElement?.dataset?.odak, alan = document.activeElement?.closest('#ekip,#gorevler,#kartlar')?.id;
  document.title = veri.ofis.ad; $('ofisAdi').textContent = veri.ofis.ad;
  const hazir = veri.calisanlar.filter((c) => c.hazir).length, is = veri.calisanlar.filter((c) => c.durum === 'calisiyor').length;
  $('ozet').textContent = `${veri.calisanlar.length} masa, ${hazir} hazır çalışan${is ? `, ${is} çalışıyor` : ''}. Toplam ${sayi.format(veri.token)} token`;
  const u = [...veri.hatalar];
  if (!veri.claudeVar) u.unshift('Claude Code bulunamadı. ofis.config.json içindeki claudeYolu alanına tam yolunu yazın.');
  if (veri.apiUyari) u.unshift('Ücretli API anahtarı kullanılıyor. Görevler abonelikten değil, API hesabından ödenir.');
  if (!TANITIM && !hazir && !u.length) u.push('Masalar hazır, iş tanımları boş. Bu klasörde Claude Code\'u açıp /kur yazın. Önce ofisi denemek için Demo kutusunu işaretleyip bir görev verin.');
  $('uyari').hidden = !u.length; $('uyari').textContent = u.join('\n');
  if (TANITIM) { $('uyari').hidden = false; $('uyari').replaceChildren('Bu bir tanıtım: ofisi gezin, bir görev verin. Gerçek Claude çalışmaz. ', yap('a', { href: 'https://github.com/batuhanduyar01-cyber/ajan-ofisi', textContent: 'Kendi ofisini kur' })); }
  const secenek = [['otomatik', `${veri.ofis.mudur} karar versin`], ...veri.calisanlar.map((c) => [c.id, c.hazir ? c.ad : `${c.ad} (boş masa)`])];
  if (!secenek.some(([v]) => v === secili)) secili = 'otomatik';
  if ($('hedef').dataset.imza !== JSON.stringify(secenek)) { $('hedef').dataset.imza = JSON.stringify(secenek); $('hedef').replaceChildren(...secenek.map(([v, t]) => new Option(t, v))); }
  $('hedef').value = secili;
  $('ekip').replaceChildren(...gruplar((h, k) => [h, ...k]).flat());
  if (kart) $('kartlar').replaceChildren(...gruplar((h, k) => yap('section', {}, h, yap('div', { className: 'izgara' }, ...k))));
  $('gorevler').replaceChildren(...(veri.gorevler.length ? veri.gorevler.map(gorevKarti) : [yap('p', { className: 'bos-not', textContent: 'Henüz görev yok. Aşağıdaki kutuya ilk görevi yazın.' })]));
  if (odak) $(alan)?.querySelector(`[data-odak="${odak}"]`)?.focus({ preventScroll: true });
  if (!kart) ofis?.guncelle(veri, secili);
}
async function gonder(adres, govde) {
  if (tanitim) return tanitim.gonder(adres, govde);
  const r = await fetch(adres, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(govde) });
  const v = await r.json(); if (!r.ok) throw new Error(v.hata); return v;
}
function sekme(gorev) {
  $('ekip').hidden = gorev; $('gorevler').hidden = !gorev;
  $('sekmeEkip').setAttribute('aria-selected', String(!gorev)); $('sekmeGorev').setAttribute('aria-selected', String(gorev));
}
$('sekmeEkip').onclick = () => sekme(false); $('sekmeGorev').onclick = () => sekme(true);
$('hedef').onchange = (e) => { secili = e.target.value; ciz(); };
$('metin').onkeydown = (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('form').requestSubmit(); };
$('form').onsubmit = async (e) => {
  e.preventDefault(); const d = e.submitter ?? $('form').querySelector('.ana'); d.disabled = true; $('formHata').textContent = '';
  try { await gonder('/api/gorev', { metin: $('metin').value, hedef: secili, demo: $('demo').checked }); $('metin').value = ''; sekme(true); }
  catch (h) { $('formHata').textContent = h instanceof TypeError ? 'Ofise ulaşılamıyor. Başlatma dosyasını yeniden açın.' : h.message; }
  d.disabled = false;
};
function gorunum(k) { kart = k; $('kartlar').hidden = !k; $('ofis3d').hidden = $('etiketler').hidden = $('genelDugme').hidden = $('sinemaDugme').hidden = k; $('gorunumDugme').textContent = k ? '3D ofis' : 'Kart görünümü'; ciz(); }
$('gorunumDugme').onclick = () => gorunum(!kart);

// Işık modu: seçim bu tarayıcıda hatırlanır.
let isik = localStorage.getItem('ofis-isik') || 'oto';
function isikSec(m) {
  isik = m; localStorage.setItem('ofis-isik', m);
  const s = new Date().getHours(), g = m !== 'oto' ? m : s >= 7 && s < 17 ? 'gunduz' : s >= 17 && s < 20 ? 'aksam' : 'gece';
  document.documentElement.dataset.mod = g; ofis?.mod(g);
  document.querySelectorAll('[data-mod][type]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mod === m)));
}
document.querySelectorAll('.modlar button').forEach((b) => { b.onclick = () => isikSec(b.dataset.mod); });
setInterval(() => { if (isik === 'oto') isikSec('oto'); }, 60000); isikSec(isik);
$('genelDugme').onclick = () => { secili = 'otomatik'; ciz(); ofis?.genel(); };
function sinema(a) { document.body.classList.toggle('sinema', a); $('sinemaCik').hidden = !a; ofis?.sinema(a); (a ? $('sinemaCik') : $('sinemaDugme')).focus(); }
$('sinemaDugme').onclick = () => sinema(true); $('sinemaCik').onclick = () => sinema(false);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('sinema')) sinema(false); });

if (TANITIM) { $('demo').checked = true; $('demo').disabled = true; tanitim.basla((v) => { veri = v; ciz(); }); }
else {
  const akis = new EventSource('/api/akis');
  akis.onmessage = (e) => { veri = JSON.parse(e.data); ciz(); };
  akis.onerror = () => { $('uyari').hidden = false; $('uyari').textContent = 'Ofisle bağlantı koptu. Başlatma dosyasını yeniden açın; sayfa kendiliğinden bağlanır.'; };
}
try { const { kur } = await import('./ofis3d.js'); ofis = kur($('ofis3d'), $('etiketler'), sec); isikSec(isik); globalThis.ofisBilgi = ofis.bilgi; if (innerWidth <= 820 && !TANITIM) gorunum(true); else ciz(); }
catch (e) { console.error(e); $('gorunumDugme').hidden = true; document.querySelector('.modlar').hidden = true; gorunum(true); }
