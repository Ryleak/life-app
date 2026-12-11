import { describe, expect, it } from 'vitest';
import type { UygulamaTarifi } from './oneri';
import { ogunYemekleri } from './ogunYemek';
import { ogunOku } from './program';

const tarif = (id: string, urunler: string[], sure = 20): UygulamaTarifi => ({
  id,
  ad: id,
  ozet: '',
  sure,
  porsiyon: 1,
  ogun: 'ana',
  kendi: false,
  adimlar: ['pisir'],
  malzemeler: urunler.map((urun) => ({ urun, ad: urun, birim: 'g', miktar: 100 })),
});

const [ogun] = ogunOku('Öğün 3:\n150 g tavuk göğsü\n50 g siyah pirinç / karabuğday');

describe('ogunYemekleri', () => {
  it('öğünün malzemeleriyle yapılanı önce verir, seçeneği bulur', () => {
    if (!ogun) throw new Error('öğün okunamadı');
    const l = ogunYemekleri(ogun, [
      tarif('kremali', ['tavuk-gogsu', 'krema']),
      tarif('pilavli', ['tavuk-gogsu', 'karabugday', 'kekik']),
      tarif('sade', ['tavuk-gogsu', 'zeytinyagi'], 10),
    ]);
    expect(l.map((x) => x.tarif.id)).toEqual(['pilavli', 'sade', 'kremali']);
    expect(l[0]?.secim).toEqual({ 0: 0, 1: 1 });
    expect(l[2]?.yok.map((m) => m.urun)).toEqual(['krema']);
  });

  it('ana proteini kullanmayanı ve iki yabancı malzemesi olanı almaz', () => {
    if (!ogun) throw new Error('öğün okunamadı');
    const l = ogunYemekleri(ogun, [
      tarif('yalniz-pilav', ['siyah-pirinc']),
      tarif('cok-yabanci', ['tavuk-gogsu', 'krema', 'mantar']),
    ]);
    expect(l).toEqual([]);
  });
});
