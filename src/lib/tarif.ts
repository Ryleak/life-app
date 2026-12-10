import { z } from 'zod';
import { miktarYaz as yaz, urunler } from './katalog';

export const OGUN_TURLERI = {
  kahvalti: 'Kahvaltı',
  corba: 'Çorba',
  ana: 'Ana yemek',
  salata: 'Salata ve meze',
  atistirmalik: 'Tatlı ve atıştırmalık',
} as const;
export type OgunTuru = keyof typeof OGUN_TURLERI;

export const tarifSemasi = z.strictObject({
  ad: z.string().min(1),
  ozet: z.string().min(1),
  sure: z.number().int().positive(),
  porsiyon: z.number().int().positive(),
  ogun: z.enum(Object.keys(OGUN_TURLERI) as [OgunTuru, ...OgunTuru[]]),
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

export type Tarif = z.infer<typeof tarifSemasi>;

export const miktarYaz = (urun: string, miktar: number): string =>
  yaz(miktar, urunler[urun]?.birim ?? 'g');
