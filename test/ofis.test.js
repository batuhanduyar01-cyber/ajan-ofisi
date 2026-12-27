import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { hazirla, oku } from '../config.js';
import { calisanArgs, ortam, planOku } from '../motor.js';
import { zamaniGelen, sonZaman } from '../rutin.js';

const DEPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
function gecici(degistir = () => {}) {
  const k = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ofis-')));
  fs.copyFileSync(path.join(DEPO, 'ofis.config.ornek.json'), path.join(k, 'ofis.config.ornek.json'));
  fs.cpSync(path.join(DEPO, 'sablon'), path.join(k, 'sablon'), { recursive: true });
  hazirla(k);
  const d = path.join(k, 'ofis.config.json'), a = JSON.parse(fs.readFileSync(d)); degistir(a, k); fs.writeFileSync(d, JSON.stringify(a));
  return k;
}
const iseAl = (a, ...n) => n.forEach((i) => Object.assign(a.calisanlar[i], { ad: 'Kişi ' + (i + 1), aciklama: 'iş' }));

test('şablon geçerli ve bütün masalar boş', () => {
  const a = oku(gecici());
  assert.deepEqual(a.hatalar, []); assert.equal(a.calisanlar.length, 8); assert.ok(a.calisanlar.every((c) => !c.hazir));
});
test('geniş komut ve tehlikeli servis izinleri reddedilir', () => {
  for (const x of ['Bash', 'Bash(*)', 'Bash(node:*)', 'Bash(rm:*)', 'Bash(ls; rm x)', 'Task']) assert.ok(oku(gecici((a) => { iseAl(a, 0); a.calisanlar[0].araclar = [x]; })).hatalar.length, x);
  assert.ok(oku(gecici((a) => { a.calisanlar[0].mcpIzin = { gmail: ['send_message'] }; })).hatalar.length);
  assert.deepEqual(oku(gecici((a) => { iseAl(a, 0); a.calisanlar[0].araclar = ['Read', 'Bash(npx remotion render:*)']; a.calisanlar[0].mcpIzin = { ads: ['get_report'] }; })).hatalar, []);
});
test('yasak klasör iki yönde de engellenir', () => {
  assert.ok(oku(gecici((a) => { a.yasakKlasorler = ['calisanlar/calisan-1']; })).hatalar.length);
  assert.ok(oku(gecici((a) => { a.yasakKlasorler = ['calisanlar/calisan-1/ozel']; })).hatalar.length);
  assert.ok(oku(gecici((a) => { a.calisanlar[0].klasor = '.'; })).hatalar.length);
});
test('okuyan çalışana yazma izni gitmez, API anahtarı temizlenir', () => {
  const a = oku(gecici((x) => iseAl(x, 0))), g = calisanArgs(a, a.calisanlar[0], 'g');
  assert.ok(!g.includes('--allowedTools')); assert.equal(g[g.indexOf('--tools') + 1], 'Read,Glob,Grep'); assert.equal(g[g.indexOf('--permission-mode') + 1], 'dontAsk');
  const e = ortam(a, { ANTHROPIC_API_KEY: 'x', CLAUDECODE: '1', CLAUDE_CODE_ENTRYPOINT: 'cli', PATH: 'p' }); assert.deepEqual(e, { PATH: 'p' });
});
test('genel müdür tanımadığı çalışana iş veremez', () => {
  assert.throws(() => planOku('{"adimlar":[{"birim":"yok","gorev":"x"}]}', [{ id: 'a' }])); assert.throws(() => planOku('merhaba', []));
});
test('rutin ilk görüldüğünde çalışmaz, zamanı gelince bir kez çalışır', () => {
  const c = [{ id: 'a', hazir: true, rutinler: [{ ad: 'r', tekrar: 'gunluk', saat: '08:00', gorev: 'x' }] }], k = {};
  assert.equal(zamaniGelen(c, k, new Date(2026, 0, 5, 9)).length, 0); assert.equal(zamaniGelen(c, k, new Date(2026, 0, 6, 7, 59)).length, 0);
  assert.equal(zamaniGelen(c, k, new Date(2026, 0, 6, 8, 1)).length, 1); assert.equal(zamaniGelen(c, k, new Date(2026, 0, 6, 8, 2)).length, 0);
  assert.equal(zamaniGelen(c, k, new Date(2026, 0, 7, 15)).length, 0);
  assert.equal(sonZaman({ tekrar: 'aylik-son-gun', saat: '20:00' }, new Date(2026, 2, 5)).getDate(), 28);
});

test('sunucu: güvenlik, görev, zincir, hata, durdurma', async (t) => {
  const kok = gecici((a) => { iseAl(a, 0, 1); a.claudeYolu = path.join(DEPO, 'test', 'sahte-claude.js'); a.gizliAdlar = { GizliMarka: 'Marka 1' }; });
  const p = spawn(process.execPath, [path.join(DEPO, 'server.js')], { env: { ...process.env, OFIS_KOK: kok, OFIS_PORT: '0' } });
  t.after(() => p.kill());
  const url = await new Promise((c, r) => { p.stdout.on('data', (d) => { const m = /http:\S+/.exec(d); if (m) c(m[0]); }); p.stderr.on('data', (d) => r(new Error(String(d)))); });
  const post = (y, b, h = {}) => fetch(url + y, { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: JSON.stringify(b) });
  const durum = async () => (await fetch(url + '/api/durum')).json();
  const bekle = async (id, sart = (g) => ['bitti', 'hata', 'durduruldu'].includes(g.durum)) => { for (let i = 0; i < 150; i++) { const g = (await durum()).gorevler.find((x) => x.id === id); if (sart(g)) return g; await new Promise((r) => setTimeout(r, 50)); } throw new Error('zaman aşımı'); };
  const ver = async (metin, hedef) => (await (await post('/api/gorev', { metin, hedef })).json()).id;

  assert.equal((await post('/api/gorev', { metin: 'x', hedef: 'calisan-1' }, { origin: 'https://kotu.example' })).status, 403);
  assert.equal((await fetch(url + '/api/gorev', { method: 'POST', body: '{}' })).status, 403);
  assert.equal(await new Promise((c) => http.get(url + '/api/durum', { headers: { host: 'kotu.example' } }, (r) => { r.resume(); c(r.statusCode); })), 403);
  assert.equal((await fetch(url + '/%2e%2e%2fofis.config.json')).status, 404);
  assert.equal((await post('/api/gorev', { metin: 'x', hedef: 'calisan-3' })).status, 409);

  const bir = await bekle(await ver('Şöyle "tırnaklı" GizliMarka işi', 'calisan-1'));
  assert.equal(bir.durum, 'bitti'); assert.equal(bir.rapor, 'calisan-1: Şöyle "tırnaklı" Marka 1 işi'); assert.equal(bir.token, 15);
  const zincir = await bekle(await ver('ikisi', 'otomatik'));
  assert.equal(zincir.durum, 'bitti'); assert.equal(zincir.adimlar.length, 2); assert.match(zincir.rapor, /calisan-2: devam[\s\S]*calisan-1: yap/); assert.equal(zincir.token, 45);
  assert.equal((await bekle(await ver('PATLA', 'calisan-1'))).durum, 'hata');
  const uzun = await ver('BEKLE', 'calisan-1'); await bekle(uzun, (g) => g.durum === 'calisiyor'); await new Promise((r) => setTimeout(r, 200));
  await post(`/api/gorev/${uzun}/durdur`, {}); assert.equal((await bekle(uzun)).durum, 'durduruldu');
});
