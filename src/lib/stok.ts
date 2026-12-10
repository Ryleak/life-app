import { z } from 'zod';
import type { Satir } from './ayristir';
import { birimSemasi, duzle, urunler, yerSemasi, type Yer } from './katalog';
import { gunFarki } from './tarih';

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
