import { describe, expect, it } from 'vitest';
import {
  diyetHedefi,
  diyetSemasi,
  elleOku,
  gunlukHedef,
  hedefeUygun,
  listeDisi,
  makroHesapla,
  ogunBasina,
  tabaklar,
  tabakOner,
  urunBesini,
  yenir,
  type Profil,
} from './diyet';
import { urunler } from './katalog';
import { siteTarifi } from './oneri';

const profil = (x: Partial<Profil> = {}): Profil => ({
  cinsiyet: 'erkek',
  yas: 40,
  boy: 170,
  kilo: 70,
  yagOrani: null,
  hareket: 'hafif',
  hedef: 'koru',
  ogun: 3,
  ...x,
});

describe('günlük hedef', () => {
  it('kalori, makroların toplamıdır', () => {
    // Mifflin: 700 + 1062,5 - 200 + 5 = 1567,5; x1,6 = 2508
    const m = gunlukHedef(profil()).makro;
    expect(m?.kcal).toBe(2510);
    expect(m?.protein).toBe(98);
    expect(
      Math.abs((m?.protein ?? 0) * 4 + (m?.karb ?? 0) * 4 + (m?.yag ?? 0) * 9 - 2510),
    ).toBeLessThan(10);
  });

  it('yağ azaltırken kaloriyi düşürür, proteini artırır, bazalın altına inmez', () => {
    const ver = gunlukHedef(profil({ hedef: 'ver' })).makro;
    expect(ver?.kcal).toBe(2010);
    expect(ver?.protein).toBe(140);
    expect(gunlukHedef(profil({ hedef: 'ver', hareket: 'az' })).makro?.kcal).toBe(1760);
    expect(
      gunlukHedef(
        profil({ cinsiyet: 'kadin', boy: 150, kilo: 45, yas: 60, hedef: 'ver', hareket: 'az' }),
      ).makro?.kcal,
    ).toBe(1200);
  });

  it('yağ oranı biliniyorsa onu kullanır; fazla kiloda protein şişmez', () => {
    expect(gunlukHedef(profil({ yagOrani: 20 })).makro?.kcal).toBe(2430);
    expect(gunlukHedef(profil({ kilo: 120, hedef: 'ver' })).makro?.protein).toBe(168);
  });

  it('riskli durumda hesap yapmaz', () => {
    expect(gunlukHedef(profil({ yas: 16 })).sorun).toContain('18');
    expect(gunlukHedef(profil({ kilo: 50, hedef: 'ver' })).sorun).toContain('düşük');
  });
});

describe('elle girilen hedef', () => {
  const yazi = { kcal: '1.589', protein: '155', karb: '139', yag: '45,5' };

  it('yazılanı okur, binlik noktasını ve virgülü tanır', () => {
    expect(elleOku(yazi, 4)).toEqual({
      hedef: { kcal: 1589, protein: 155, karb: 139, yag: 46, ogun: 4 },
      hatali: [],
    });
  });

  it('boş ya da sınır dışı alanları gösterir', () => {
    expect(elleOku({ ...yazi, kcal: '90', yag: '' }, 4).hatali).toEqual(['kcal', 'yag']);
  });

  it('hesaplanandan önce gelir, silinince hesaplanana döner', () => {
    const elle = { kcal: 1589, protein: 155, karb: 139, yag: 45, ogun: 4 };
    expect(diyetHedefi({ profil: profil(), elle })).toEqual({
      makro: { kcal: 1589, protein: 155, karb: 139, yag: 45 },
      sorun: null,
      ogun: 4,
      elle: true,
    });
    expect(diyetHedefi({ profil: profil() })).toMatchObject({ elle: false, ogun: 3, sorun: null });
    expect(diyetHedefi({})).toBeNull();
  });

  it('bozuk kayıt şemadan geçmez', () => {
    expect(diyetSemasi.safeParse({ elle: { kcal: 10 } }).success).toBe(false);
  });
});

