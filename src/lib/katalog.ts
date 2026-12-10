import { z } from 'zod';
import katalog from '../veri/katalog.json';

export const YERLER = {
  buzdolabi: 'Buzdolabı',
  sebzelik: 'Sebzelik',
  dondurucu: 'Dondurucu',
  kiler: 'Kiler',
  arac: 'Araç gereç',
  temizlik: 'Temizlik',
} as const;
export type Yer = keyof typeof YERLER;
export const yerSemasi = z.enum(Object.keys(YERLER) as [Yer, ...Yer[]]);

export const birimSemasi = z.enum(['g', 'ml', 'adet']);
export type Birim = z.infer<typeof birimSemasi>;

const urunSemasi = z.strictObject({
  ad: z.string().min(1),
  birim: birimSemasi,
  reyon: z.string().min(1),
  yer: yerSemasi,
  /** Açılmamış ürün için tahmini gün; kullanıcı değiştirebilir. */
  rafOmru: z.number().int().positive().nullable(),
  /** Miktar yazılmazsa eklenecek miktar. */
  paket: z.number().positive(),
  cizim: z.string().min(1),
  renk: z.string().optional(),
  /** Bir tanesinin yaklaşık gramı: "3 domates" için. */
  tane: z.number().positive().optional(),
  esAd: z.array(z.string().min(1)),
});
export type Urun = z.infer<typeof urunSemasi>;

export const urunler: Record<string, Urun> = z.record(z.string(), urunSemasi).parse(katalog);

export function miktarYaz(miktar: number, birim: Birim): string {
  if (birim !== 'adet' && miktar >= 1000) {
    const buyuk = (miktar / 1000).toLocaleString('tr', { maximumFractionDigits: 2 });
    return `${buyuk} ${birim === 'g' ? 'kg' : 'l'}`;
  }
  return `${miktar.toLocaleString('tr', { maximumFractionDigits: 1 })} ${birim}`;
}

/** Arama anahtarı: küçük harf, Türkçe harfler sadeleşmiş, yalnız harf ve rakam. */
export function duzle(metin: string): string {
  return metin
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const dizin = Object.entries(urunler).map(([id, u]) => ({
  id,
  adlar: [u.ad, ...u.esAd].map(duzle),
}));
const tamAdlar = new Map(dizin.flatMap(({ id, adlar }) => adlar.map((a) => [a, id] as const)));

/** Adı tam tutan ürün; çoğul eki varsa ayrıca denenir. */
export function tamBul(ad: string): string | undefined {
  const a = duzle(ad);
  return tamAdlar.get(a) ?? tamAdlar.get(a.replace(/l[ae]r$/, ''));
}

/** Yazılan her kelimeyle başlayan bir kelimesi olan ürünler. */
export function ara(ad: string, enCok = 6): string[] {
  const kelimeler = duzle(ad).split(' ').filter(Boolean);
  if (kelimeler.length === 0) return [];
  const tam = tamBul(ad);
  return dizin
    .filter(({ adlar }) =>
      adlar.some((a) => kelimeler.every((k) => a.split(' ').some((p) => p.startsWith(k)))),
    )
    .sort(
      (a, b) =>
        Number(b.id === tam) - Number(a.id === tam) ||
        Number(b.adlar.some((x) => x.startsWith(kelimeler[0] ?? ''))) -
          Number(a.adlar.some((x) => x.startsWith(kelimeler[0] ?? ''))),
    )
    .slice(0, enCok)
    .map(({ id }) => id);
}

/** Adı yazının içinde geçen ürünler, en uzun ad önce: "ızgara tavuk göğsü" → Tavuk göğsü. */
export function icinde(yazi: string, enCok = 3): string[] {
  const y = ` ${duzle(yazi)} `;
  return dizin
    .map(({ id, adlar }) => ({
      id,
      uzun: Math.max(0, ...adlar.filter((a) => y.includes(` ${a} `)).map((a) => a.length)),
    }))
    .filter((x) => x.uzun > 2)
    .sort((a, b) => b.uzun - a.uzun)
    .slice(0, enCok)
    .map((x) => x.id);
}
