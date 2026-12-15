import { z } from 'zod';
import type { Durum } from './depo';
import { birimSemasi } from './katalog';
import { haftaninGunu, ogunOku, type Kalem, type Ogun } from './program';
import { partiSemasi, stogaGeriKoy, yeterMi, type Parti } from './stok';
import { alimMiktari, takviyeAnahtari } from './takviye';

/** Bir günde yapılanlar. */
export const gunKaydiSemasi = z.looseObject({
  yenen: z.array(z.string()).optional(),
  /** Yenenlerden dışarıda yenenler; stoktan düşmez. */
  disarida: z.array(z.string()).optional(),
  /** Dışarıda yenen öğün → sayılan besin; tahmin ise programdakinden oranlanmıştır. */
  disaridaMakro: z
    .record(
      z.string(),
      z.looseObject({
        kcal: z.number().min(0),
        protein: z.number().min(0),
        karb: z.number().min(0),
        yag: z.number().min(0),
        tahmin: z.boolean(),
      }),
    )
    .optional(),
  /** Öğün → stoktan düşülenler; işaret kalkınca geri konur. */
  dusulen: z.record(z.string(), z.array(partiSemasi)).optional(),
  /** "öğün adı|satır" → seçilen seçenek. */
  secim: z.record(z.string(), z.number()).optional(),
  /** Hareket → tamamlanan set sayısı. */
  setler: z.record(z.string(), z.number()).optional(),
  /** Hareket → o günün en ağır seti; setKg'den önceki kayıtlarda tek ağırlık budur. */
  kg: z.record(z.string(), z.number()).optional(),
  /** Hareket → her setin ağırlığı. */
  setKg: z.record(z.string(), z.array(z.number().min(0))).optional(),
  /** Hareket → her setin tekrarı; bilinmeyen 0. */
  tekrar: z.record(z.string(), z.array(z.number().int().min(0))).optional(),
  /** O günkü antrenmanın adı, süresi (sn) ve eksik setle de olsa bitirilip bitirilmediği. */
  antrenman: z
    .looseObject({
      ad: z.string().optional(),
      sn: z.number().min(0).optional(),
      bitti: z.boolean().optional(),
      /** Programın hangi günü yapıldı (0 pazar); yoksa tarihin kendi günü. */
      gun: z.number().int().min(0).max(6).optional(),
    })
    .optional(),
  takviye: z.array(z.string()).optional(),
  /** Öğün → bugün pişirilecek tarif. */
  yemek: z.record(z.string(), z.string()).optional(),
  /** Öğün → programdakinin yerine yenecekler; stoktan bunlar düşer. */
  yerine: z
    .record(
      z.string(),
      z.array(
        z.looseObject({
          urun: z.string().nullable(),
          ad: z.string(),
          birim: birimSemasi,
          miktar: z.number(),
        }),
      ),
    )
    .optional(),
  /** İçilen su, ml. */
  su: z.number().min(0).optional(),
  /** "Başka öner" denen yemekler. */
  gecilen: z.array(z.string()).optional(),
});
export type GunKaydi = z.infer<typeof gunKaydiSemasi>;

export const gunKaydi = (d: Durum, tarih: string): GunKaydi => d.gunluk?.[tarih] ?? {};

export const gunYaz = (d: Durum, tarih: string, yeni: Partial<GunKaydi>): Durum => ({
  ...d,
  gunluk: { ...d.gunluk, [tarih]: { ...gunKaydi(d, tarih), ...yeni } },
});

/** Öğünün işaretini kaldırır; stoktan düşülen geri konur. */
export function yemeyiGeriAl(d: Durum, tarih: string, ogun: string): Durum {
  const k = gunKaydi(d, tarih);
  const stok = stogaGeriKoy(d.stok ?? [], k.dusulen?.[ogun] ?? []);
  return gunYaz({ ...d, stok }, tarih, {
    yenen: (k.yenen ?? []).filter((x) => x !== ogun),
    disarida: (k.disarida ?? []).filter((x) => x !== ogun),
    disaridaMakro: Object.fromEntries(
      Object.entries(k.disaridaMakro ?? {}).filter(([x]) => x !== ogun),
    ),
    dusulen: { ...k.dusulen, [ogun]: [] },
  });
}

export type DisaridaMakro = NonNullable<GunKaydi['disaridaMakro']>[string];

/** Öğünü stoktan düşmeden yenmiş sayar; verilirse sayılacak besini de yazar. */
export function disaridaYe(d: Durum, tarih: string, ogun: string, makro?: DisaridaMakro): Durum {
  const geri = yemeyiGeriAl(d, tarih, ogun);
  const k = gunKaydi(geri, tarih);
  return gunYaz(geri, tarih, {
    yenen: [...(k.yenen ?? []), ogun],
    disarida: [...(k.disarida ?? []), ogun],
    ...(makro && { disaridaMakro: { ...k.disaridaMakro, [ogun]: makro } }),
  });
}

export const gununOgunleri = (d: Durum, gun: number): Ogun[] =>
  ogunOku(d.program?.ogun?.[gun] ?? '');

export const secimAnahtari = (ogun: string, satir: number) => `${ogun}|${satir}`;

export function seciliKalemler(o: Ogun, kayit: GunKaydi): Kalem[] {
  const yerine = kayit.yerine?.[o.ad];
  if (yerine) return yerine.map((k) => ({ ...k, ham: '', adaylar: [] }));
  return o.satirlar.flatMap((s, i) => {
    const k = s[kayit.secim?.[secimAnahtari(o.ad, i)] ?? 0] ?? s[0];
    return k ? [k] : [];
  });
}

export const eksikler = (stok: Parti[], kalemler: Kalem[], bugun: string): Kalem[] =>
  kalemler.filter((k) => k.miktar !== null && !yeterMi(stok, { ...k, miktar: k.miktar }, bugun));

export function siradakiOgun(d: Durum, tarih: string): Ogun | undefined {
  const yenen = gunKaydi(d, tarih).yenen ?? [];
  return gununOgunleri(d, haftaninGunu(tarih)).find((o) => !yenen.includes(o.ad));
}

/** Bu harekette en son yazılan ağırlık. */
export function sonKg(d: Durum, anahtar: string, tarih: string): number | null {
  const gunler = Object.keys(d.gunluk ?? {})
    .filter((t) => t <= tarih)
    .sort()
    .reverse();
  for (const t of gunler) {
    const kg = d.gunluk?.[t]?.kg?.[anahtar];
    if (kg !== undefined) return kg;
  }
  return null;
}

/** Takviye zamanını işaretler ya da geri alır; sayılan stoktan bir alım düşer ya da geri konur. */
export function takviyeIsaretle(d: Durum, tarih: string, zaman: string, icerik: string[]): Durum {
  const alinan = gunKaydi(d, tarih).takviye ?? [];
  const geri = alinan.includes(zaman);
  const stok = { ...d.takviyeStok };
  for (const x of icerik) {
    const k = takviyeAnahtari(x);
    const var_ = stok[k];
    const n = alimMiktari(d, x);
    if (var_ !== undefined) stok[k] = Math.max(0, Math.round((var_ + (geri ? n : -n)) * 10) / 10);
  }
  return gunYaz({ ...d, takviyeStok: stok }, tarih, {
    takviye: geri ? alinan.filter((z) => z !== zaman) : [...alinan, zaman],
  });
}
