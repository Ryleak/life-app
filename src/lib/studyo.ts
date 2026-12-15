import { hareketBul, hareketIdIleBul, HAREKETLER_3D } from './hareketler';
import { duzle } from './katalog';

/** Aynı alan adında yayımlanan ayrı uygulama; sözleşme form-studyo ADR-0006'dadır. */
export const studyoAdresi = (id: string, tema: 'acik' | 'koyu'): string =>
  `/form-studyo/?gomulu=${tema}#${id}`;

/** Stüdyonun bildirdiği hareket; tanınmayan ileti sayılmaz. */
export function iletidekiHareket(veri: unknown): string | null {
  if (typeof veri !== 'object' || veri === null) return null;
  const { tur, id } = veri as { tur?: unknown; id?: unknown };
  if (tur !== 'form-studyo:hareket') return null;
  return HAREKETLER_3D.find((h) => h.id === id)?.id ?? null;
}

/** Aynı sahnenin içe sıkıştırma yönü (form-studyo ADR-0007). */
export const ICE_SIKISTIRMA = 'hip_abduction/ice';

/** Adresten gelen kimliği bilinen bir sahneye indirger; tanınmayan ilk harekete düşer. */
export const sahneKimligi = (id: string): string =>
  id === ICE_SIKISTIRMA ? id : hareketIdIleBul(id).id;

/** Programdaki hareketin sahnesi; yalnız adduction yazıyorsa içe sıkıştırma yönü açılır. */
export function animasyonKimligi(ad: string): string | null {
  const d = duzle(ad);
  if (/\badduction\b/.test(d) && !/\babduction\b/.test(d)) return ICE_SIKISTIRMA;
  return hareketBul(ad)?.id ?? null;
}
