import { describe, expect, it } from 'vitest';
import {
  altCubukGuncelle,
  altCubukModulleri,
  modulAcikMi,
  modulDegistir,
  VARSAYILAN_ALT_CUBUK,
} from './modul';

describe('modul', () => {
  it('varsayılan alt çubuk 3 modül döner', () => {
    expect(altCubukModulleri(undefined)).toEqual(VARSAYILAN_ALT_CUBUK);
  });

  it('kapatılan modül alt çubuktan çıkarılıp yerine açık modül konur', () => {
    const ayar = modulDegistir({ altCubuk: ['takvim', 'rutin', 'spor'] }, 'spor', false);
    expect(modulAcikMi(ayar, 'spor')).toBe(false);
    const cubuk = altCubukModulleri(ayar);
    expect(cubuk).toHaveLength(3);
    expect(cubuk).not.toContain('spor');
  });

  it('takvim kapatılamaz', () => {
    const ayar = modulDegistir(undefined, 'takvim', false);
    expect(modulAcikMi(ayar, 'takvim')).toBe(true);
  });

  it('alt çubuk en fazla 3 benzersiz açık modül saklar', () => {
    const ayar = altCubukGuncelle(undefined, ['spor', 'spor', 'ogunler', 'takviye', 'mutfak']);
    expect(ayar.altCubuk).toEqual(['spor', 'ogunler', 'takviye']);
  });
});
