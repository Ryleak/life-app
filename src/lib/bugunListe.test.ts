import { describe, expect, it } from 'vitest';
import { bugununIsleri } from './bugunListe';
import { ogunOku, takviyeOku } from './program';

describe('bugununIsleri', () => {
  it('öğün, takviye ve antrenmanı günün akışına dizer', () => {
    const ogunler = ogunOku('Öğün 1: yumurta\nÖğün 2: tavuk\nÖğün 3: tavuk\nÖğün 4: mezgit');
    const takviye = takviyeOku(
      'Yatmadan önce: ZMA\nSabah aç karnına: Prebiyotik\nSabah kahvaltı sonrası: D3\nAkşam: Glutamin',
    );
    expect(bugununIsleri(ogunler, takviye, true).map((x) => x.anahtar)).toEqual([
      'takviye:Sabah aç karnına',
      'ogun:Öğün 1',
      'takviye:Sabah kahvaltı sonrası',
      'ogun:Öğün 2',
      'spor',
      'ogun:Öğün 3',
      'takviye:Akşam',
      'ogun:Öğün 4',
      'takviye:Yatmadan önce',
    ]);
  });

  it('adı vakit söyleyen öğün o vakte oturur, tek öğün olsa bile', () => {
    const tek = bugununIsleri(ogunOku('Kahvaltı: yumurta'), takviyeOku('Sabah: D3'), false);
    expect(tek.map((x) => [x.anahtar, x.sira])).toEqual([
      ['takviye:Sabah', 8],
      ['ogun:Kahvaltı', 10],
    ]);
    const ad = bugununIsleri(ogunOku('Akşam: tavuk\nÖğle: pilav'), [], false);
    expect(ad.map((x) => x.anahtar)).toEqual(['ogun:Öğle', 'ogun:Akşam']);
    const aksam = bugununIsleri(
      ogunOku('Akşam: tavuk'),
      takviyeOku('Akşam: Omega 3\nAkşam yemeğinden sonra: Magnezyum'),
      false,
    );
    expect(aksam.map((x) => x.anahtar)).toEqual([
      'takviye:Akşam',
      'ogun:Akşam',
      'takviye:Akşam yemeğinden sonra',
    ]);
  });

  it('boş programda boş liste verir', () => {
    expect(bugununIsleri([], [], false)).toEqual([]);
  });
});
