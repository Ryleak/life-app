import { describe, expect, it } from 'vitest';
import { ANAHTAR, BOZUK_ANAHTAR, bosDurum, disaAktar, iceAktar, kaydet, oku, yukle } from './depo';

function sahteDepolama(baslangic: Record<string, string> = {}) {
  const veri = new Map(Object.entries(baslangic));
  return {
    veri,
    getItem: (k: string) => veri.get(k) ?? null,
    setItem: (k: string, v: string) => void veri.set(k, v),
  };
}

describe('depo', () => {
  it('ilk açılışta boş durum verir', () => {
    expect(yukle(sahteDepolama())).toEqual(bosDurum());
  });

  it('kaydedileni tanımadığı alanlarla birlikte geri okur', () => {
    const d = sahteDepolama();
    const durum = { ...bosDurum(), gelecektekiAlan: [1, 2] };
    kaydet(durum, d);
    expect(yukle(d)).toEqual(durum);
  });

  it.each(['{bozuk', '{"surum":99}', 'null'])('okunamayan kaydı silmez: %s', (ham) => {
    const d = sahteDepolama({ [ANAHTAR]: ham });
    expect(yukle(d)).toEqual(bosDurum());
    expect(d.veri.get(BOZUK_ANAHTAR)).toBe(ham);
  });

  it('bozuk parçayı çıkarır, gerisini kurtarır, ham hali saklar', () => {
    const ham = JSON.stringify({
      surum: 1,
      favoriler: ['a', 5, 'b'],
      sayac: { elma: 2, armut: 'iki' },
      takviyeStok: 'bozuk',
      tarifler: [{ ad: 'yarım' }],
      gelecektekiAlan: 1,
    });
    const d = sahteDepolama({ [ANAHTAR]: ham });
    const { durum, sorun } = oku(d);
    expect(sorun).toBe('kismi');
    expect(durum).toEqual({
      surum: 1,
      favoriler: ['a', 'b'],
      sayac: { elma: 2 },
      tarifler: [],
      gelecektekiAlan: 1,
    });
    expect(d.veri.get(BOZUK_ANAHTAR)).toBe(ham);
    expect(oku(d)).toEqual({ durum, sorun: null });
  });

  it('ham hali saklanamazsa asıl kaydın üzerine yazmaz', () => {
    const ham = '{"surum":1,"favoriler":[5]}';
    const d = sahteDepolama({ [ANAHTAR]: ham });
    d.setItem = () => {
      throw new Error('yer yok');
    };
    expect(oku(d).sorun).toBe('kismi');
    expect(d.veri.get(ANAHTAR)).toBe(ham);
  });

  it('kayıt yokluğunu ve bozukluğu ayırt eder', () => {
    expect(oku(sahteDepolama()).sorun).toBe('yok');
    expect(oku(sahteDepolama({ [ANAHTAR]: '{bozuk' })).sorun).toBe('bozuk');
  });

  it('yedek gidiş dönüşte aynı kalır', () => {
    const durum = { ...bosDurum(), not: 'ğüşıöç' };
    expect(iceAktar(disaAktar(durum))).toEqual(durum);
  });

  it('yedek olmayan dosyayı reddeder', () => {
    expect(() => iceAktar('{"baska":1}')).toThrow('yedeği değil');
  });
});
