import { TURLER, type TurKimligi } from './besinMetin';
import { makroHesapla, urunBesini, yenir, type OzelBesin } from './diyet';
import { ara, urunler } from './katalog';

/** Katalogdaki her yiyeceğin türü, porsiyonu ve değerleri; metinler besinMetin.ts'te. */

const kume = (yazi: string) => yazi.trim().split(/\s+/);

/** Reyonla ya da makroyla anlaşılmayan ürünlerin türü. */
const ELLE: Partial<Record<TurKimligi, string[]>> = {
  yumurta: kume('yumurta yumurta-beyazi bildircin-yumurtasi'),
  sut: kume('yogurt suzme-yogurt sut laktozsuz-sut kefir ayran yagsiz-sut skyr'),
  'bitkisel-sut': kume('badem-sutu yulaf-sutu'),
  sporcu: kume('whey protein-bar protein-puding'),
  yag: kume(
    'krema tereyagi kaymak avokado hindistan-cevizi zeytinyagi aycicek-yagi hindistan-cevizi-yagi zeytin sade-yag susam-yagi mayonez pesto ranch',
  ),
  sakatat: kume(
    'dana-cigeri kuzu-cigeri tavuk-cigeri tavuk-taslik tavuk-yurek kuzu-bobrek iskembe kuzu-beyin dana-dil paca yurek-dana koc-yumurtasi uykuluk kokorec dana-kemik',
  ),
  'islenmis-et': kume(
    'sucuk pastirma sosis salam hindi-fume dana-jambon kofte-hazir kavurma donuk-kofte donuk-hamburger tavuk-nugget tavuk-sinitzel',
  ),
  baklagil: kume(
    'kirmizi-mercimek yesil-mercimek nohut kuru-fasulye barbunya haslanmis-nohut bakla-kuru fasulye-konserve bezelye bezelye-konserve edamame taze-bakla leblebi',
  ),
  nisastali: kume('patates tatli-patates misir-kocan misir-konserve donuk-misir'),
  hamur: kume(
    'milfoy yufka simit donuk-manti donuk-borek donuk-pizza donuk-sigara-boregi donuk-pogaca donuk-patates',
  ),
  meyve: kume(
    'elma muz portakal mandalina armut cilek uzum kivi nar karpuz kavun seftali kayisi yaban-mersini ananas erik kiraz visne incir ayva greyfurt ahududu bogurtlen dut mango yesil-elma altin-kivi donuk-meyve donuk-cilek donuk-orman-meyvesi',
  ),
  'kuru-meyve': kume('kuru-uzum kuru-kayisi kuru-incir hurma kuru-dut kuru-erik'),
  kuruyemis: kume('tahin susam hindistan-cevizi-rende badem-unu'),
  tatli: kume(
    'seker bal pekmez recel bitter-cikolata esmer-seker pudra-sekeri akcaagac-surubu kakaolu-findik-kremasi sutlu-cikolata lokum helva gofret dondurma kakaolu-sut biskuvi',
  ),
  atistirmalik: kume('kraker cips kuru-meyve-cipsi tam-tahilli-kraker granola patlamis-misir'),
  aromatik: kume(
    'kabartma-tozu maya kakao tursu limon misket-limonu maydanoz dereotu nane feslegen kisnis-taze zencefil sarimsak sarimsak-taze',
  ),
  kafein: kume('cay yesil-cay siyah-cay kahve turk-kahvesi hazir-kahve espresso-kapsul'),
  'sekerli-icecek': kume(
    'meyve-suyu kola limonata soguk-cay gazoz sporcu-icecegi enerji-icecegi portakal-suyu nar-suyu kombucha boza',
  ),
  'yagli-protein': kume('sardalya-konserve'),
  sebze: kume('domates-konserve mantar-konserve'),
};
const ELLE_TUR = new Map(
  Object.entries(ELLE).flatMap(([tur, idler]) =>
    idler.map((id) => [id, tur as TurKimligi] as const),
  ),
);

const REYON_TURU: Record<string, TurKimligi> = {
  'Süt ve yumurta': 'peynir',
  Manav: 'sebze',
  'Kuru gıda': 'tahil',
  'Sos ve baharat': 'aromatik',
  'Kuruyemiş ve atıştırmalık': 'kuruyemis',
  Dondurulmuş: 'sebze',
  İçecek: 'icecek',
};
/** 100 g'da bundan çok yağı olan et ve balık yağlı sayılır. */
const YAGLI_ET = 8;

export const REHBER_KIMLIKLERI: readonly string[] = Object.keys(urunler).filter(yenir);

