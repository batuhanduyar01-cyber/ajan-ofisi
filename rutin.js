// Zamanı gelen rutinleri bulur. Kaçan rutin 3 saat içinde telafi edilir.
const TELAFI = 3 * 3600e3;
export function sonZaman(r, simdi) {
  const [s, d] = r.saat.split(':').map(Number);
  for (let geri = 0; geri < 32; geri++) {
    const t = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() - geri, s, d);
    if (t > simdi) continue;
    const gun = t.getDay() || 7;
    const yarin = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1);
    if (r.tekrar === 'gunluk' || (r.tekrar === 'haftalik' && gun === r.gun) || (r.tekrar === 'aylik-son-gun' && yarin.getDate() === 1)) return t;
  }
  return null;
}
// kayit: { anahtar: son işlenen zaman (ms) }. İlk görülen rutin hemen çalışmaz.
export function zamaniGelen(calisanlar, kayit, simdi = new Date()) {
  const liste = [];
  for (const c of calisanlar) for (const r of c.rutinler) {
    const anahtar = `${c.id}|${r.ad}|${r.tekrar}|${r.gun ?? ''}|${r.saat}`;
    const t = sonZaman(r, simdi)?.getTime() ?? 0;
    if (!(anahtar in kayit)) { kayit[anahtar] = t; continue; }
    if (t <= kayit[anahtar]) continue;
    kayit[anahtar] = t;
    if (c.hazir && simdi - t <= TELAFI) liste.push({ calisan: c, rutin: r });
  }
  return liste;
}
