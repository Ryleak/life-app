import { describe, expect, it } from 'vitest';
import { TURLER, URUN_NOTLARI } from './besinMetin';
import { besinOzeti, besinTuru, porsiyonu, REHBER_KIMLIKLERI, rehberListesi } from './besinRehberi';
import { makroHesapla } from './diyet';
import { urunler } from './katalog';

describe('besin rehberi', () => {
  it('yenebilir her ürünün türü ve porsiyonu var; temizlik ve araç gereç girmez', () => {
    expect(REHBER_KIMLIKLERI.length).toBeGreaterThan(300);
    for (const id of REHBER_KIMLIKLERI) {
      expect(besinTuru(id), id).toBeDefined();
      expect(porsiyonu(id), id).toBeGreaterThan(0);
    }
    expect(besinTuru('sivi-sabun')).toBeUndefined();
    expect(besinOzeti('tava')).toBeUndefined();
  });

  it('hiçbir tür boş kalmaz ve notlar gerçek ürünlere yazılmıştır', () => {
    const dolu = new Set<string | undefined>(REHBER_KIMLIKLERI.map(besinTuru));
    for (const t of Object.keys(TURLER)) expect(dolu.has(t), t).toBe(true);
    for (const id of Object.keys(URUN_NOTLARI)) expect(urunler[id], id).toBeDefined();
  });

  it.each([
    ['tavuk-gogsu', 'yagsiz-protein'],
    ['somon', 'yagli-protein'],
    ['muz', 'meyve'],
    ['brokoli', 'sebze'],
    ['bulgur', 'tahil'],
    ['nohut', 'baklagil'],
    ['patates', 'nisastali'],
    ['donuk-patates', 'hamur'],
    ['kasar', 'peynir'],
    ['ceviz', 'kuruyemis'],
    ['kahve', 'kafein'],
    ['su', 'icecek'],
    ['limon-suyu', 'aromatik'],
  ])('%s → %s', (id, tur) => {
    expect(besinTuru(id)).toBe(tur);
  });

  it('paketten yazılan değer tablodakinin önüne geçer', () => {
    const o = besinOzeti('whey', { whey: [80, 5, 2] });
    expect(o).toMatchObject({ protein: 80, kcal: 358, yaklasik: false });
  });

  it('sıralar, süzer ve arar', () => {
    const l = rehberListesi({ arama: '', tur: 'meyve', sirala: 'kcal' });
    expect(l.every((x) => x.tur === 'meyve')).toBe(true);
    const gramli = l.filter((x) => x.birim !== '1 adet').map((x) => x.kcal);
    expect(gramli).toEqual([...gramli].sort((a, b) => a - b));
    expect(l.at(-1)?.birim).toBe('1 adet');
    expect(rehberListesi({ arama: 'muz', tur: '', sirala: 'ad' })[0]?.id).toBe('muz');
    expect(rehberListesi({ arama: 'zzzz', tur: '', sirala: 'ad' })).toEqual([]);
  });

  it('Bilgi konularında verilen miktarlar tabloyla tutar', () => {
    for (const [urun, miktar] of [
      ['tavuk-gogsu', 135],
      ['somon', 150],
      ['ton-baligi', 120],
      ['yumurta', 5],
      ['suzme-yogurt', 330],
      ['lor', 215],
      ['yesil-mercimek', 125],
    ] as const) {
      const { protein } = makroHesapla([{ urun, miktar }]);
      expect(Math.abs(protein - 30), urun).toBeLessThanOrEqual(1);
    }
    const icecek = makroHesapla([
      { urun: 'sut', miktar: 300 },
      { urun: 'muz', miktar: 120 },
      { urun: 'yulaf', miktar: 50 },
      { urun: 'fistik-ezmesi', miktar: 20 },
    ]);
    expect(icecek.protein).toBe(22);
    expect(Math.abs(icecek.kcal - 600)).toBeLessThanOrEqual(10);
  });
});
