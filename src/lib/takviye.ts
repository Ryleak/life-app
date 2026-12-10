import type { Durum } from './depo';
import { duzle } from './katalog';
import { takviyeAdi, takviyeOku } from './program';
import type { Ihtiyac } from './stok';

/** Bu kadar günlük ya da daha az kalan takviye alışverişe girer. */
export const BITIYOR_GUN = 7;

export interface Takviye {
  ad: string;
  /** Programda yazıldığı gibi. */
  yazi: string;
  gunluk: number;
  /** Sayılmamışsa null. */
  doz: number | null;
  gun: number | null;
  kutu: number | null;
}

/** Programdaki takviyeler, stok anahtarıyla. */
export function takviyeRafi(d: Durum): Map<string, Takviye> {
  const raf = new Map<string, Takviye>();
  for (const yazi of takviyeOku(d.program?.takviye ?? '').flatMap((z) => z.icerik)) {
    const ad = takviyeAdi(yazi);
    const k = duzle(ad);
    const gunluk = (raf.get(k)?.gunluk ?? 0) + 1;
    const doz = d.takviyeStok?.[k] ?? null;
    raf.set(k, {
      ad: ad.charAt(0).toLocaleUpperCase('tr') + ad.slice(1),
      yazi,
      gunluk,
      doz,
      gun: doz === null ? null : Math.floor(doz / gunluk),
      kutu: d.takviyeKutu?.[k] ?? null,
    });
  }
  return raf;
}

export const takviyeIhtiyaci = (t: Pick<Takviye, 'ad'>): Ihtiyac => ({
  urun: null,
  ad: t.ad,
  birim: 'adet',
  miktar: 1,
});

export function dozYaz(d: Durum, k: string, doz: number): Durum {
  return { ...d, takviyeStok: { ...d.takviyeStok, [k]: Math.max(0, Math.floor(doz)) } };
}

export function kutuEkle(d: Durum, k: string, kac = 1): Durum {
  return dozYaz(d, k, (d.takviyeStok?.[k] ?? 0) + (d.takviyeKutu?.[k] ?? 0) * kac);
}