describe('besin değerleri', () => {
  it('bütün yiyecekleri kapsar', () => {
    const eksik = Object.entries(urunler)
      .filter(([id, u]) => u.yer !== 'arac' && u.yer !== 'temizlik' && !yenir(id))
      .map(([id]) => id);
    expect(eksik).toEqual([]);
  });

  it('lif ayrı tutulur, 100 gram 100 gramı aşmaz', () => {
    // 100 g kırmızı mercimek: 23,6 p, 51,5 k, 1,9 y, 10,7 lif
    expect(makroHesapla([{ urun: 'kirmizi-mercimek', miktar: 100 }])).toEqual({
      kcal: 339,
      protein: 24,
      karb: 52,
      yag: 2,
    });
    for (const [id, u] of Object.entries(urunler)) {
      const { protein, karb, yag } = urunBesini(id);
      expect(Math.min(protein, karb, yag), id).toBeGreaterThanOrEqual(0);
      if (u.birim !== 'adet') expect(protein + karb + yag, id).toBeLessThanOrEqual(101);
    }
  });

  it('paketten yazılan değer tablonun yerine geçer', () => {
    const ozel: Record<string, [number, number, number]> = { lor: [15, 11, 4] };
    expect(makroHesapla([{ urun: 'lor', miktar: 200 }], ozel)).toEqual({
      kcal: 280,
      protein: 30,
      karb: 22,
      yag: 8,
    });
    expect(urunBesini('lor').yaklasik).toBe(true);
    expect(urunBesini('lor', ozel).yaklasik).toBe(false);
  });

  it('gramı ve taneyi ayırır', () => {
    expect(makroHesapla([{ urun: 'tavuk-gogsu', miktar: 200 }]).protein).toBe(45);
    expect(makroHesapla([{ urun: 'yumurta', miktar: 2 }]).protein).toBe(12);
    expect(makroHesapla([{ urun: null, miktar: 2 }]).kcal).toBe(0);
  });
});

describe('yalnız seçilenler', () => {
  const t = siteTarifi('x', {
    ad: 'X',
    ozet: '-',
    sure: 10,
    porsiyon: 2,
    ogun: 'ana',
    malzemeler: [
      { urun: 'tavuk-gogsu', miktar: 400 },
      { urun: 'pirinc', miktar: 120 },
      { urun: 'zeytinyagi', miktar: 10 },
    ],
    adimlar: ['Pişir.'],
  });

  it('listede olmayanı söyler, baharat ve yağ serbesttir', () => {
    expect(listeDisi(t, ['tavuk-gogsu']).map((m) => m.ad)).toEqual(['Pirinç']);
    expect(listeDisi(t, ['tavuk-gogsu', 'pirinc'])).toEqual([]);
  });

  it('öğün hedefine uyar mı', () => {
    expect(hedefeUygun(t, { kcal: 500, protein: 45, karb: 50, yag: 15 })).toBe(true);
    expect(hedefeUygun(t, { kcal: 350, protein: 45, karb: 50, yag: 15 })).toBe(false);
  });

  it('tabağı hedefe göre gramajlar', () => {
    const gun = gunlukHedef(profil({ hedef: 'ver' })).makro;
    if (!gun) throw new Error('hedef yok');
    const ogun = ogunBasina(gun, 3);
    const l = tabaklar(
      ['tavuk-gogsu', 'yumurta', 'pirinc', 'tatli-patates', 'brokoli', 'zeytinyagi'],
      ogun,
    );
    expect(l).toHaveLength(2);
    const tavuk = l.find((t) => t.ad.startsWith('Tavuk'));
    if (!tavuk) throw new Error('tavuklu tabak yok');
    expect(Math.abs(tavuk.makro.kcal - ogun.kcal)).toBeLessThan(60);
    expect(Math.abs(tavuk.makro.protein - ogun.protein)).toBeLessThan(6);
    expect(tabakOner(['pirinc'], ogun, 0)).toBeNull();
  });
});
