import { expect, it } from 'vitest';
import { CIZIM_ADLARI } from '../uygulama/Cizim';
import { ara, duzle, tamBul, urunler } from './katalog';

it('katalogda en az 200 ürün var', () => {
  expect(Object.keys(urunler).length).toBeGreaterThanOrEqual(200);
});

it('hiçbir ad iki üründe geçmez', () => {
  const adlar = Object.values(urunler).flatMap((u) => [u.ad, ...u.esAd].map(duzle));
  expect(adlar.filter((a, i) => adlar.indexOf(a) !== i)).toEqual([]);
});

it('her ürünün çizimi var', () => {
  expect(Object.values(urunler).filter((u) => !CIZIM_ADLARI.includes(u.cizim))).toEqual([]);
});

it('Türkçe harfleri tanır', () => {
  expect(tamBul('YOĞURT')).toBe('yogurt');
  expect(tamBul('kıyma')).toBe('kiyma');
  expect(ara('tavuk')[0]).toBe('tavuk-gogsu');
  expect(ara('  ')).toEqual([]);
});
