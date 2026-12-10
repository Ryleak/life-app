import { describe, expect, it } from 'vitest';
import { alinaniYerlestir, alisverisListesi, elleEkle, elleDegistir } from './alisveris';
import { ayristir } from './ayristir';
import { bosDurum, type Durum } from './depo';
import { kutuEkle, takviyeIhtiyaci, takviyeRafi } from './takviye';

const BUGUN = '2026-12-10';
const durum = (x: Partial<Durum> = {}): Durum => ({
  ...bosDurum(),
  program: { takviye: 'Sabah: deneme 1 kapsül\nAkşam: deneme, örnek 5 g' },
  ...x,
});
const adlar = (d: Durum) => alisverisListesi(d, BUGUN).map((s) => [s.ad, s.miktar, s.reyon]);

describe('takviye', () => {
  it('kalan günü günlük doza göre bulur', () => {
    const raf = takviyeRafi(durum({ takviyeStok: { deneme: 15 } }));
    expect(raf.get('deneme')).toMatchObject({ gunluk: 2, doz: 15, gun: 7 });
    expect(raf.get('ornek')?.gun).toBeNull();
  });

  it('azalınca listeye kendiliğinden girer, sayılmayan girmez', () => {
    expect(adlar(durum({ takviyeStok: { deneme: 16 } }))).toEqual([]);
    expect(adlar(durum({ takviyeStok: { deneme: 15 } }))).toEqual([['Deneme', 1, 'Takviye']]);
  });

  it('elle eklenen, azalanla iki kez sayılmaz', () => {
    const d = elleDegistir(
      durum({ takviyeStok: { deneme: 1 } }),
      takviyeIhtiyaci({ ad: 'Deneme' }),
    );
    expect(adlar(d)).toEqual([['Deneme', 1, 'Takviye']]);
    expect(elleDegistir(d, takviyeIhtiyaci({ ad: 'Deneme' })).sepet?.elle).toEqual([]);
  });

  it('alınan takviye rafa, yiyecek mutfağa girer', () => {
    let d = durum({ takviyeStok: { deneme: 3 }, takviyeKutu: { deneme: 60 } });
    d = elleDegistir(d, takviyeIhtiyaci({ ad: 'Örnek' }));
    d = elleEkle(d, ayristir('2 yumurta', BUGUN));
    const s = alinaniYerlestir(d, alisverisListesi(d, BUGUN), BUGUN);
    expect(s.durum.takviyeStok).toEqual({ deneme: 63 });
    expect(s.sayilmayan).toEqual(['Örnek']);
    expect(s.durum.stok?.map((p) => p.urun)).toEqual(['yumurta']);
    expect(s.durum.sepet?.elle).toEqual([]);
    expect(kutuEkle(d, 'deneme').takviyeStok).toEqual({ deneme: 63 });
  });
});
