import { urunler } from './katalog';
import { describe, expect, it } from 'vitest';
import { ayristir, secimUygula, type Satir, miktarAdimi } from './ayristir';

const BUGUN = '2026-12-10';
const oku = (m: string) => ayristir(m, BUGUN);
const tek = (m: string): Satir => {
  const l = oku(m);
  expect(l).toHaveLength(1);
  return l[0] as Satir;
};

describe('ayristir', () => {
  it('tek satırda birkaç ürünü ayırır', () => {
    expect(oku('2 kg tavuk, 10 yumurta, süt 3 gün').map((s) => [s.urun, s.miktar, s.skt])).toEqual([
      ['tavuk-gogsu', 2000, '2026-12-12'],
      ['yumurta', 10, '2026-12-24'],
      ['sut', 1000, '2026-12-13'],
    ]);
  });

  it.each([
    ['1,5 kg kıyma', 'kiyma', 1500],
    ['1.5 kg kıyma', 'kiyma', 1500],
    ['kıyma 500g', 'kiyma', 500],
    ['yarım kilo kıyma', 'kiyma', 500],
    ['KIYMA 1 KG', 'kiyma', 1000],
    ['İNCİR', null, 1],
    ['2 lt süt', 'sut', 2000],
    ['2 süt', 'sut', 2000],
    ['500 pirinç', 'pirinc', 500],
    ['3 domates', 'domates', 360],
    ['domatesler', 'domates', 1000],
    ['2 paket 500 g makarna', 'makarna', 1000],
    ['2 paket yumurta', 'yumurta', 20],
    ['yumurta', 'yumurta', 10],
  ])('%s', (metin, urun, miktar) => {
    const s = tek(metin);
    if (urun === null) return expect(s.ad.length).toBeGreaterThan(0);
    expect([s.urun, s.miktar, s.sorun]).toEqual([urun, miktar, null]);
  });

  it.each([
    ['süt 3 gün', '2026-12-13'],
    ['süt 2 hafta', '2026-12-24'],
    ['süt yarın', '2026-12-11'],
    ['süt 15.12', '2026-12-15'],
    ['süt 15.12.2026', '2026-12-15'],
    ['süt skt 2026-12-20', '2026-12-20'],
    ['süt 5 ocak', '2027-01-05'],
    ['süt 8 aralık', '2026-12-08'],
  ])('tarih: %s', (metin, skt) => {
    const s = tek(metin);
    expect([s.urun, s.skt, s.sktTahmini]).toEqual(['sut', skt, false]);
  });

  it.each(['süt 31.02', 'süt 3 gün 5 gün', '0 yumurta', '3 kg'])('eklemez: %s', (metin) => {
    expect(tek(metin).sorun).not.toBeNull();
  });

  it('katalogda olmayanı yazıldığı gibi alır', () => {
    expect(tek('3 paket cips')).toMatchObject({ urun: null, ad: 'Cips', miktar: 3, sorun: null });
  });

  it('belirsizi tahmin etmez, seçilince miktarı ve tarihi korur', () => {
    const s = tek('300 g peynir 4 gün');
    expect(s.sorun).toBe('Hangisi?');
    expect(s.adaylar).toContain('beyaz-peynir');
    expect(secimUygula(s, 'beyaz-peynir', BUGUN)).toMatchObject({
      urun: 'beyaz-peynir',
      miktar: 300,
      skt: '2026-12-14',
      sorun: null,
    });
    expect(secimUygula(s, null, BUGUN)).toMatchObject({ urun: null, ad: 'Peynir', sorun: null });
  });

  it('seçim bozuk tarihi gizlemez', () => {
    expect(secimUygula(tek('peynir 31.02'), null, BUGUN).sorun).toBe('Tarih anlaşılmadı');
  });

  it('satır satır yapıştırılanı okur', () => {
    expect(oku('- 1 kg pirinç\n- bal\n\n').map((s) => s.urun)).toEqual(['pirinc', 'bal']);
  });
});

describe('miktar adımı', () => {
  it('pakete göre değişir', () => {
    expect(miktarAdimi({ urun: 'kiyma', birim: 'g' })).toBe(100);
    expect(miktarAdimi({ urun: 'pirinc', birim: 'g' })).toBe(250);
    expect(miktarAdimi({ urun: 'yumurta', birim: 'adet' })).toBe(1);
  });
});

describe('katalogdan seçme', () => {
  it('her ürünün adı kendisine çözülür', () => {
    const yanlis = Object.entries(urunler)
      .map(([id, u]) => [id, ayristir(u.ad, '2026-12-10').map((s) => s.urun ?? s.sorun)])
      .filter(([id, l]) => l?.length !== 1 || l[0] !== id);
    expect(yanlis).toEqual([]);
  });
});
