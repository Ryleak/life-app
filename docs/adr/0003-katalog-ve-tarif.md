# ADR-0003: Ortak ürün kataloğu ve özgün tarifler

- Durum: Kabul edildi · 2026-12-10
- İlgili değişmezler: CLAUDE.md §3 madde 5-8

## Bağlam
Eksik malzemenin kendiliğinden çıkması için stok, plan ve tarif aynı üründen söz etmelidir. Hedef yüzlerce tarif.

## Karar
Ürünler `src/veri/katalog.json` içinde kimlikle tanımlanır; tarifler bu kimliklere bağlanır ve derlemede doğrulanır. Tarif metinleri özgün yazılır.

## Sonuçlar
Yeni tarif önce ürününü kataloğa ekler. Alışveriş listesi her zaman hesapla bulunur.

## Reddedilen seçenekler
- Serbest metin malzeme: "domates" ile "2 domates" eşleşmez.
- Hazır tarif siteleri: telif ve bağımlılık.
