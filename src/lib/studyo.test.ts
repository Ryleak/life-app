import { describe, expect, it } from 'vitest';
import { animasyonluHareket, iletidekiHareket, studyoAdresi } from './studyo';

describe('hareket stüdyosu', () => {
  it('adres hareketi ve temayı taşır', () => {
    expect(studyoAdresi('rdl', 'koyu')).toBe('/form-studyo/?gomulu=koyu#rdl');
  });

  it('yalnız tanınan hareketin iletisini kabul eder', () => {
    expect(iletidekiHareket({ tur: 'form-studyo:hareket', id: 'rdl' })).toBe('rdl');
    expect(iletidekiHareket({ tur: 'form-studyo:hareket', id: '<b>' })).toBeNull();
    expect(iletidekiHareket({ tur: 'baska', id: 'rdl' })).toBeNull();
    expect(iletidekiHareket('rdl')).toBeNull();
    expect(iletidekiHareket(null)).toBeNull();
  });

  it('içe sıkıştırmaya dışa açma animasyonu vermez', () => {
    expect(animasyonluHareket('Hip Adduction Machine')).toBeNull();
    expect(animasyonluHareket('Hip Abduction Machine')?.id).toBe('hip_abduction');
    expect(animasyonluHareket('Romanian Deadlift')?.id).toBe('rdl');
  });
});
