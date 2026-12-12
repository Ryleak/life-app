import { describe, expect, it } from 'vitest';
import type { UygulamaTarifi } from './oneri';
import { ayristir } from './ayristir';
import { stogaEkle } from './stok';
import { bosDurum } from './depo';
import { gunKaydi, seciliKalemler } from './gunluk';
import { ogunYemekleri, pisirilecekler, pisirmeSekli, yemegiBirak, yemegiSec } from './ogunYemek';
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

describe('pisirilecekler', () => {
  const GUN = '2026-12-11';
  const l = [
    tarif('tavuklu', ['tavuk-gogsu', 'zeytinyagi']),
    tarif('balik', ['mezgit', 'limon']),
    tarif('omlet', ['yumurta', 'kasar']),
  ];
  const o = () => {
    if (!ogun) throw new Error('öğün okunamadı');
    return ogun;
  };
  const idler = (x: ReturnType<typeof pisirilecekler>) => x.map((y) => y.tarif.id);

  it('yalnız öğünün ana proteinini kullananları önerir; arama hepsine bakar', () => {
    const tatli = { ...tarif('tatli', ['lor', 'yumurta']), ogun: 'atistirmalik' as const };
    const somon = tarif('somon', ['somon', 'kuskonmaz', 'limon']);
    const hepsi = [...l, tatli, somon];
    expect(idler(pisirilecekler(o(), hepsi, [], GUN))).toEqual(['tavuklu']);
    const ekli = [
      tarif('kremali', ['tavuk-gogsu', 'krema']),
      tarif('brokolili', ['tavuk-gogsu', 'brokoli']),
      ...l,
    ];
    // Fazla malzeme yalnız sebzeyse kabul; birebir uyan önce gelir.
    expect(idler(pisirilecekler(o(), ekli, [], GUN))).toEqual(['tavuklu', 'brokolili']);
    expect(idler(pisirilecekler(o(), hepsi, [], GUN, 'somon'))).toEqual(['somon']);
    expect(idler(pisirilecekler(o(), hepsi, [], GUN, 'mezgit'))).toEqual(['balik']);
    expect(idler(pisirilecekler(o(), hepsi, [], GUN, '', 'tatli'))).toContain('tatli');
  });

  it('öğünde katalogdan ürün yoksa öğüne yakışan proteinli yemekleri önerir', () => {
    const [serbest] = ogunOku('Öğle: sevdiğin bir şey');
    if (!serbest) throw new Error('öğün okunamadı');
    expect(idler(pisirilecekler(serbest, l, [], GUN))).toContain('tavuklu');
  });

  it('pişirme şekline ve süreye göre süzer', () => {
    const iki = [
      { ...tarif('a', ['tavuk-gogsu'], 10), alet: 'airfryer' as const },
      { ...tarif('b', ['tavuk-gogsu'], 40), adimlar: ['Fırında 200 derecede pişir.'] },
    ];
    const suz = (x: Parameters<typeof pisirilecekler>[6]) =>
      idler(pisirilecekler(o(), iki, [], GUN, '', undefined, x));
    expect(suz('airfryer')).toEqual(['a']);
    expect(suz('firin')).toEqual(['b']);
    expect(suz('hizli')).toEqual(['a']);
    expect(pisirmeSekli({ ...tarif('c', []), adimlar: ['Doğra, karıştır.'] })).toBe('ocaksiz');
  });

  it('mutfaktakilerle yapılan önce gelir', () => {
    const iki = [
      tarif('hindili', ['tavuk-gogsu', 'karabugday'], 5),
      tarif('pirincli', ['tavuk-gogsu', 'siyah-pirinc']),
    ];
    const stok = stogaEkle([], ayristir('1 kg tavuk göğsü, 1 kg siyah pirinç', GUN));
    expect(idler(pisirilecekler(o(), iki, [], GUN))[0]).toBe('hindili');
    expect(idler(pisirilecekler(o(), iki, stok, GUN))[0]).toBe('pirincli');
  });

  it('uyan yemekte programdaki miktar, uymayanda tarifin bir kişiliği yazar', () => {
    const [uyan] = pisirilecekler(o(), l, [], GUN, 'tavuklu');
    expect(uyan?.malzemeler.map((m) => m.miktar)).toEqual([150, 100]);
    const iki = { ...tarif('balik', ['mezgit']), porsiyon: 2 };
    expect(pisirilecekler(o(), [iki], [], GUN, 'balik')[0]?.malzemeler[0]?.miktar).toBe(50);
  });

  it('uymayan yemek seçilince öğünün yerine geçer, bırakılınca program döner', () => {
    const [balik] = pisirilecekler(o(), l, [], GUN, 'balik');
    const [tavuk] = pisirilecekler(o(), l, [], GUN, 'tavuklu');
    if (!balik || !tavuk) throw new Error('yemek yok');
    const urunler = (d: ReturnType<typeof bosDurum>) =>
      seciliKalemler(o(), gunKaydi(d, GUN)).map((k) => k.urun);
    const d = yemegiSec(bosDurum(), GUN, o(), balik);
    expect(urunler(d)).toEqual(['mezgit', 'limon']);
    expect(urunler(yemegiBirak(d, GUN, o().ad))).toContain('tavuk-gogsu');
    // Sonradan uyan yemek seçilince eski yemeğin malzemesi kalmaz.
    expect(urunler(yemegiSec(d, GUN, o(), tavuk))).toContain('tavuk-gogsu');
  });
});
