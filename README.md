# Ajan Ofisi

Claude Code çalışanlarınızı tek ekranda toplayan yerel bir 3D ofis. Masalar hazır, iş tanımları boş gelir: indirirsiniz, Claude size sorular sorar ve ofisi sizin işinize göre doldurur.

**[Tarayıcıda dene](https://batuhanduyar01-cyber.github.io/ajan-ofisi/)**: kurulum gerekmez, görevler demo olarak oynar.

![Ofisin ekran görüntüsü](docs/onizleme.png)

## Gerekenler

- [Claude Code](https://code.claude.com/docs) ve bir Claude aboneliği
- [Node.js](https://nodejs.org) 20 ya da üstü

Başka bir şey kurulmaz; `npm install` gerekmez.

## Kurulum

1. Bu sayfada **Code > Download ZIP** ile indirip klasörü açın ya da `git clone` kullanın.
2. Klasörü Claude Code'da açın ve şunu yazın:

   ```
   /kur
   ```

3. Claude'un sorularını yanıtlayın. Ofisi açmak için Mac'te `baslat.command`, Windows'ta `baslat.bat` dosyasına çift tıklayın. Mac dosyayı engellerse terminalde bu klasörde `node server.js --ac` yazın.

Önce ofise bakmak isterseniz başlatma dosyasını açın, **Demo** kutusunu işaretleyip bir görev verin. Demo token harcamaz.

## Ofiste neler var

- **Gündüz, akşam ve gece:** saate göre kendiliğinden değişir ya da siz seçersiniz.
- **Yaşayan ekip:** boştaki çalışanlar kahve alır, kanepede oturur, masa tenisi oynar. Görev gelince masalarına döner.
- **Görev akışı:** Genel müdürden masaya kâğıt uçak gider, ekran canlanır, iş bitince konfeti patlar.
- **Sinema:** panelleri gizler ve kamerayı yavaşça döndürür; ekran kaydı için uygundur. Çıkmak için Esc.
- **Kart görünümü:** 3D'yi zorlayan bilgisayarlar için sade ekran.

## Claude Code komutları

| Komut | Ne yapar |
|---|---|
| `/kur` | Ofisin adını, ekiplerini ve ilk çalışanı hazırlar |
| `/ise-al muhasebeci` | Sizinle iş görüşmesi yapar, boş masaya çalışan alır |
| `/ayarla` | Dış servis (MCP), rutin ya da Telegram bildirimi ekler |

## Nasıl çalışır

- **Her çalışan bir klasördür.** İş tanımı o klasördeki `CLAUDE.md` dosyasıdır.
- **Genel müdür dağıtır.** Kişi seçmezseniz görevi okuyup doğru çalışana verir. Kişiyi siz seçerseniz devreye girmez ve token harcamaz.
- **Görev, yeni bir Claude Code oturumudur.** Rapor panelde görünür; isterseniz aynı konuşmaya terminalde devam edersiniz.
- **Ofis kendisi token harcamaz.** Token yalnızca bir görev ya da rutin çalışırken aboneliğinizin limitinden düşer.

## Güvenlik

- Panel yalnızca kendi bilgisayarınızdan açılır.
- Dosya araçları çalışanın kendi klasörüyle sınırlıdır. İzin listesinde olmayan her araç reddedilir.
- Çalışan kendi iş tanımını değiştiremez.
- Bir çalışana komut izni (`Bash(...)`) verirseniz o komut klasör sınırına uymaz. Yalnızca gerçekten gerekeni, dar biçimde verin.
- "Yayınlama, mesaj gönderme, ödeme yapma" kuralı her göreve eklenir. Bu bir talimattır; asıl koruma, o işi yapan servis iznini hiç vermemektir.
- Bilgisayarda `ANTHROPIC_API_KEY` tanımlı olsa bile ofis onu kullanmaz. Ücretli API isterseniz `ucretliApiKullan` ayarını `true` yapın.
- Gerçek ödeme, sipariş ya da müşteri verisi olan klasörleri ofise bağlamayın.

## Kişisel dosyalarınız

`ofis.config.json`, `gizli.json`, `calisanlar/` ve `veri/` git'e girmez. Projeyi güncellediğinizde ya da kendi kopyanızı paylaştığınızda bu dosyalar sizde kalır.

## Sorun çıkarsa

Hata mesajını olduğu gibi kopyalayıp Claude Code'a yapıştırın. Ayarları denetlemek için: `node server.js --kontrol`

- **Çalışan başlamıyor (Windows):** `ofis.config.json` içindeki `claudeYolu` alanına `claude.exe` dosyasının tam yolunu yazın.
- **Panel açılmıyor:** Ofis zaten açık olabilir ya da port doludur. `ofis.port` değerini değiştirin.

## Teşekkür

Fikir, Fatih Demirel'in [dijital ajan ofisi videosundan](https://www.youtube.com/watch?v=4LWglS1Wkqk) geliyor. Kod bu proje için sıfırdan yazıldı. 3D görünüm [three.js](https://threejs.org) kullanır (MIT). Bu proje Anthropic'in resmi bir ürünü değildir.

Lisans: MIT
