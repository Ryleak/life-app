import { z } from 'zod';
import type { Durum } from './depo';
import { tarifMakro } from './diyet';
import { gunKaydi } from './gunluk';
import { oneriler, type Oneri, type UygulamaTarifi } from './oneri';
import { stoktanDus, type Ihtiyac } from './stok';
import { aletSemasi } from './tarif';
import { gunFarki } from './tarih';

export const yemekSemasi = z.looseObject({
  /** Yapılacak yemekler; ilki sıradaki. */
  plan: z.array(z.string()).optional(),
  /** Tarif → en son pişirildiği gün. */
  son: z.record(z.string(), z.string()).optional(),
  alet: aletSemasi.optional(),
});

export const EN_AZ_PROTEIN = 25;
const TEKRAR_GUN = 5;
/** Çoğu evde duran; eksikliği yemeği geriye atmasın. */
export const TEMEL = new Set(
  'zeytinyagi tereyagi tuz karabiber pul-biber kekik kimyon kirmizi-toz-biber sarimsak-tozu kori sarimsak limon limon-suyu sogan'.split(
    ' ',
  ),
);

export interface YemekOnerisi extends Oneri {
  protein: number;
}

/** Güne göre değişen, gün içinde sabit kalan 0-1 arası sayı. */
export function serp(metin: string): number {
  let h = 2166136261;
  for (const c of metin) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) / 2 ** 32;
}

const anaMalzeme = (t: UygulamaTarifi) => t.malzemeler[0]?.urun ?? t.id;

/** Proteinli, az bulaşıklı yemekler; en kolay yapılacak olan başta. */
export function yemekOnerileri(
  durum: Durum,
  tarifler: UygulamaTarifi[],
  bugun: string,
): YemekOnerisi[] {
  const { son = {}, alet } = durum.yemek ?? {};
  const gecilen: string[] = gunKaydi(durum, bugun).gecilen ?? [];
  const favori = new Set(durum.favoriler ?? []);
  const gecenGun = (id: string) => (son[id] ? gunFarki(son[id], bugun) : Infinity);
  const yakinAna = new Set(tarifler.filter((t) => gecenGun(t.id) <= 1).map(anaMalzeme));
  return oneriler(
    tarifler.filter((t) => t.alet && (!alet || t.alet === alet)),
    durum.stok ?? [],
    bugun,
  )
    .map((o) => ({ ...o, protein: tarifMakro(o.tarif, durum.besin).protein }))
    .filter((o) => o.protein >= EN_AZ_PROTEIN)
    .map((o) => {
      const { tarif: t, eksik, acil, protein } = o;
      const puan =
        eksik.reduce((n, k) => n + (k.urun && TEMEL.has(k.urun) ? 0.2 : 1), 0) +
        t.sure / 20 -
        acil.length * 1.5 -
        Math.min(protein, 50) / 25 -
        (favori.has(t.id) ? 0.5 : 0) +
        (yakinAna.has(anaMalzeme(t)) ? 1.5 : 0) +
        (gecenGun(t.id) < TEKRAR_GUN ? 20 : 0) +
        // "Başka öner" denen, öbürleri bitene kadar dönmez.
        (gecilen.indexOf(t.id) + 1) * 1000 +
        serp(t.id + bugun);
      return { o, puan };
    })
    .sort((a, b) => a.puan - b.puan)
    .map((x) => x.o);
}

/** Ana malzemesi birbirinden ayrı yemekler. */
export function cesitle<T extends Oneri>(l: T[], kac: number, kaydir = 0): T[] {
  const bas = l.length ? (kaydir * kac) % l.length : 0;
  const ana = new Set<string>();
  return [...l.slice(bas), ...l.slice(0, bas)]
    .filter(({ tarif }) => {
      const k = anaMalzeme(tarif);
      return ana.has(k) ? false : (ana.add(k), true);
    })
    .slice(0, kac);
}

export const gecilenler = (durum: Durum, bugun: string, id: string): string[] => [
  ...(gunKaydi(durum, bugun).gecilen ?? []).filter((x) => x !== id),
  id,
];

const sepettenCikar = (durum: Durum, id: string): Durum['sepet'] =>
  durum.sepet && {
    ...durum.sepet,
    tarifler: Object.fromEntries(
      Object.entries(durum.sepet.tarifler ?? {}).filter(([k]) => k !== id),
    ),
  };

const plandanCikar = (durum: Durum, id: string): string[] => {
  const plan = durum.yemek?.plan ?? [];
  const i = plan.indexOf(id);
  return plan.filter((_, j) => j !== i);
};

/** Seçilen yemekler plana, malzemeleri alışverişe girer. */
export const yemekSec = (durum: Durum, l: UygulamaTarifi[]): Durum => ({
  ...durum,
  yemek: { ...durum.yemek, plan: l.map((t) => t.id) },
  sepet: {
    ...durum.sepet,
    tarifler: {
      ...durum.sepet?.tarifler,
      ...Object.fromEntries(l.map((t) => [t.id, { ad: t.ad, malzemeler: t.malzemeler }])),
    },
  },
});

export const yemektenVazgec = (durum: Durum, id: string): Durum => ({
  ...durum,
  yemek: { ...durum.yemek, plan: plandanCikar(durum, id) },
  sepet: sepettenCikar(durum, id),
});

/** Malzeme stoktan düşer; yemek plandan ve alışverişten çıkar. */
export function pisir(durum: Durum, id: string, malzemeler: Ihtiyac[], bugun: string): Durum {
  const d = yemektenVazgec(durum, id);
  return {
    ...d,
    stok: stoktanDus(durum.stok ?? [], malzemeler, bugun).stok,
    yemek: { ...d.yemek, son: { ...d.yemek?.son, [id]: bugun } },
  };
}
