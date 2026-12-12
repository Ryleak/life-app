import { z } from 'zod';
import type { Durum } from './depo';
import { diyetHedefi } from './diyet';
import { olcuSerisi } from './gelisim';
import { gunKaydi, gununOgunleri, gunYaz } from './gunluk';
import { ogunBesini } from './ogunYemek';
import { haftaninGunu, type Makro } from './program';

/** Su ayarı; yazılmayan kendiliğinden hesaplanır. */
export const suAyariSemasi = z.looseObject({
  /** Bir bardak, ml. */
  bardak: z.number().int().min(50).max(1000).optional(),
  /** Günlük hedef, ml. */
  hedef: z.number().int().min(500).max(6000).optional(),
});
export type SuAyari = z.infer<typeof suAyariSemasi>;

export const VARSAYILAN_BARDAK = 250;
export const VARSAYILAN_SU = 2500;
/** Kilo başına günlük su, ml; genel bir başlangıç değeri, tıbbi öneri değil. */
export const KILO_BASINA_SU = 35;

export const bardak = (d: Durum): number => d.su?.bardak ?? VARSAYILAN_BARDAK;

/** Elle yazılan hedef; yoksa son kilodan; o da yoksa 2,5 L. 250 ml'ye yuvarlanır. */
export function suHedefi(d: Durum): number {
  if (d.su?.hedef) return d.su.hedef;
  const kilo = olcuSerisi(d, 'kilo').at(-1)?.deger ?? d.diyet?.profil?.kilo;
  if (!kilo) return VARSAYILAN_SU;
  return Math.round((kilo * KILO_BASINA_SU) / 250) * 250;
}

export const icilenSu = (d: Durum, tarih: string): number => gunKaydi(d, tarih).su ?? 0;

/** Su ekler ya da (eksi ile) çıkarır; sıfırın altına inmez. */
export const suEkle = (d: Durum, tarih: string, ml: number): Durum =>
  gunYaz(d, tarih, { su: Math.max(0, icilenSu(d, tarih) + ml) });

/** "1,25 L" ya da "750 ml". */
export const suYaz = (ml: number): string =>
  ml >= 1000
    ? `${(ml / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} L`
    : `${ml} ml`;

/** O gün yenen öğünlerin toplamı; dışarıda yenen de programdaki değeriyle sayılır. */
export function yenenToplam(d: Durum, tarih: string): Makro {
  const yenen = gunKaydi(d, tarih).yenen ?? [];
  const t: Makro = { kcal: 0, protein: 0, karb: 0, yag: 0 };
  for (const o of gununOgunleri(d, haftaninGunu(tarih))) {
    if (!yenen.includes(o.ad)) continue;
    const m = ogunBesini(o, d, tarih);
    t.kcal += m.kcal;
    t.protein += m.protein;
    t.karb += m.karb;
    t.yag += m.yag;
  }
  return {
    kcal: Math.round(t.kcal),
    protein: Math.round(t.protein),
    karb: Math.round(t.karb),
    yag: Math.round(t.yag),
  };
}

/** Diyet hedefi varsa günlük kalori ve protein hedefi. */
export function gunlukMakroHedefi(d: Durum): Makro | null {
  const h = d.diyet ? diyetHedefi(d.diyet) : null;
  return h?.makro ?? null;
}

/** Bu hareketin bugünden önceki son kaydı: ağırlık, yapılan set ve tarih. */
export function oncekiKayit(
  d: Durum,
  anahtar: string,
  bugun: string,
): { tarih: string; kg: number; set: number } | null {
  const gunler = Object.keys(d.gunluk ?? {})
    .filter((t) => t < bugun)
    .sort()
    .reverse();
  for (const tarih of gunler) {
    const g = d.gunluk?.[tarih];
    const kg = g?.kg?.[anahtar];
    if (kg !== undefined && kg > 0) return { tarih, kg, set: g?.setler?.[anahtar] ?? 0 };
  }
  return null;
}
