import { describe, expect, it } from 'vitest';
import { animasyonKimligi, iletidekiHareket, sahneKimligi, studyoAdresi } from './studyo';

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

  it('içe sıkıştırma kendi yönüyle, ikisi birlikteyse dışa açmayla açılır', () => {
    expect(animasyonKimligi('Hip Adduction Machine')).toBe('hip_abduction/ice');
    expect(animasyonKimligi('Hip Abduction Machine')).toBe('hip_abduction');
    expect(animasyonKimligi('Hip Abduction / Adduction')).toBe('hip_abduction');
    expect(animasyonKimligi('Romanian Deadlift')).toBe('rdl');
  });

  it('adresteki kimlik bilinen bir sahneye iner', () => {
    expect(sahneKimligi('hip_abduction/ice')).toBe('hip_abduction/ice');
    expect(sahneKimligi('rdl')).toBe('rdl');
    expect(sahneKimligi('rdl/ice')).toBe(sahneKimligi(''));
  });
});