/** Yenmeyen ürün için undefined. */
export function besinTuru(id: string): TurKimligi | undefined {
  const u = urunler[id];
  if (!u || !yenir(id)) return undefined;
  const elle = ELLE_TUR.get(id);
  if (elle) return elle;
  if (u.reyon === 'Et ve balık')
    return urunBesini(id).yag > YAGLI_ET ? 'yagli-protein' : 'yagsiz-protein';
  return REYON_TURU[u.reyon];
}

/** Türün genel porsiyonu uymayan ürünler (g, ml ya da adet). */
const PORSIYON: Record<string, number> = {
  zeytin: 30,
  avokado: 75,
  mayonez: 15,
  'protein-puding': 200,
  yumurta: 2,
  'bildircin-yumurtasi': 5,
  ekmek: 60,
  'tam-bugday-ekmegi': 60,
  'cavdar-ekmegi': 60,
  'ekmek-kepekli': 60,
  etimek: 30,
  galeta: 30,
  yulaf: 50,
  'haslanmis-nohut': 150,
  bezelye: 150,
  'bezelye-konserve': 150,
  'fasulye-konserve': 150,
  'taze-bakla': 150,
  edamame: 100,
  leblebi: 30,
  chia: 15,
  'keten-tohumu': 15,
  susam: 10,
  tahin: 20,
  'fistik-ezmesi': 20,
  'findik-ezmesi': 20,
  'badem-ezmesi': 20,
  muz: 120,
  karpuz: 300,
  kavun: 250,
  yesillik: 80,
  marul: 80,
  roka: 50,
  'domates-sosu': 100,
  tursu: 50,
  seker: 5,
  bal: 20,
  pekmez: 20,
  'ton-baligi': 100,
  'sardalya-konserve': 100,
  'kakaolu-sut': 200,
  dondurma: 100,
};

export function porsiyonu(id: string): number {
  const tur = besinTuru(id);
  return PORSIYON[id] ?? (urunler[id]?.birim === 'adet' || !tur ? 1 : TURLER[tur].porsiyon);
}

export interface BesinOzeti {
  id: string;
  ad: string;
  tur: TurKimligi;
  /** Değerlerin ait olduğu miktar: "100 g", "100 ml" ya da "1 adet". */
  birim: string;
  kcal: number;
  protein: number;
  karb: number;
  yag: number;
  lif: number;
  /** 100 kaloride kaç gram protein; kalorisizde 0. */
  yogunluk: number;
  yaklasik: boolean;
}

const bir = (n: number) => Math.round(n * 10) / 10;

export function besinOzeti(id: string, ozel: OzelBesin = {}): BesinOzeti | undefined {
  const tur = besinTuru(id);
  const u = urunler[id];
  if (!tur || !u) return undefined;
  const adet = u.birim === 'adet';
  const b = urunBesini(id, ozel);
  const { kcal } = makroHesapla([{ urun: id, miktar: adet ? 1 : 100 }], ozel);
  return {
    id,
    ad: u.ad,
    tur,
    birim: adet ? '1 adet' : `100 ${u.birim}`,
    kcal,
    protein: bir(b.protein),
    karb: bir(b.karb),
    yag: bir(b.yag),
    lif: bir(b.lif),
    yogunluk: kcal >= 10 ? bir((b.protein / kcal) * 100) : 0,
    yaklasik: b.yaklasik === true,
  };
}

export const SIRALAMALAR = {
  ad: 'Ada göre',
  yogunluk: 'Kalorisine göre proteini yüksek',
  protein: 'Proteini yüksek',
  karb: 'Karbonhidratı yüksek',
  lif: 'Lifi yüksek',
  kcal: 'Kalorisi düşük',
} as const;
export type Siralama = keyof typeof SIRALAMALAR;

export interface RehberSuzgeci {
  arama: string;
  tur: TurKimligi | '';
  sirala: Siralama;
}

/** Adetli ürünün değeri 100 g'a göre olmadığı için makro sıralamasında sona kalır. */
export function rehberListesi(s: RehberSuzgeci, ozel: OzelBesin = {}): BesinOzeti[] {
  const aranan = s.arama.trim() ? ara(s.arama, Infinity) : null;
  const liste = (aranan ?? REHBER_KIMLIKLERI).flatMap((id) => {
    const o = besinOzeti(id, ozel);
    return o && (!s.tur || o.tur === s.tur) ? [o] : [];
  });
  const { sirala } = s;
  const adaGore = (a: BesinOzeti, b: BesinOzeti) => a.ad.localeCompare(b.ad, 'tr');
  // Aramada en iyi eşleşme başta kalır.
  if (sirala === 'ad') return aranan ? liste : liste.sort(adaGore);
  const sonda = (o: BesinOzeti) => Number(sirala !== 'yogunluk' && o.birim === '1 adet');
  const yon = sirala === 'kcal' ? 1 : -1;
  return liste.sort(
    (a, b) => sonda(a) - sonda(b) || (a[sirala] - b[sirala]) * yon || adaGore(a, b),
  );
}
