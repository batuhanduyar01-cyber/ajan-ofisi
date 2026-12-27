---
description: Ofisi ilk kez kurar; sorular sorup ekipleri ve ilk çalışanı hazırlar
---
Kullanıcının Ajan Ofisi'ni kuracaksın. Büyük ihtimalle kod bilmiyor: Türkçe, kısa ve sade konuş. Soruları TEK TEK sor ve cevabı bekle.

Çekirdek kodu (`server.js`, `motor.js`, `config.js`, `rutin.js`, `public/`) değiştirme. Kişisel her şey `ofis.config.json` ve `calisanlar/` içindedir; ikisi de git'e girmez.

1. `node server.js --kontrol` çalıştır. Node yoksa ya da 20'den eskiyse nasıl kurulacağını anlat; onaysız program kurma. Claude Code bulunamazsa yolunu bul (Windows'ta `where claude`, Mac'te `which claude`) ve `claudeYolu` alanına yaz. Windows'ta `claude.cmd` çalışmaz; `claude.exe` gerekir.
2. Kullanıcıya başlatma dosyasını açtır (Mac: `baslat.command`, Windows: `baslat.bat`), Demo kutusuyla bir görev denesin. Mac dosyayı engellerse Sistem Ayarları > Gizlilik ve Güvenlik bölümünden izin verilebileceğini söyle.
3. Sırayla sor:
   - Ofisin adı ve sana nasıl hitap edilsin?
   - Claude planın Pro mu, Max mı? (Pro ise çalışanlara `sonnet`; Max ise çok düşünen işlere `opus` önerebilirsin.)
   - Hangi ekipler olsun? Kaç çalışan düşünüyorsun?
   - Hiçbir çalışanın dokunmaması gereken klasörler hangileri? (Gerçek ödeme, sipariş, müşteri verisi.) Bunları `yasakKlasorler` listesine yaz.
   - Ekranda gizlenmesi gereken marka ya da müşteri adı var mı? `gizliAdlar`: `{"Gerçek Ad": "Marka 1"}`
4. Planı tablo halinde göster, onay al, `ofis.config.json` dosyasını güncelle. Kullanılmayan boş masaları istersen kaldır; en az biri kalsın.
5. `node server.js --kontrol` ile doğrula. Açık ofis değişikliği kendiliğinden gösterir.
6. İlk çalışan için `/ise-al` adımlarına geç (`.claude/commands/ise-al.md`). İlk hafta tek çalışanla başlamayı öner.
