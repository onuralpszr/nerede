# Veri seti

Tüm veri `data/` altında JSON Lines biçiminde: her satırda bir kayıt. Okuması, karşılaştırması ve genişletmesi kolay.

| Dosya | Kayıt | İçerik |
|---|---|---|
| `istanbul.jsonl` | 107 | yerler, yemekler, ulaşım ve ipuçları (55 Türkçe, 52 İngilizce) |
| `devfest.jsonl` | 16 | DevFest İstanbul 2026 ve GDG İstanbul (8 TR, 8 EN), 2025 ile ilgili 4 kayıt `"collection": "devfest2025"` kullanıyor |
| `embeddinggemma.jsonl` | 24 | model hakkında notlar (12 TR, 12 EN) |
| `devfest_talks.jsonl` | 22 | DevFest İstanbul 2026 konuşmaları, her konuşmacıdan bir tane (10 TR, 12 EN), `talks` koleksiyonu, `speaker`, `company`, `track` ve `spoken` alanlarıyla |
| `images.jsonl` + `images/` | 106 | neredeyse her yer için bir fotoğraf, yazarı ve lisansıyla |
| `query_images.jsonl` + `query_images/` | 27 | bazı yerlerin ikinci bir fotoğrafı, fotoğrafla aramada sorgu olarak ([ayrıntılar](workshop/7-photos.md#by-photo)) |
| `eval_queries.jsonl` | 72 | doğru cevabın kimliğiyle birlikte sorular |
| `eval_short.jsonl` | 24 | tek kelimelik sorgular ve doğru sayılan tüm kayıtlar |

## Bir yer kaydı

Dosyada bu tek bir satır. Burada okunsun diye açıldı ve metin kısaltıldı.

```json
{
  "id": "galata-kulesi",
  "title": "Galata Kulesi",
  "district": "Beyoğlu",
  "category": "view",
  "lang": "tr",
  "text": "1348'de Cenevizliler tarafından inşa edilen taş kule, Haliç ve …",
  "source": "https://tr.wikipedia.org/wiki/Galata_Kulesi",
  "wiki_en": "Galata Tower",
  "wiki_tr": "Galata Kulesi",
  "lat": 41.02555556,
  "lon": 28.97416667
}
```

Her belge bilerek **tek** dilde yazıldı. Türkçe bir soru İngilizce belgeleri, İngilizce bir soru Türkçe belgeleri bulmak
zorunda. Çok dilli bir embedding modeli tam olarak bunun için var.

## Nasıl doğrulandı

- **Yerler**: her kayıt, karşılaştırıldığı İngilizce ya da Türkçe Wikipedia maddesini (`source`) gösteriyor.
  Wikipedia'nın kapsamadığı pratik ipuçları (balık ekmeğin yanında turşu suyu gibi) resmi siteler ve gezi rehberleriyle
  kontrol edildi. İki kontrol turu, tüm kaynaklarıyla birlikte, `data/drafts/factcheck_report.md` ve
  `data/drafts/factcheck_round2.md` dosyalarında.
- **DevFest**: yalnızca [devfest.istanbul](https://devfest.istanbul/) ve arşivindeki bilgiler ve 2025 tarihi için bir Webrazzi
  haberi. Tarih, mekân ve bilet fiyatları 28 Ekim 2026'da site ve Kommunity ile yeniden kontrol edildi. Fiyatlar değişebilir.
- **EmbeddingGemma**: yalnızca model kartları ve Google'ın duyuru yazılarındaki bilgiler.
- **Konuşmalar**: başlıklar, konuşmacılar, kategoriler ve özetler [devfest.istanbul/speakers](https://devfest.istanbul/speakers) sayfasından.
  Her kayıt `source` alanında konuşmacının sayfasına bağlanıyor.

!!! warning "Alıntılamadan önce bir daha kontrol et"
    Veri bir atölye demosu için hazırlandı. Bir hata görürsen satırı düzelt ve indeksi yeniden kur.

## Fotoğraflar ve lisanslar

`scripts/data/fetch_images.py` her yerin Wikipedia maddesindeki ana görseli Wikimedia Commons'tan indirir ve yalnızca lisansı
CC0, CC BY, CC BY-SA, Free Art License ya da kamu malı ise tutar.
Her fotoğrafın yazarı, lisansı ve kaynak sayfası `data/images.jsonl` ve `data/images/ATTRIBUTION.md` dosyalarında.
Uygulama da her fotoğrafın altında bu bilgiyi gösteriyor.

## Kendin ekle

1. `data/istanbul.jsonl` dosyasına (ya da başka bir koleksiyona) benzersiz `id` ile bir satır ekle.
2. İstersen fotoğraf ekle: `data/images/<id>.jpg` dosyasını koy ve `data/images.jsonl` dosyasına bir satır yaz.
3. `uv run workshop/02_build_index.py` çalıştır ve ara.
