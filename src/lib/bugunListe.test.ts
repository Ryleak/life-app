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

  it('yazılı saatlere göre dizer; idman takviyesi yalnız antrenman günü çıkar', () => {
    const ogunler = ogunOku('Öğün 1: yumurta\nÖğün 2: tavuk\nÖğün 3: balık\nÖğün 4: muz');
    const takviye = takviyeOku(
      'Öğün 1 (08:30): D3\nÖğün 3 (18:00): Kreatin\nÖğün 4 (22:50, idman günü): Whey\nYatmadan önce (23:30): Magnezyum',
    );
    const l = bugununIsleri(ogunler, takviye, true);
    expect(l.map((x) => [x.anahtar, x.saat])).toEqual([
      ['ogun:Öğün 1', '08:30'],
      ['takviye:Öğün 1', '08:30'],
      ['ogun:Öğün 2', undefined],
      ['ogun:Öğün 3', '18:00'],
      ['takviye:Öğün 3', '18:00'],
      ['spor', undefined],
      ['ogun:Öğün 4', '22:50'],
      ['takviye:Öğün 4', '22:50'],
      ['takviye:Yatmadan önce', '23:30'],
    ]);
    const dinlenme = bugununIsleri(ogunler, takviye, false).map((x) => x.anahtar);
    expect(dinlenme).not.toContain('takviye:Öğün 4');
    expect(dinlenme).not.toContain('spor');
    const secilen = bugununIsleri(ogunler, takviye, true, { spor: '07:00' });
    expect(secilen[0]).toMatchObject({ anahtar: 'spor', saat: '07:00' });
  });

  it('saatsiz "Öğün 2" takviyesi o öğünün hemen ardından gelir', () => {
    const l = bugununIsleri(ogunOku('Öğün 1: a\nÖğün 2: b'), takviyeOku('Öğün 2: Çinko'), false);
    expect(l.map((x) => x.anahtar)).toEqual(['ogun:Öğün 1', 'ogun:Öğün 2', 'takviye:Öğün 2']);
  });
});
