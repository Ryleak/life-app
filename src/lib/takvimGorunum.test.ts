import { describe, expect, it } from 'vitest';
import { bosDurum } from './depo';
import { rutinEkle } from './rutin';
import { ayIzgarasi, guneGoreGrupla, haftaSeridi, takvimOlaylari } from './takvimGorunum';

const BUGUN = '2026-12-13';

describe('takvimGorunum', () => {
  it('ay ızgarası Pazartesi başlar ve 7’nin katıdır', () => {
    const hucreler = ayIzgarasi(2026, 12);
    expect(hucreler.length % 7).toBe(0);
    expect(hucreler[0]?.tarih).toBe('2026-11-30');
    expect(hucreler.some((h) => h.tarih === '2026-12-31' && h.ayIci)).toBe(true);
  });

  it('hafta şeridi seçili günü içeren 7 günü verir', () => {
    const hafta = haftaSeridi(BUGUN);
    expect(hafta).toHaveLength(7);
    expect(hafta[0]).toBe('2026-12-07');
    expect(hafta[6]).toBe('2026-12-13');
  });

  it('rutin, spor, skt ve ölçüm olaylarını birleştirir ve filtreler', () => {
    const durum = {
      ...bosDurum(),
      rutinler: rutinEkle([], {
        id: 'ev',
        ad: 'Evi süpür',
        kategori: 'ev',
        periyotGun: 7,
        bugun: '2026-12-01',
        sonTarih: '2026-12-07', // sonraki 14 Ara
      }),
      gunluk: { '2026-12-12': { setler: { '0:0': 3 } } },
      stok: [
        {
          id: 'p1',
          urun: 'sut',
          ad: 'Süt',
          miktar: 1000,
          ilk: 1000,
          birim: 'ml' as const,
          yer: 'buzdolabi' as const,
          skt: '2026-12-15',
          sktTahmini: false,
        },
      ],
      olcumler: { '2026-12-13': { kilo: 77.6 } },
    };

    const hepsi = takvimOlaylari(durum, '2026-12-01', '2026-12-31', BUGUN);
    expect(hepsi.map((o) => o.tur)).toEqual(
      expect.arrayContaining(['rutin', 'spor', 'mutfak', 'olcum']),
    );
    const gruplu = guneGoreGrupla(hepsi);
    expect(gruplu['2026-12-07']?.[0]?.durum).toBe('yapildi');
    expect(gruplu['2026-12-14']?.[0]?.durum).toBe('planli');

    const sadeceRutin = takvimOlaylari(durum, '2026-12-01', '2026-12-31', BUGUN, 'rutin');
    expect(sadeceRutin.every((o) => o.tur === 'rutin')).toBe(true);
  });
});
