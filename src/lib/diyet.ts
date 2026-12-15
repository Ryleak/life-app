import { z } from 'zod';
import besin from '../veri/besin.json';
import { urunler } from './katalog';
import type { UygulamaTarifi } from './oneri';
import type { Makro } from './program';
import type { Ihtiyac } from './stok';

/** EFSA 2013 fiziksel aktivite düzeyleri. */
export const HAREKET = {
  az: ['Çoğunlukla oturuyorum, spor yok', 1.4],
  hafif: ['Haftada 1-3 gün spor', 1.6],
  orta: ['Haftada 4-5 gün spor', 1.8],
  cok: ['Her gün spor ya da ağır iş', 2],
} as const;
/** Ad ve kilo başına protein (ISSN 2017: 1,4-2,0 g). */
export const HEDEF = {
  ver: ['Yağ oranımı azaltmak', 2],
  koru: ['Kilomu korumak', 1.4],
  al: ['Kas kazanmak', 1.6],
} as const;
/** Spor yapmayana ISSN aralığı uygulanmaz. */
const SPORSUZ_PROTEIN = 1.2;
/** Daha büyük açık kas kaybettirir (Murphy ve Koehler 2022). */
const EN_COK_ACIK = 500;
/** EFSA: yağ, enerjinin %20-35'i. */
const YAG_PAYI = 0.25;
export const LIF_GRAM = 25;

