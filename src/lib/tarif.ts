import { z } from 'zod';
import katalog from '../veri/katalog.json';

const urunSemasi = z.object({
  ad: z.string().min(1),
  birim: z.enum(['g', 'ml', 'adet']),
  reyon: z.string().min(1),
});
export const urunler = z.record(z.string(), urunSemasi).parse(katalog);

export const tarifSemasi = z.strictObject({
  ad: z.string().min(1),
  ozet: z.string().min(1),
  sure: z.number().int().positive(),
  porsiyon: z.number().int().positive(),
  malzemeler: z
    .array(
      z.strictObject({
        // Katalogda olmayan ürün alışverişe çıkarılamaz; derleme durur.
        urun: z.string().refine((k) => Object.hasOwn(urunler, k), 'Ürün katalogda yok'),
        miktar: z.number().positive(),
      }),
    )
    .min(1),
  adimlar: z.array(z.string().min(1)).min(1),
});

export function miktarYaz(urun: string, miktar: number): string {
  const birim = urunler[urun]?.birim ?? 'g';
  if (birim !== 'adet' && miktar >= 1000) {
    const buyuk = (miktar / 1000).toLocaleString('tr', { maximumFractionDigits: 2 });
    return `${buyuk} ${birim === 'g' ? 'kg' : 'l'}`;
  }
  return `${miktar.toLocaleString('tr')} ${birim}`;
}
