import { describe, expect, it } from 'vitest';
import { yemekOnerileri, yemekSec } from './bunuYap';
import { bosDurum } from './depo';
import { GRUPLAR, istememYaz, yasakli, yenebilir } from './istemem';
import { urunler } from './katalog';
import { siteTarifi } from './oneri';
import { tarifSemasi } from './tarif';

const BUGUN = '2026-12-11';
const dosyalar = import.meta.glob<unknown>('../content/tarifler/*.json', {
  eager: true,
  import: 'default',
});
const site = Object.entries(dosyalar).map(([yol, d]) =>
  siteTarifi(yol.replace(/^.*\/|\.json$/g, ''), tarifSemasi.parse(d)),
);
const urunleri = (l: typeof site) => new Set(l.flatMap((t) => t.malzemeler.map((m) => m.urun)));

describe('yemediklerim', () => {
  it.each(Object.entries(GRUPLAR))('%s seçilince hiçbir tarifte çıkmaz', (id, g) => {
    for (const u of g.urunler) expect(Object.hasOwn(urunler, u), u).toBe(true);
    const kalan = yenebilir(site, { gruplar: [id] });
    const var_ = urunleri(kalan);
    expect(g.urunler.filter((u) => var_.has(u))).toEqual([]);
    expect(yemekOnerileri(bosDurum(), kalan, BUGUN).length).toBeGreaterThan(5);
  });

  it('ürünle grup birlikte elenir, tanınmayan grup bozmaz', () => {
    expect([...yasakli({ gruplar: ['sogan', 'toString'], urunler: ['mantar'] })]).toEqual([
      'mantar',
      'sogan',
      'kirmizi-sogan',
      'taze-sogan',
    ]);
    expect(yenebilir(site)).toBe(site);
  });

  it('tarifin anlatımında listede yazmayan yiyecek geçmez', () => {
    const kelimeler: [RegExp, RegExp][] = [
      [/yoğur(t|d)/i, /yogurt/],
      [/soğan/i, /sogan/],
      [/(^|\s)süt(ü|le|e)?(\s|,|\.|$)/i, /sut/],
      [/pirin(ç|c)/i, /pirinc/],
      [/ekmek|ekmeğ/i, /ekme|etimek/],
      [/yumurta/i, /yumurta/],
      [/ceviz/i, /ceviz/],
      [/susam|tahin/i, /susam|tahin/],
      [/peynir/i, /peynir|lor|kasar|mozzarella|parmesan|labne/],
      [/(^|\s)un(u|a|la)?(\s|,|\.|$)/i, /un$|unu$|galeta|irmik/],
    ];
    const kacak = site.flatMap((t) =>
      kelimeler.flatMap(([metin, urun]) =>
        metin.test(t.adimlar.join(' ')) && !t.malzemeler.some((m) => m.urun && urun.test(m.urun))
          ? [`${t.id}: ${metin.source}`]
          : [],
      ),
    );
    expect(kacak).toEqual([]);
  });

  it('seçilmiş yemek artık yenmeyecekse plandan ve alışverişten çıkar', () => {
    const tavuk = site.find((t) => t.id === 'tavuk-sote');
    const karides = site.find((t) => t.id === 'airfryer-karides');
    if (!tavuk || !karides) throw new Error('tarif yok');
    const d = istememYaz(yemekSec(bosDurum(), [karides, tavuk]), { gruplar: ['karides'] }, site);
    expect(d.yemek?.plan).toEqual(['tavuk-sote']);
    expect(Object.keys(d.sepet?.tarifler ?? {})).toEqual(['tavuk-sote']);
  });
});
