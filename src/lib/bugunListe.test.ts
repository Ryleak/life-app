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

  it('boş programda boş liste verir', () => {
    expect(bugununIsleri([], [], false)).toEqual([]);
  });
});
