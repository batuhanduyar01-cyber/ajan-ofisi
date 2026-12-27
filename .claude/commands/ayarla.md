---
description: Çalışana dış servis (MCP), rutin ya da Telegram bildirimi ekler
argument-hint: "[servis | rutin | telegram]"
---
İstenen ayar: $ARGUMENTS (boşsa sor). Kullanıcıya adım adım, Türkçe ve sade anlat. Değişiklikten sonra `node server.js --kontrol` çalıştır.

## Servis (MCP)
1. Bağlantıyı çalışanın kendi klasöründe ekle: `claude mcp add --scope local --transport http <ad> <adres>`. Adresi servisin resmi belgesinden doğrula.
2. Kullanıcı o klasörde Claude Code'u açar, `/mcp` yazar ve bir kez giriş yapar.
3. İzinleri tek tek yaz: `"mcpIzin": { "<ad>": ["arac_1", "arac_2"] }`. Araç adları `mcp__<ad>__<araç>` biçiminin son parçasıdır. Yalnızca okuma ya da üretim araçları ver. Yayınlama, silme, gönderme, ödeme araçları verme; sunucu bilinen adları reddeder ama hepsini tanıyamaz, listeyi sen de denetle.
4. Kredi harcayan servislerde CLAUDE.md'ye "görev başına en fazla bir üretim" yaz.

## Rutin
`"rutinler": [{ "ad": "Sabah özeti", "tekrar": "gunluk", "saat": "08:00", "gorev": "..." }]`
- `tekrar`: `gunluk`, `haftalik` (`gun`: 1 pazartesi, 7 pazar) ya da `aylik-son-gun`.
- Ofis açık olmalı. Kaçan rutin 3 saat içinde açılırsa telafi edilir. Her rutin token harcar; yalnızca gerekeni kur.

## Telegram
Rutin raporları telefona gelir. Mesajı çalışan değil sunucu gönderir ve yalnızca kullanıcının kendi sohbetine.
1. Kullanıcı Telegram'da @BotFather'a `/newbot` yazar, ardından kendi botuna "merhaba" gönderir.
2. `gizli.json` dosyasını şu içerikle oluştur: `{ "telegram": { "token": "", "sohbetId": "" } }`. Token şifredir: sohbete yazdırma, dosyayı kullanıcı kendisi doldursun.
3. Sohbet numarası için kullanıcı tarayıcıda `https://api.telegram.org/bot<TOKEN>/getUpdates` adresini açar ve `chat.id` değerini dosyaya yazar.
