import { describe, expect, it } from 'vitest';
import { miktarYaz, tarifSemasi } from './tarif';

const tarif = (urun: string) => ({
  ad: 'Deneme',
  ozet: 'Deneme tarifi',
  sure: 10,
  porsiyon: 1,
  ogun: 'ana',
  malzemeler: [{ urun, miktar: 100 }],
  adimlar: ['Pişir.'],
});

describe('tarif', () => {
  it('katalogdaki ürünü kabul eder', () => {
    expect(tarifSemasi.safeParse(tarif('domates')).success).toBe(true);
  });

  it.each(['olmayan-urun', 'toString'])('katalogda olmayan ürünü reddeder: %s', (urun) => {
    expect(tarifSemasi.safeParse(tarif(urun)).success).toBe(false);
  });

  it('miktarı okunur yazar', () => {
    expect(miktarYaz('yumurta', 10)).toBe('10 adet');
    expect(miktarYaz('domates', 700)).toBe('700 g');
    expect(miktarYaz('tavuk-gogsu', 1500)).toBe('1,5 kg');
  });
});

// Yapılış "şunu yap" diye geçilmez: hazırlık, ısı, süre ve pişme belirtisi yazılır.
const tarifler = import.meta.glob<{ adimlar: string[] }>('../content/tarifler/*.json', {
  eager: true,
  import: 'default',
});

describe('tarif yapılışı', () => {
  it.each(Object.entries(tarifler))('%s adım adım yazılmış', (_, t) => {
    expect(t.adimlar.length).toBeGreaterThanOrEqual(4);
    expect(t.adimlar.join(' ').length).toBeGreaterThanOrEqual(150);
  });
});
