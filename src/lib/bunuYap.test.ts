import { describe, expect, it } from 'vitest';
import { alisverisListesi } from './alisveris';
import { cesitle, EN_AZ_PROTEIN, gecilenler, pisir, yemekOnerileri, yemekSec } from './bunuYap';
import { bosDurum, type Durum } from './depo';
import { tarifMakro } from './diyet';
import { gunYaz } from './gunluk';
import { siteTarifi } from './oneri';
import { tarifSemasi, type Alet } from './tarif';

const BUGUN = '2026-12-11';
const dosyalar = import.meta.glob<unknown>('../content/tarifler/*.json', {
  eager: true,
  import: 'default',
});
const site = Object.entries(dosyalar).map(([yol, d]) =>
  siteTarifi(yol.replace(/^.*\/|\.json$/g, ''), tarifSemasi.parse(d)),
);
const kolay = site.filter((t) => t.alet);
const bos = (): Durum => bosDurum();
const ilk = (d: Durum) => yemekOnerileri(d, site, BUGUN)[0]?.tarif.id;

describe('bunu yap', () => {
  it('önerilen her yemek proteinli, az bulaşıklı ve kısa', () => {
    expect(kolay.length).toBeGreaterThan(40);
    for (const t of kolay) {
      expect(tarifMakro(t).protein, t.id).toBeGreaterThanOrEqual(EN_AZ_PROTEIN);
      expect(t.bulasik, t.id).toBeDefined();
      expect(t.sure, t.id).toBeLessThanOrEqual(45);
    }
  });

  it.each<[Alet, number]>([
    ['airfryer', 12],
    ['firin', 10],
    ['tava', 12],
    ['ocaksiz', 3],
  ])('%s için yeterince yemek var', (alet, kac) => {
    const l = yemekOnerileri({ ...bos(), yemek: { alet } }, site, BUGUN);
    expect(l.length).toBeGreaterThanOrEqual(kac);
    expect(l.every((o) => o.tarif.alet === alet)).toBe(true);
  });

  it('gün içinde aynı kalır, "Başka öner" denince hepsini gezer', () => {
    let d = bos();
    expect(ilk(d)).toBe(ilk(d));
    const gorulen = new Set<string>();
    for (let i = 0; i < kolay.length; i++) {
      const id = ilk(d) ?? '';
      gorulen.add(id);
      d = gunYaz(d, BUGUN, { gecilen: gecilenler(d, BUGUN, id) });
    }
    expect(gorulen.size).toBe(kolay.length);
  });

  it('evde malzemesi olan öne gelir, yeni pişen geriye düşer', () => {
    const t = kolay.find((x) => x.id === 'airfryer-karides');
    if (!t) throw new Error('tarif yok');
    const stok = t.malzemeler.map((m, i) => ({
      ...m,
      id: String(i),
      ilk: m.miktar,
      yer: 'buzdolabi' as const,
      skt: null,
      sktTahmini: false,
    }));
    const d = { ...bos(), stok };
    expect(ilk(d)).toBe(t.id);
    expect(ilk({ ...d, yemek: { son: { [t.id]: BUGUN } } })).not.toBe(t.id);
  });

  it('seçilince alışverişe girer, pişince çıkar', () => {
    const l = cesitle(yemekOnerileri(bos(), site, BUGUN), 3).map((o) => o.tarif);
    expect(new Set(l.map((t) => t.malzemeler[0]?.urun)).size).toBe(3);
    let d = yemekSec(bos(), l);
    expect(d.yemek?.plan).toHaveLength(3);
    expect(alisverisListesi(d, BUGUN).length).toBeGreaterThan(0);
    for (const t of l) d = pisir(d, t.id, t.malzemeler, BUGUN);
    expect(d.yemek?.plan).toEqual([]);
    expect(Object.keys(d.yemek?.son ?? {})).toHaveLength(3);
    expect(alisverisListesi(d, BUGUN)).toEqual([]);
  });
});
