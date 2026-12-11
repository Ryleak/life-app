import { z } from 'zod';
import type { Satir } from './ayristir';
import { birimSemasi, duzle, urunler, yerSemasi, type Yer } from './katalog';
import { gunEkle, gunFarki } from './tarih';

/** Bir parti: aynı ürünün farklı tarihli alımları ayrı durur. */
export const partiSemasi = z.looseObject({
  id: z.string().min(1),
  urun: z.string().nullable(),
  ad: z.string().min(1),
  birim: birimSemasi,
  miktar: z.number().positive(),
  /** Doluluk çizimi için alındığı miktar. */
  ilk: z.number().positive(),
  yer: yerSemasi,
  skt: z.iso.date().nullable(),
  sktTahmini: z.boolean(),
});
export type Parti = z.infer<typeof partiSemasi>;

export interface Grup {
  anahtar: string;
  ad: string;
  yer: Yer;
  partiler: Parti[];
  miktar: number;
  ilk: number;
  enYakin: Parti;
}

const kimlik = (p: Pick<Parti, 'urun' | 'ad' | 'birim'>) => p.urun ?? `${duzle(p.ad)}:${p.birim}`;

export function stogaEkle(
  stok: Parti[],
  satirlar: Satir[],
  idUret: () => string = () => crypto.randomUUID(),
): Parti[] {
  return satirlar
    .filter((s) => s.sorun === null)
    .reduce((liste, s) => {
      const ayni = liste.find(
        (p) =>
          kimlik(p) === kimlik(s) &&
          p.yer === s.yer &&
          p.skt === s.skt &&
          p.sktTahmini === s.sktTahmini,
      );
      if (ayni) {
        const miktar = ayni.miktar + s.miktar;
        return liste.map((p) => (p === ayni ? { ...p, miktar, ilk: Math.max(p.ilk, miktar) } : p));
      }
      const { urun, ad, birim, miktar, yer, skt, sktTahmini } = s;
      return [
        ...liste,
        { id: idUret(), urun, ad, birim, miktar, ilk: miktar, yer, skt, sktTahmini },
      ];
    }, stok);
}

/** Miktarı sıfırlanan parti silinir. */
export const partiDegistir = (stok: Parti[], id: string, yeni: Partial<Parti>): Parti[] =>
  stok
    .map((p) => {
      if (p.id !== id) return p;
      const s = { ...p, ...yeni };
      return { ...s, ilk: Math.max(s.ilk, s.miktar) };
    })
    .filter((p) => p.miktar > 0);

const DONUK_GUN = 90;

/**
 * Tahmini tarih, ürün dondurucuya girince uzar, çıkınca açılmamış ürün ömrüne iner.
 * Elle girilen ya da geçmiş tarihe dokunulmaz.
 */
export function yerDegistir(p: Parti, yer: Yer, bugun: string): Partial<Parti> {
  const omur = p.urun ? urunler[p.urun]?.rafOmru : null;
  const gecti = p.skt !== null && p.skt < bugun;
  if (!p.sktTahmini || !omur || gecti || (p.yer === 'dondurucu') === (yer === 'dondurucu'))
    return { yer };
  return { yer, skt: gunEkle(bugun, yer === 'dondurucu' ? Math.max(DONUK_GUN, omur) : omur) };
}

export const kalanGun = (p: Parti, bugun: string): number | null =>
  p.skt === null ? null : gunFarki(bugun, p.skt);

const sira = (a: Parti, b: Parti) => (a.skt ?? '9999').localeCompare(b.skt ?? '9999');

