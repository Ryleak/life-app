import type { Durum } from './depo';
import { gunKaydi, gunYaz, sonKg } from './gunluk';
import type { Hareket } from './program';
import { oncekiKayit } from './takip';

/** Ağırlığı ve tekrarı yazılan hareket; süre tutulan ve süperset değildir. */
export const agirlikliMi = (h: Hareket): boolean =>
  h.adlar.length === 1 && /tekrar|kadar/.test(h.adlar[0]?.hedef ?? '');

/** "6-10 tekrar" → [6, 10]. */
export function tekrarAraligi(h: Hareket): [number, number] | null {
  const m = /(\d+)(?:\s*-\s*(\d+))?\s*tekrar/.exec(h.adlar[0]?.hedef ?? '');
  return m ? [Number(m[1]), Number(m[2] ?? m[1])] : null;
}

/** Ekranda görünen ağırlık: bugün yazılan, yoksa geçen seferki, yoksa programdaki. */
export const gecerliKg = (d: Durum, tarih: string, h: Hareket): number =>
  gunKaydi(d, tarih).kg?.[h.anahtar] ?? sonKg(d, h.anahtar, tarih) ?? h.kg ?? 0;

const kgIle = (d: Durum, tarih: string, l: Hareket[]): Record<string, number> => ({
  ...gunKaydi(d, tarih).kg,
  ...Object.fromEntries(
    l
      .filter(agirlikliMi)
      .map((h) => [h.anahtar, gecerliKg(d, tarih, h)] as const)
      .filter(([, kg]) => kg > 0),
  ),
});

/**
 * İlk `n` seti yapılmış sayar. Görünen ağırlık bugüne yazılır; tekrar geçen seferkiyle,
 * yoksa hedefin alt sınırıyla başlar, ekranda değiştirilir.
 */
export function setleriYaz(d: Durum, tarih: string, h: Hareket, n: number): Durum {
  const k = gunKaydi(d, tarih);
  const setler = { ...k.setler, [h.anahtar]: n };
  if (!agirlikliMi(h)) return gunYaz(d, tarih, { setler });
  if (n === 0) {
    const tekrar = { ...k.tekrar, [h.anahtar]: [] };
    // Yanlış dokunuş geri alınınca kendiliğinden yazılan ağırlık da silinir.
    const kg = Object.fromEntries(Object.entries(k.kg ?? {}).filter(([x]) => x !== h.anahtar));
    const kgsiz = gunYaz(d, tarih, { kg });
    const kendiliginden = k.kg?.[h.anahtar] === gecerliKg(kgsiz, tarih, h);
    return gunYaz(kendiliginden ? kgsiz : d, tarih, { setler, tekrar });
  }
  const onceki = oncekiKayit(d, h.anahtar, tarih)?.tekrar ?? [];
  const yazili = k.tekrar?.[h.anahtar] ?? [];
  const alt = tekrarAraligi(h)?.[0] ?? 0;
  const bilinen = (x: number | undefined) => (x === 0 ? undefined : x);
  const tekrar = Array.from(
    { length: n },
    (_, i) => bilinen(yazili[i]) ?? bilinen(onceki[i]) ?? alt,
  );
  return gunYaz(d, tarih, {
    setler,
    kg: kgIle(d, tarih, [h]),
    tekrar: { ...k.tekrar, [h.anahtar]: tekrar },
  });
}

export function tekrarYaz(d: Durum, tarih: string, h: Hareket, set: number, n: number): Durum {
  const k = gunKaydi(d, tarih);
  const eski = k.tekrar?.[h.anahtar] ?? [];
  const l = Array.from({ length: k.setler?.[h.anahtar] ?? 0 }, (_, i) => eski[i] ?? 0);
  if (set < l.length) l[set] = Math.min(999, Math.max(0, Math.round(n)));
  return gunYaz(d, tarih, { tekrar: { ...k.tekrar, [h.anahtar]: l } });
}

/**
 * Bütün antrenmanı bitmiş sayar ya da işaretleri kaldırır. Tek tek girilmeyen tekrar
 * uydurulmaz; ağırlık yazılır.
 */
export function hepsiniYaz(d: Durum, tarih: string, l: Hareket[], bitti: boolean): Durum {
  if (!bitti) return l.reduce((t, h) => setleriYaz(t, tarih, h, 0), d);
  return gunYaz(d, tarih, {
    setler: {
      ...gunKaydi(d, tarih).setler,
      ...Object.fromEntries(l.map((h) => [h.anahtar, h.set])),
    },
    kg: kgIle(d, tarih, l),
  });
}

/** Geçen sefer her sette hedefin üst sınırına ulaşıldıysa ağırlık artırılabilir. */
export function artirabilirMi(
  h: Hareket,
  onceki: { kg: number; tekrar: number[] } | null,
): boolean {
  const ust = tekrarAraligi(h)?.[1];
  if (!onceki || onceki.kg <= 0 || ust === undefined || onceki.tekrar.length < h.set) return false;
  return onceki.tekrar.slice(0, h.set).every((n) => n >= ust);
}
