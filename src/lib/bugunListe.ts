import type { Ogun, TakviyeZamani } from './program';
import { duzle } from './katalog';

export type Is =
  | { tur: 'ogun'; anahtar: string; sira: number; ogun: Ogun }
  | { tur: 'takviye'; anahtar: string; sira: number; zaman: TakviyeZamani }
  | { tur: 'spor'; anahtar: string; sira: number };

/** Takviye zamanının günün neresine düştüğü (0 sabah, 100 gece); öğünler 10-90 arasına yayılır. */
export function zamanSirasi(ad: string): number {
  const d = duzle(ad);
  if (/yatmadan|gece|uyku/.test(d)) return 99;
  if (/ac karn|uyan/.test(d)) return 5;
  if (/kahvalti|sabah/.test(d)) return /sonra|tok|ile/.test(d) ? 15 : 8;
  if (/ogle/.test(d)) return /sonra/.test(d) ? 42 : 35;
  if (/antrenman|spor/.test(d)) return /once/.test(d) ? 48 : 55;
  if (/ikindi/.test(d)) return 60;
  if (/aksam/.test(d)) return /sonra/.test(d) ? 88 : 75;
  return 50;
}

/** Öğün adı günün bir vaktini söylüyorsa onun yeri; yoksa null. */
export function ogunAdSirasi(ad: string): number | null {
  const d = duzle(ad);
  if (/kahvalti/.test(d)) return 10;
  if (/ogle/.test(d)) return 40;
  if (/ikindi/.test(d)) return 60;
  if (/aksam/.test(d)) return 85;
  if (/gece|yatmadan/.test(d)) return 95;
  return null;
}

/** Bugünün yapılacakları, günün akışına göre sıralı. */
export function bugununIsleri(ogunler: Ogun[], takviye: TakviyeZamani[], sporVar: boolean): Is[] {
  const n = ogunler.length;
  const l: Is[] = [
    ...ogunler.map((ogun, i): Is => ({
      tur: 'ogun',
      anahtar: `ogun:${ogun.ad}`,
      sira: ogunAdSirasi(ogun.ad) ?? (n === 1 ? 50 : 10 + (80 * i) / (n - 1)),
      ogun,
    })),
    ...takviye.map((zaman): Is => ({
      tur: 'takviye',
      anahtar: `takviye:${zaman.ad}`,
      sira: zamanSirasi(zaman.ad),
      zaman,
    })),
    ...(sporVar ? [{ tur: 'spor', anahtar: 'spor', sira: 50 } as const] : []),
  ];
  // Eşit sırada takviye öğünden sonra gelir; sort kararlıdır.
  return l.sort((a, b) => a.sira - b.sira);
}