export function grupla(stok: Parti[]): Grup[] {
  const gruplar = new Map<string, Parti[]>();
  for (const p of stok) {
    const k = `${kimlik(p)}@${p.yer}`;
    gruplar.set(k, [...(gruplar.get(k) ?? []), p]);
  }
  return [...gruplar]
    .flatMap(([anahtar, l]) => {
      const partiler = [...l].sort(sira);
      const enYakin = partiler[0];
      if (!enYakin) return [];
      return [
        {
          anahtar,
          ad: enYakin.ad,
          yer: enYakin.yer,
          partiler,
          miktar: partiler.reduce((t, p) => t + p.miktar, 0),
          // Yarısı yenmiş tek paket de kavanozda yarım görünsün.
          ilk: Math.max(
            partiler.reduce((t, p) => t + p.ilk, 0),
            (enYakin.urun ? urunler[enYakin.urun]?.paket : undefined) ?? 0,
          ),
          enYakin,
        },
      ];
    })
    .sort((a, b) => sira(a.enYakin, b.enYakin) || a.ad.localeCompare(b.ad, 'tr'));
}

export function sayacArtir(sayac: Record<string, number>, satirlar: Satir[]) {
  const yeni = { ...sayac };
  for (const { urun, sorun } of satirlar)
    if (urun !== null && sorun === null) yeni[urun] = (yeni[urun] ?? 0) + 1;
  return yeni;
}

const TEMEL =
  'yumurta sut yogurt ekmek tavuk-gogsu domates salatalik beyaz-peynir muz pirinc'.split(' ');

/** Önce en çok eklenenler, kalan yer temel ürünlerle dolar. */
export function sikAlinanlar(sayac: Record<string, number>, kac = 10): string[] {
  const sirali = Object.entries(sayac)
    .filter(([id]) => Object.hasOwn(urunler, id))
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);
  return [...new Set([...sirali, ...TEMEL])].slice(0, kac);
}

export type Ihtiyac = Pick<Parti, 'urun' | 'ad' | 'birim' | 'miktar'>;

/** Tarihi geçmemiş partiler, tarihi en yakın olan önce. */
const kullanilabilir = (stok: Parti[], k: Pick<Parti, 'urun' | 'ad' | 'birim'>, bugun: string) =>
  stok
    .filter((p) => kimlik(p) === kimlik(k) && (p.skt === null || gunFarki(bugun, p.skt) >= 0))
    .sort(sira);

export const yeterMi = (stok: Parti[], k: Ihtiyac, bugun: string): boolean =>
  kullanilabilir(stok, k, bugun).reduce((t, p) => t + p.miktar, 0) >= k.miktar;

/** Yeneni tarihi yakın olandan başlayarak düşer; yetmeyeni döndürür. */
export function stoktanDus(
  stok: Parti[],
  yenen: Ihtiyac[],
  bugun: string,
): { stok: Parti[]; eksik: Ihtiyac[] } {
  let yeni = stok;
  const eksik: Ihtiyac[] = [];
  for (const k of yenen) {
    let kalan = k.miktar;
    for (const p of kullanilabilir(yeni, k, bugun)) {
      if (kalan <= 0) break;
      const al = Math.min(kalan, p.miktar);
      yeni = partiDegistir(yeni, p.id, { miktar: p.miktar - al });
      kalan -= al;
    }
    if (kalan > 0) eksik.push({ urun: k.urun, ad: k.ad, birim: k.birim, miktar: kalan });
  }
  return { stok: yeni, eksik };
}

/** Düşülen partiler, düşülen miktarla. */
export const stokFarki = (once: Parti[], sonra: Parti[]): Parti[] =>
  once.flatMap((p) => {
    const fark = p.miktar - (sonra.find((x) => x.id === p.id)?.miktar ?? 0);
    return fark > 0 ? [{ ...p, miktar: fark }] : [];
  });

export function stogaGeriKoy(stok: Parti[], dusulen: Parti[]): Parti[] {
  let yeni = stok;
  for (const d of dusulen) {
    const p = yeni.find((x) => x.id === d.id);
    yeni = p ? partiDegistir(yeni, p.id, { miktar: p.miktar + d.miktar }) : [...yeni, d];
  }
  return yeni;
}
