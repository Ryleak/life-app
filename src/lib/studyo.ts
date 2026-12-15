import { hareketBul, HAREKETLER_3D, type Hareket3D } from './hareketler';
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

/**
 * Programdaki hareketin animasyonu. Abduction sahnesi yalnız dışa açmayı gösterir;
 * içe sıkıştırmada (adduction) ters hareketi öğretmesin diye verilmez.
 */
export function animasyonluHareket(ad: string): Hareket3D | null {
  const d = duzle(ad);
  if (/\badduction\b/.test(d) && !/\babduction\b/.test(d)) return null;
  return hareketBul(ad);
}
