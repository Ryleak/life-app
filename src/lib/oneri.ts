import { z } from 'zod';
import { duzle, urunler } from './katalog';
import { ogunOku } from './program';
import { kalanGun, stoktanDus, type Ihtiyac, type Parti } from './stok';
import type { Alet, OgunTuru, Tarif } from './tarif';

/** Uygulamada gösterilen tarif: sitedeki ya da kullanıcının kendi tarifi. */
export interface UygulamaTarifi {
  id: string;
  ad: string;
  ozet: string;
  sure: number;
  porsiyon: number;
  ogun: OgunTuru;
  malzemeler: Ihtiyac[];
  adimlar: string[];
  kendi: boolean;
  alet?: Alet | undefined;
  bulasik?: number | undefined;
}

export const siteTarifi = (id: string, t: Tarif): UygulamaTarifi => ({
  ...t,
  id,
  kendi: false,
  malzemeler: t.malzemeler.map(({ urun, miktar }) => ({
    urun,
    miktar,
    ad: urunler[urun]?.ad ?? urun,
    birim: urunler[urun]?.birim ?? 'g',
  })),
});

/** Kullanıcının tarifi yazdığı gibi saklanır. */
export const kendiTarifSemasi = z.looseObject({
  id: z.string().min(1),
  ad: z.string().min(1),
  sure: z.number().positive(),
  malzeme: z.string(),
  yapilis: z.string(),
});
export type KendiTarif = z.infer<typeof kendiTarifSemasi>;

export const kendiTarifi = (t: KendiTarif): UygulamaTarifi => ({
  id: t.id,
  ad: t.ad,
  ozet: 'Senin tarifin.',
  sure: t.sure,
  porsiyon: 1,
  ogun: 'ana',
  kendi: true,
  malzemeler: ogunOku(t.malzeme)
    .flatMap((o) => o.satirlar)
    .flatMap((s) => {
      const k = s[0];
      return k ? [{ urun: k.urun, ad: k.ad, birim: k.birim, miktar: k.miktar ?? 1 }] : [];
    }),
  adimlar: t.yapilis
    .split('\n')
    .map((x) => x.replace(/^\s*(?:\d+[.)]|[-•])\s*/, '').trim())
    .filter(Boolean),
});

export const katla = (l: Ihtiyac[], kat: number): Ihtiyac[] =>
  l.map((k) => ({ ...k, miktar: k.miktar * kat }));

export interface Oneri {
  tarif: UygulamaTarifi;
  eksik: Ihtiyac[];
  /** Tarihi yaklaşan ve bu tarifte kullanılan ürünler. */
  acil: string[];
}

/** Yarım saati aşan tarif, iki malzemesi eksikmiş gibi geriye düşer. */
const yuk = (o: Oneri): number => o.eksik.length + (o.tarif.sure > 30 ? 2 : 0);

export function oneriler(
  tarifler: UygulamaTarifi[],
  stok: Parti[],
  bugun: string,
  yakinGun = 3,
): Oneri[] {
  const acilUrun = new Map<string, string>();
  for (const p of stok) {
    const n = kalanGun(p, bugun);
    if (p.urun && n !== null && n >= 0 && n <= yakinGun) acilUrun.set(p.urun, p.ad);
  }
  return tarifler
    .map((tarif) => ({
      tarif,
      eksik: stoktanDus(stok, tarif.malzemeler, bugun).eksik,
      acil: tarif.malzemeler.flatMap((m) => (m.urun && acilUrun.get(m.urun)) || []),
    }))
    .sort(
      (a, b) => yuk(a) - yuk(b) || b.acil.length - a.acil.length || a.tarif.sure - b.tarif.sure,
    );
}

export const tarifAra = (t: UygulamaTarifi, arama: string): boolean => {
  const metin = duzle([t.ad, ...t.malzemeler.map((m) => m.ad)].join(' '));
  return duzle(arama)
    .split(' ')
    .every((k) => metin.includes(k));
};

/** Yedi akşam: önce eldekiler, aynı ana malzeme en çok iki kez. `kaydir` yeni öneri verir. */
export function haftalikMenu(l: Oneri[], kaydir = 0): UygulamaTarifi[] {
  const ana = l.filter((o) => o.tarif.ogun === 'ana');
  if (ana.length === 0) return [];
  const bas = (kaydir * 7) % ana.length;
  const sayac = new Map<string, number>();
  const secilen: UygulamaTarifi[] = [];
  for (const { tarif } of [...ana.slice(bas), ...ana.slice(0, bas)]) {
    const anahtar = tarif.malzemeler[0]?.urun ?? tarif.id;
    const n = sayac.get(anahtar) ?? 0;
    if (n >= 2) continue;
    sayac.set(anahtar, n + 1);
    secilen.push(tarif);
    if (secilen.length === 7) break;
  }
  return secilen;
}
