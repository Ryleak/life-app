import { listeDisi, makroHesapla } from './diyet';
import type { Ihtiyac } from './stok';
import type { UygulamaTarifi } from './oneri';
import type { Ogun } from './program';

export interface OgunYemegi {
  tarif: UygulamaTarifi;
  /** Tarifte olup öğünde olmayan, baharat dışı malzemeler. */
  yok: Ihtiyac[];
  /** Satır → tarifin kullandığı seçenek; tarif o satırı kullanmıyorsa yok. */
  secim: Record<number, number>;
}

/** Öğünde en çok protein veren satır; tarif bunu kullanmalı. */
function anaSatir(o: Ogun): number {
  let enIyi = 0;
  let enCok = -1;
  o.satirlar.forEach((s, i) => {
    const p = Math.max(
      ...s.map((k) =>
        k.urun ? makroHesapla([{ urun: k.urun, miktar: k.miktar ?? 100 }]).protein : 0,
      ),
    );
    if (p > enCok) [enIyi, enCok] = [i, p];
  });
  return enIyi;
}

/**
 * Öğünün malzemeleriyle (seçenekler dahil) yapılan tarifler. Programda olmayan
 * en çok bir malzemeye izin verilir; tam uyanlar önce gelir.
 */
export function ogunYemekleri(o: Ogun, tarifler: UygulamaTarifi[], adet = 5): OgunYemegi[] {
  const izinli = o.satirlar.flatMap((s) => s.flatMap((k) => (k.urun ? [k.urun] : [])));
  if (izinli.length === 0) return [];
  const ana = anaSatir(o);
  return tarifler
    .flatMap((tarif) => {
      const var_ = new Set(tarif.malzemeler.map((m) => m.urun));
      const secim: Record<number, number> = {};
      o.satirlar.forEach((s, i) => {
        const j = s.findIndex((k) => k.urun !== null && var_.has(k.urun));
        if (j >= 0) secim[i] = j;
      });
      const yok = listeDisi(tarif, izinli);
      return secim[ana] === undefined || yok.length > 1 ? [] : [{ tarif, yok, secim }];
    })
    .sort(
      (a, b) =>
        a.yok.length - b.yok.length ||
        Object.keys(b.secim).length - Object.keys(a.secim).length ||
        a.tarif.sure - b.tarif.sure,
    )
    .slice(0, adet);
}
