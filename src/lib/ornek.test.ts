import { expect, it } from 'vitest';
import { bosDurum } from './depo';
import { bosMu, ornekDurum, ornekOnerilir } from './ornek';

it('örnek yalnız hiç kaydı olmayana önerilir', () => {
  const bos = bosDurum();
  expect(ornekOnerilir(bos)).toBe(true);
  expect(ornekOnerilir({ ...bos, olcumler: { '2026-12-15': { kilo: 80 } } })).toBe(false);
  expect(ornekOnerilir({ ...bos, tahliller: { '2026-12-15': { hgb: { deger: 15 } } } })).toBe(
    false,
  );
  expect(ornekOnerilir({ ...bos, gunluk: { '2026-12-15': { su: 250 } } })).toBe(false);
});

it('örnek veri işaretlidir ve boş sayılmaz', () => {
  const d = ornekDurum('2026-12-15');
  expect(d.ornek).toBe(true);
  expect(bosMu(d)).toBe(false);
});
