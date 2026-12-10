import { describe, expect, it } from 'vitest';
import { ANAHTAR, BOZUK_ANAHTAR, bosDurum, disaAktar, iceAktar, kaydet, yukle } from './depo';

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

  it('yedek gidiş dönüşte aynı kalır', () => {
    const durum = { ...bosDurum(), not: 'ğüşıöç' };
    expect(iceAktar(disaAktar(durum))).toEqual(durum);
  });

  it('yedek olmayan dosyayı reddeder', () => {
    expect(() => iceAktar('{"baska":1}')).toThrow('yedeği değil');
  });
});