export const KAYNAKLAR = [
  ['Dinlenme enerjisi: Mifflin ve ark. 1990', 'https://pubmed.ncbi.nlm.nih.gov/2305711/'],
  [
    'Hareket katsayısı: EFSA 2013',
    'https://efsa.onlinelibrary.wiley.com/doi/10.2903/j.efsa.2013.3005',
  ],
  ['Kalori açığı: Murphy ve Koehler 2022', 'https://pubmed.ncbi.nlm.nih.gov/34623696/'],
  ['En az kalori: AHA/ACC/TOS 2013', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5819889/'],
  ['Protein: ISSN 2017', 'https://pubmed.ncbi.nlm.nih.gov/28642676/'],
  ['Besin değerleri: USDA FoodData Central', 'https://fdc.nal.usda.gov/'],
  ['Yağ ve lif: EFSA 2010', 'https://www.efsa.europa.eu/en/press/news/nda100326'],
] as const;
export type Hareket = keyof typeof HAREKET;
export type Hedef = keyof typeof HEDEF;

const profilSemasi = z.looseObject({
  cinsiyet: z.enum(['kadin', 'erkek']),
  yas: z.number().min(10).max(100),
  boy: z.number().min(120).max(230),
  kilo: z.number().min(30).max(300),
  yagOrani: z.number().min(3).max(60).nullable(),
  hareket: z.enum(Object.keys(HAREKET) as [Hareket, ...Hareket[]]),
  hedef: z.enum(Object.keys(HEDEF) as [Hedef, ...Hedef[]]),
  ogun: z.number().int().min(2).max(6),
});
export type Profil = z.infer<typeof profilSemasi>;

/** Diyetisyenin ya da antrenörün verdiği hedef; hesaplanandan önce gelir. */
export const ELLE_SINIR = {
  kcal: [500, 6000],
  protein: [0, 500],
  karb: [0, 1000],
  yag: [0, 400],
} as const;
const elleSemasi = z.object({
  kcal: z.number().min(ELLE_SINIR.kcal[0]).max(ELLE_SINIR.kcal[1]),
  protein: z.number().min(ELLE_SINIR.protein[0]).max(ELLE_SINIR.protein[1]),
  karb: z.number().min(ELLE_SINIR.karb[0]).max(ELLE_SINIR.karb[1]),
  yag: z.number().min(ELLE_SINIR.yag[0]).max(ELLE_SINIR.yag[1]),
  ogun: z.number().int().min(1).max(8),
});
export type ElleHedef = z.infer<typeof elleSemasi>;

/** Hepsi isteğe bağlıdır. */
export const diyetSemasi = z.looseObject({
  profil: profilSemasi.optional(),
  elle: elleSemasi.optional(),
  /** Yalnız yenecek ürünler. */
  yalniz: z.array(z.string()).optional(),
});

export type HedefSonucu = { makro: Makro; sorun: null } | { makro: null; sorun: string };

export function gunlukHedef(p: Profil): HedefSonucu {
  if (p.yas < 18)
    return { makro: null, sorun: '18 yaşından küçükler için hesap yapılmaz; bir uzmana danış.' };
  const m2 = (p.boy / 100) ** 2;
  const bki = p.kilo / m2;
  if (p.hedef === 'ver' && bki < 18.5)
    return { makro: null, sorun: 'Kilon boyuna göre düşük; kilo verme hedefi önerilmez.' };

  // İkisi de Mifflin 1990: yağ oranı biliniyorsa yağsız kütleden, yoksa kilodan.
  const bazal =
    p.yagOrani === null
      ? 10 * p.kilo + 6.25 * p.boy - 5 * p.yas + (p.cinsiyet === 'erkek' ? 5 : -161)
      : 413 + 19.7 * p.kilo * (1 - p.yagOrani / 100);
  const harcanan = bazal * HAREKET[p.hareket][1];
  const acik = Math.min(EN_COK_ACIK, harcanan * 0.2);
  const enAz = Math.min(harcanan, Math.max(bazal, p.cinsiyet === 'erkek' ? 1500 : 1200));
  const ham = { ver: Math.max(harcanan - acik, enAz), koru: harcanan, al: harcanan * 1.1 };
  const kcal = Math.round(ham[p.hedef] / 10) * 10;
  // Fazla kilonun yalnız dörtte biri sayılır (EASO/ESPEN düzeltilmiş kilo).
  const sinir = 25 * m2;
  const olcuKilo = Math.min(p.kilo, sinir + Math.max(0, p.kilo - sinir) / 4);
  const protein = Math.round(olcuKilo * (p.hareket === 'az' ? SPORSUZ_PROTEIN : HEDEF[p.hedef][1]));
  const yag = Math.round((kcal * YAG_PAYI) / 9);
  const karb = Math.max(0, Math.round((kcal - protein * 4 - yag * 9) / 4));
  return { makro: { kcal, protein, karb, yag }, sorun: null };
}

export type ElleAlan = keyof typeof ELLE_SINIR;

/** Yazılan sayıları okur; boş ya da sınır dışı alanların adını döndürür. */
export function elleOku(
  yazi: Record<ElleAlan, string>,
  ogun: number,
): { hedef: ElleHedef | null; hatali: ElleAlan[] } {
  const sayi = (t: string) =>
    t.trim() === '' ? NaN : Number(t.replace(/\./g, '').replace(',', '.'));
  const anahtarlar = Object.keys(ELLE_SINIR) as ElleAlan[];
  const hatali = anahtarlar.filter((k) => {
    const n = sayi(yazi[k]);
    return !(n >= ELLE_SINIR[k][0] && n <= ELLE_SINIR[k][1]);
  });
  if (hatali.length > 0) return { hedef: null, hatali };
  const tam = (k: ElleAlan) => Math.round(sayi(yazi[k]));
  const hedef = { kcal: tam('kcal'), protein: tam('protein'), karb: tam('karb'), yag: tam('yag') };
  return { hedef: { ...hedef, ogun }, hatali: [] };
}

export type DiyetHedefi = HedefSonucu & { ogun: number; elle: boolean };

/** Elle girilen hedef varsa o, yoksa profilden hesaplanan; ikisi de yoksa null. */
export function diyetHedefi(d: z.infer<typeof diyetSemasi>): DiyetHedefi | null {
  if (d.elle) {
    const { ogun, ...makro } = d.elle;
    return { makro, sorun: null, ogun, elle: true };
  }
  if (d.profil) return { ...gunlukHedef(d.profil), ogun: d.profil.ogun, elle: false };
  return null;
}

export const ogunBasina = (m: Makro, ogun: number): Makro => ({
  kcal: Math.round(m.kcal / ogun),
  protein: Math.round(m.protein / ogun),
  karb: Math.round(m.karb / ogun),
  yag: Math.round(m.yag / ogun),
});

/**
 * 100 g/ml, adetli üründe 1 tane için: protein, lif hariç karbonhidrat, yağ, lif.
 * Son alan USDA FoodData Central kimliğidir; "~" benzer üründen ya da tahmini demektir.
 */
type Besin = readonly [number, number, number, number, string];
const BESIN = besin as unknown as Record<string, Besin>;

/** Kullanıcının paketten yazdığı protein, karbonhidrat ve yağ. */
export const ozelBesinSemasi = z.record(
  z.string(),
  z.tuple([z.number().min(0), z.number().min(0), z.number().min(0)]),
);
export type OzelBesin = z.infer<typeof ozelBesinSemasi>;

const deger = (id: string, ozel: OzelBesin): readonly number[] | undefined =>
  Object.hasOwn(ozel, id) ? ozel[id] : (BESIN[id]?.slice(0, 4) as number[] | undefined);

/** Paketten yazılmışsa o, değilse tablodaki değer. */
export function urunBesini(id: string, ozel: OzelBesin = {}) {
  const [protein = 0, karb = 0, yag = 0, lif = 0] = deger(id, ozel) ?? [];
  const yazildi = Object.hasOwn(ozel, id);
  return { protein, karb, yag, lif, yazildi, yaklasik: !yazildi && BESIN[id]?.[4].startsWith('~') };
}

/** Çiğ ve kuru tartıya göre değer; enerji AB etiket kuralıyla (lif 2 kcal) bulunur. */
export function makroHesapla(l: Pick<Ihtiyac, 'urun' | 'miktar'>[], ozel: OzelBesin = {}): Makro {
  let [protein, karb, yag, lif] = [0, 0, 0, 0];
  for (const { urun, miktar } of l) {
    const b = urun ? deger(urun, ozel) : undefined;
    if (!urun || !b) continue;
    const kat = urunler[urun]?.birim === 'adet' ? miktar : miktar / 100;
    protein += (b[0] ?? 0) * kat;
    karb += (b[1] ?? 0) * kat;
    yag += (b[2] ?? 0) * kat;
    lif += (b[3] ?? 0) * kat;
  }
  return {
    kcal: Math.round(protein * 4 + karb * 4 + yag * 9 + lif * 2),
    protein: Math.round(protein),
    karb: Math.round(karb),
    yag: Math.round(yag),
  };
}

export const tarifMakro = (t: UygulamaTarifi, ozel: OzelBesin = {}): Makro =>
  makroHesapla(
    t.malzemeler.map((m) => ({ ...m, miktar: m.miktar / t.porsiyon })),
    ozel,
  );

export const yenir = (id: string): boolean => Object.hasOwn(BESIN, id);

const SERBEST = new Set([
  'su',
  'maden-suyu',
  'limon',
  'limon-suyu',
  'sirke',
  'sogan',
  'kirmizi-sogan',
  'sarimsak',
  'zeytinyagi',
  'kabartma-tozu',
  'maya',
  'tuz',
  'karabiber',
  'pul-biber',
  'kirmizi-toz-biber',
  'kimyon',
  'kekik',
  'kuru-nane',
  'zerdecal',
  'kori',
  'tarcin',
  'sumak',
  'susam',
  'corek-otu',
  'yenibahar',
  'defne',
  'sarimsak-tozu',
  'vanilya',
]);

/** Tarifte olup seçilenlerde olmayan malzemeler. */
export const listeDisi = (t: UygulamaTarifi, yalniz: readonly string[]): Ihtiyac[] =>
  t.malzemeler.filter((m) => m.urun === null || (!SERBEST.has(m.urun) && !yalniz.includes(m.urun)));

export function hedefeUygun(t: UygulamaTarifi, ogun: Makro, ozel: OzelBesin = {}): boolean {
  const m = tarifMakro(t, ozel);
  return m.kcal <= ogun.kcal * 1.15 && m.protein >= ogun.protein * 0.6;
}

const ROL = {
  protein:
    'yumurta yumurta-beyazi lor cokelek suzme-yogurt tavuk-gogsu tavuk-but tavuk-kanat butun-tavuk hindi-gogsu kiyma yagsiz-kiyma kusbasi biftek bonfile pirzola mezgit somon levrek cipura hamsi karides ton-baligi kirmizi-mercimek yesil-mercimek nohut kuru-fasulye barbunya haslanmis-nohut edamame',
  karb: 'siyah-pirinc pirinc bulgur karabugday kinoa makarna tam-bugday-makarna eriste patates tatli-patates tam-bugday-ekmegi ekmek lavas etimek karabugday-patlagi pirinc-patlagi yulaf',
  sebze:
    'domates salatalik yesillik marul roka ispanak havuc biber kapya-biber dolmalik-biber patlican kabak brokoli karnabahar lahana kirmizi-lahana mantar taze-fasulye pirasa kereviz pancar kuskonmaz karisik-sebze bezelye donuk-ispanak',
  yag: 'zeytinyagi avokado ceviz badem findik tereyagi',
} as const;
type Rol = keyof typeof ROL;
const ROLLER = Object.fromEntries(Object.entries(ROL).map(([k, v]) => [k, v.split(' ')])) as Record<
  Rol,
  string[]
>;

const SEBZE_GRAM = 150;
const sinirla = (n: number, az: number, cok: number) => Math.min(cok, Math.max(az, n));

export interface TabakOnerisi {
  id: string;
  ad: string;
  malzemeler: Ihtiyac[];
  makro: Makro;
}

/** Seçilen ürünlerden, öğün hedefine göre gramajlanmış tabak. Protein kaynağı yoksa null. */
export function tabakOner(
  yalniz: readonly string[],
  ogun: Makro,
  sira: number,
  ozel: OzelBesin = {},
): TabakOnerisi | null {
  const sec = (rol: Rol, kaydir: number): string | undefined => {
    const l = ROLLER[rol].filter((id) => yalniz.includes(id));
    return l[kaydir % l.length];
  };
  const protein = sec('protein', sira);
  if (!protein) return null;
  const karb = sec('karb', sira);
  const sebze = sec('sebze', sira);
  const yag = sec('yag', sira) ?? 'zeytinyagi';

  // Bir birim (gram ya da tane) başına değer.
  const birimde = (id: string, i: 0 | 1 | 2) =>
    (deger(id, ozel)?.[i] ?? 0) / (urunler[id]?.birim === 'adet' ? 1 : 100);
  const enCok = (id: string, gram: number) => (urunler[id]?.birim === 'adet' ? 4 : gram);
  let [pG, kG] = [0, 0];
  for (let i = 0; i < 6; i++) {
    const sebzeden = (n: 0 | 1) => (sebze ? birimde(sebze, n) * SEBZE_GRAM : 0);
    if (karb)
      kG = sinirla(
        (ogun.karb - sebzeden(1) - birimde(protein, 1) * pG) / Math.max(birimde(karb, 1), 0.001),
        0,
        enCok(karb, birimde(karb, 1) < 0.3 ? 400 : 160),
      );
    pG = sinirla(
      (ogun.protein - sebzeden(0) - (karb ? birimde(karb, 0) * kG : 0)) /
        Math.max(birimde(protein, 0), 0.001),
      0,
      enCok(protein, birimde(protein, 1) > 0.3 ? 120 : 300),
    );
  }
  const yagG = sinirla(
    (ogun.yag - birimde(protein, 2) * pG) / Math.max(birimde(yag, 2), 0.001),
    0,
    40,
  );
  const malzemeler = (
    [
      [protein, pG],
      [karb, kG],
      [sebze, SEBZE_GRAM],
      [yag, yagG],
    ] as const
  ).flatMap(([id, n]): Ihtiyac[] => {
    const u = id && urunler[id];
    if (!u) return [];
    const adim = u.birim === 'adet' ? 1 : id === yag ? 5 : 10;
    const miktar = Math.round(n / adim) * adim;
    return miktar > 0 ? [{ urun: id, ad: u.ad, birim: u.birim, miktar }] : [];
  });
  return {
    id: `tabak-${malzemeler.map((m) => m.urun).join('-')}`,
    ad: malzemeler
      .slice(0, 3)
      .map((m) => m.ad)
      .join(', '),
    malzemeler,
    makro: makroHesapla(malzemeler, ozel),
  };
}

/** Birbirinden farklı en çok `adet` tabak. */
export function tabaklar(
  yalniz: readonly string[],
  ogun: Makro,
  adet = 3,
  ozel: OzelBesin = {},
): TabakOnerisi[] {
  const l = new Map<string, TabakOnerisi>();
  for (let i = 0; i < 30 && l.size < adet; i++) {
    const t = tabakOner(yalniz, ogun, i, ozel);
    if (t) l.set(t.id, t);
  }
  return [...l.values()];
}
