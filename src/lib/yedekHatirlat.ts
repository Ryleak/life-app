import { gunFarki } from './tarih';

export const YEDEK_ANAHTARI = 'life-app:yedek';
const ARALIK = 7;

/** Son yedeğin üstünden bir hafta geçtiyse ya da hiç alınmadıysa doğrudur. */
export const yedekGecikti = (son: string | null, bugun: string): boolean =>
  son === null || !(gunFarki(son, bugun) < ARALIK);

export function yedekAlindi(bugun: string): void {
  try {
    localStorage.setItem(YEDEK_ANAHTARI, bugun);
  } catch {
    // Yer yoksa yalnız hatırlatma sürer.
  }
}

export function sonYedek(): string | null {
  try {
    return localStorage.getItem(YEDEK_ANAHTARI);
  } catch {
    return null;
  }
}

/** iPhone'da Safari sekmesinde mi: orada veri uzun süre girilmezse silinebilir. */
export const safariSekmesi = (): boolean =>
  /iPhone|iPad/.test(navigator.userAgent) && !matchMedia('(display-mode: standalone)').matches;
