import { z } from 'zod';
import { yemektenVazgec } from './bunuYap';
import type { Durum } from './depo';
import type { UygulamaTarifi } from './oneri';

export const istememSemasi = z.looseObject({
  gruplar: z.array(z.string()).optional(),
  urunler: z.array(z.string()).optional(),
});
export type Istemem = z.infer<typeof istememSemasi>;

const PEYNIR = 'lor beyaz-peynir kasar tulum-peyniri labne cokelek mozzarella parmesan';
const SUT = 'sut laktozsuz-sut yogurt suzme-yogurt kefir ayran';
const BALIK = 'mezgit somon levrek cipura hamsi ton-baligi';
/** İçeriği markaya göre değişenler de sayılır; eksik uyarmaktansa fazla elenir. */
const ISLENMIS_ET = 'sucuk sosis salam hindi-fume pastirma';

const grup = (ad: string, ...l: string[]) => ({ ad, urunler: l.join(' ').split(' ') });
export const GRUPLAR: Record<string, { ad: string; urunler: string[] }> = {
  gluten: grup(
    'Gluten',
    'tam-bugday-ekmegi ekmek lavas etimek bulgur ince-bulgur yulaf makarna tam-bugday-makarna eriste sehriye',
    'un tam-bugday-unu irmik galeta-unu milfoy kraker granola soya-sosu protein-bar dondurma bitter-cikolata',
    ISLENMIS_ET,
  ),
  sut: grup('Süt, yoğurt, kefir', SUT),
  sutUrunu: grup(
    'Bütün süt ürünleri',
    SUT,
    PEYNIR,
    'krema tereyagi kaymak whey protein-bar dondurma bitter-cikolata milfoy',
    ISLENMIS_ET,
  ),
  yumurta: grup('Yumurta', 'yumurta yumurta-beyazi mayonez eriste dondurma protein-bar'),
  kuruyemis: grup(
    'Kuruyemiş',
    'ceviz badem findik kaju fistik badem-sutu granola protein-bar bitter-cikolata dondurma',
  ),
  yerFistigi: grup('Yer fıstığı', 'yer-fistigi fistik-ezmesi granola protein-bar bitter-cikolata'),
  susam: grup('Susam', 'susam tahin granola protein-bar kraker'),
  soya: grup('Soya', 'soya-sosu edamame protein-bar whey bitter-cikolata', ISLENMIS_ET),
  balik: grup('Balık', BALIK),
  karides: grup('Kabuklu deniz ürünü', 'karides'),
  kirmiziEt: grup('Kırmızı et', 'kiyma yagsiz-kiyma kusbasi biftek bonfile pirzola', ISLENMIS_ET),
  sogan: grup('Soğan', 'sogan kirmizi-sogan taze-sogan'),
  pirinc: grup('Pirinç', 'pirinc siyah-pirinc pirinc-patlagi'),
};

export const yasakli = ({ gruplar = [], urunler = [] }: Istemem = {}): Set<string> =>
  new Set([
    ...urunler,
    ...gruplar.flatMap((g) => (Object.hasOwn(GRUPLAR, g) ? (GRUPLAR[g]?.urunler ?? []) : [])),
  ]);

const icerir = (t: UygulamaTarifi, yasak: Set<string>) =>
  t.malzemeler.some((m) => m.urun !== null && yasak.has(m.urun));

/** İstenmeyen malzemesi olmayan tarifler. */
export function yenebilir(l: UygulamaTarifi[], istemem?: Istemem): UygulamaTarifi[] {
  const yasak = yasakli(istemem);
  return yasak.size === 0 ? l : l.filter((t) => !icerir(t, yasak));
}

/** Seçimi yazar; artık yenmeyecek yemekler plandan ve alışverişten de çıkar. */
export function istememYaz(durum: Durum, istemem: Istemem, site: UygulamaTarifi[]): Durum {
  const yasak = yasakli(istemem);
  const cikan = (durum.yemek?.plan ?? []).filter((id) =>
    site.some((t) => t.id === id && icerir(t, yasak)),
  );
  return { ...cikan.reduce(yemektenVazgec, durum), istemem };
}
