// Ayar dosyasını okur, doğrular ve ilk açılışta kişisel dosyaları oluşturur.
import fs from 'node:fs';
import path from 'node:path';

const ID = /^[a-z0-9][a-z0-9-]{0,40}$/;
const ARACLAR = new Set(['Read', 'Write', 'Edit', 'Glob', 'Grep', 'WebSearch', 'WebFetch', 'TodoWrite', 'NotebookEdit']);
const BASH_DAR = /^Bash\([^\s()*:;&|<>`$][^()*;&|<>`$]*(:\*| \*)?\)$/;
// Yorumlayıcı ya da kabuk açan izinler dar görünse de her komutu çalıştırabilir.
const BASH_GENIS = /^Bash\((sudo|su|sh|bash|zsh|cmd|powershell|pwsh|eval|exec|env|xargs|rm|rmdir|del|curl|wget|ssh|scp|(node|python3?|npx|ruby|perl|deno|bun|osascript)(:\*| \*)?\))/;
const TEHLIKELI_MCP = /(^|[_-])(delete|remove|trash|purge|publish|deploy|send|pay|buy|purchase|order|checkout|refund|transfer|merge|cancel)([_-]|$)/i;
const GUNLER = { gunluk: 1, haftalik: 1, 'aylik-son-gun': 1 };

export const icinde = (ust, alt) => {
  const r = path.relative(ust, alt);
  return r === '' || (!r.startsWith('..' + path.sep) && r !== '..' && !path.isAbsolute(r));
};
const gercek = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };

export function hazirla(kok) {
  const hedef = path.join(kok, 'ofis.config.json');
  if (!fs.existsSync(hedef)) fs.copyFileSync(path.join(kok, 'ofis.config.ornek.json'), hedef);
  let ham;
  try { ham = JSON.parse(fs.readFileSync(hedef, 'utf8')); } catch { return; }
  for (const c of Array.isArray(ham.calisanlar) ? ham.calisanlar : []) {
    if (typeof c?.klasor !== 'string') continue;
    const k = path.resolve(kok, c.klasor);
    // Yalnızca ofisin kendi çalışan klasörlerini oluştururuz; dışarıdaki projelere dokunmayız.
    if (!icinde(path.join(kok, 'calisanlar'), k)) continue;
    fs.mkdirSync(k, { recursive: true });
    const md = path.join(k, 'CLAUDE.md');
    if (!fs.existsSync(md)) fs.copyFileSync(path.join(kok, 'sablon', 'CLAUDE.md'), md);
  }
}

export function oku(kok) {
  const hatalar = [];
  let ham;
  try { ham = JSON.parse(fs.readFileSync(path.join(kok, 'ofis.config.json'), 'utf8')); }
  catch (e) { throw new Error('ofis.config.json okunamadı: ' + e.message); }
  const dizi = (x) => (Array.isArray(x) ? x : []);
  const port = Number(ham.ofis?.port ?? 4747);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) hatalar.push('ofis.port 1024-65535 arasında olmalı');
  const yasak = dizi(ham.yasakKlasorler).map((y) => gercek(path.resolve(kok, y)));
  const ekipler = dizi(ham.ekipler).map((e) => ({ id: String(e.id), ad: String(e.ad || e.id), renk: /^#[0-9a-f]{6}$/i.test(e.renk) ? e.renk : '#6b7280' }));
  const ekipId = new Set(ekipler.map((e) => e.id));
  const gorulen = new Set(['otomatik', 'mudur']);
  const calisanlar = dizi(ham.calisanlar).map((c, i) => {
    const h = [];
    const id = String(c.id ?? '');
    if (!ID.test(id)) h.push(`id geçersiz: "${id}" (küçük harf, rakam, tire)`);
    if (gorulen.has(id)) h.push(`id tekrar ediyor: ${id}`);
    gorulen.add(id);
    if (!ekipId.has(c.ekip)) h.push(`ekip bulunamadı: ${c.ekip}`);
    const klasor = typeof c.klasor === 'string' && c.klasor ? gercek(path.resolve(kok, c.klasor)) : '';
    if (!klasor || !fs.existsSync(klasor)) h.push(`klasör yok: ${c.klasor}`);
    else if (icinde(klasor, gercek(kok))) h.push('çalışan klasörü ofisin kendisi ya da üst klasörü olamaz');
    if (klasor && yasak.some((y) => icinde(y, klasor) || icinde(klasor, y))) h.push('klasör yasak listesinde ya da yasak bir klasörü içeriyor');
    const araclar = dizi(c.araclar).map(String);
    for (const a of araclar) {
      if (a.startsWith('Bash') ? !BASH_DAR.test(a) || BASH_GENIS.test(a) : !ARACLAR.has(a)) h.push(`araç izni kabul edilmedi: ${a}`);
    }
    const mcp = [];
    for (const [sunucu, liste] of Object.entries(c.mcpIzin ?? {})) for (const a of dizi(liste)) {
      if (!/^[\w-]+$/.test(sunucu) || !/^[\w-]+$/.test(a) || TEHLIKELI_MCP.test(a)) h.push(`servis izni kabul edilmedi: ${sunucu}/${a}`);
      else mcp.push(`mcp__${sunucu}__${a}`);
    }
    const rutinler = dizi(c.rutinler).map((r) => {
      const tamam = r?.ad && r?.gorev && GUNLER[r.tekrar] && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.saat ?? '') && (r.tekrar !== 'haftalik' || (Number.isInteger(r.gun) && r.gun >= 1 && r.gun <= 7));
      if (!tamam) h.push(`rutin eksik ya da hatalı: ${r?.ad ?? '?'}`);
      return tamam ? r : null;
    }).filter(Boolean);
    h.forEach((x) => hatalar.push(`${id || 'çalışan ' + (i + 1)}: ${x}`));
    const ad = String(c.ad ?? '').trim();
    const aciklama = String(c.aciklama ?? '').trim();
    return { id, no: i + 1, ad, aciklama, ekip: c.ekip, klasor, model: String(c.model || 'sonnet'), araclar, mcp, rutinler, hazir: Boolean(ad && aciklama) && h.length === 0, hatali: h.length > 0 };
  });
  return {
    ad: String(ham.ofis?.ad || 'Ajan Ofisi'), patron: String(ham.ofis?.patron || ''), port,
    claudeYolu: String(ham.claudeYolu || ''), ucretliApi: ham.ucretliApiKullan === true,
    sureMs: Math.max(1, Number(ham.gorevSuresiDakika) || 30) * 60000,
    mudur: { ad: String(ham.genelMudur?.ad || 'Genel Müdür'), model: String(ham.genelMudur?.model || 'sonnet') },
    ekipler, calisanlar, gizliAdlar: Object.entries(ham.gizliAdlar ?? {}).filter(([a, b]) => a && typeof b === 'string'), hatalar,
  };
}
