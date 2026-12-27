---
description: Boş bir masaya çalışan alır; iş görüşmesi yapıp iş tanımını yazar
argument-hint: "[rol, örn. muhasebeci]"
---
Bir çalışan işe alacaksın. İstenen rol: $ARGUMENTS (boşsa sor).

Önce iş görüşmesi yap. Soruları TEK TEK sor, cevabı bekle:
1. Bu çalışandan tam olarak ne bekliyorsun? Üç örnek görev söyle.
2. Hangi dosyalarla çalışacak? Var olan bir proje klasörü mü kullanacak, ofisteki boş klasör mü?
3. Çıktı nasıl görünmeli? (dil, ton, biçim, uzunluk)
4. Kesinlikle neyi yapmasın?
5. Neyi yapmadan önce onay gereksin?
6. İnternet araması ya da bir dış servis gerekiyor mu?

Sonra:
- Çalışanın klasöründeki `CLAUDE.md` dosyasını `sablon/CLAUDE.md` başlıklarıyla doldur. En fazla 60 satır; her görevde okunur, uzunluk token harcar. YAPMA bölümü somut olsun. Klasörde zaten bir CLAUDE.md varsa üzerine yazma; ekleme gerekiyorsa göster ve onay al. Şifre ve anahtar yazma.
- `ofis.config.json` içinde ilk boş masayı doldur. Boş masa yoksa listeye yenisini ekle.

| Alan | Kural |
|---|---|
| `ad`, `aciklama` | İkisi de dolunca masa "hazır" olur. Genel müdür işi `aciklama` cümlesine bakarak dağıtır. |
| `klasor` | Ofise göre ya da tam yol. Windows'ta `C:/...` biçiminde `/` kullan. |
| `araclar` | En az yetki. Okuyan: `Read, Glob, Grep`. Dosya üreten: ayrıca `Write, Edit`. İnternet: `WebSearch, WebFetch`. |
| Komut izni | Yalnızca dar biçimde: `Bash(npx remotion render:*)`. Düz `Bash`, `Bash(node:*)`, `Bash(python3:*)` reddedilir. Ne anlama geldiğini kullanıcıya açıkla: komut izni dosya araçlarındaki klasör sınırına uymaz. |
| `model` | `haiku`, `sonnet` ya da `opus`. Emin değilsen `sonnet`. |

- `node server.js --kontrol` çalıştır, hataları düzelt.
- İş tanımını kullanıcıya göster, onay al. Panelden küçük bir deneme görevi verdir.
- Sonucu birlikte değerlendirin; kullanıcı neyi beğenmediyse CLAUDE.md'ye kalıcı kural olarak ekle.
