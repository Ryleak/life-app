import { z } from 'zod';
import type { Satir } from './ayristir';
import type { Durum } from './depo';
import { gunKaydi, gununOgunleri, seciliKalemler } from './gunluk';
import { birimSemasi, duzle, miktarYaz, urunler } from './katalog';
import { haftaninGunu, type Kalem } from './program';
import { stogaEkle, stoktanDus, type Ihtiyac } from './stok';
import { BITIYOR_GUN, kutuEkle, takviyeIhtiyaci, takviyeRafi } from './takviye';
import { gunEkle } from './tarih';

const ihtiyacSemasi = z.looseObject({
  urun: z.string().nullable(),
  ad: z.string().min(1),
  birim: birimSemasi,
  miktar: z.number().positive(),
});

/** Listenin kendisi saklanmaz; yalnız elle eklenenler, seçilen tarifler ve işaretler. */
export const sepetSemasi = z.looseObject({
  elle: z.array(ihtiyacSemasi).optional(),
  tarifler: z
    .record(z.string(), z.looseObject({ ad: z.string(), malzemeler: z.array(ihtiyacSemasi) }))
    .optional(),
  /** Markette sepete konanlar. */
  alinan: z.array(z.string()).optional(),
  gun: z.number().int().min(1).max(14).optional(),
});
export type Sepet = z.infer<typeof sepetSemasi>;

export const VARSAYILAN_GUN = 7;

export interface SepetSatiri extends Ihtiyac {
  anahtar: string;
  reyon: string;
  /** Marketten alınacak miktar; kuru gıdada tam pakete yuvarlanır. */
  al: number;
  neden: string[];
  elle: boolean;
}

export const sepetAnahtari = (k: Pick<Ihtiyac, 'urun' | 'ad' | 'birim'>) =>
  k.urun ?? `${duzle(k.ad)}:${k.birim}`;

/** Miktarı yazılmamış malzeme alışverişe çıkarılamaz. */
export const ihtiyacYap = (l: Kalem[]): Ihtiyac[] =>
  l.flatMap(({ urun, ad, birim, miktar }) =>
    miktar === null ? [] : [{ urun, ad, birim, miktar }],
  );

const ACIK_SATILAN = new Set(['Et ve balık', 'Manav']);
const REYONLAR = [
  'Manav',
  'Et ve balık',
  'Süt ve yumurta',
  'Kuru gıda',
  'Sos ve baharat',
  'Kuruyemiş ve atıştırmalık',
  'İçecek',
  'Dondurulmuş',
  'Takviye',
  'Temizlik',
  'Araç gereç',
  'Diğer',
];

export function alisverisListesi(durum: Durum, bugun: string): SepetSatiri[] {
  const sepet = durum.sepet ?? {};
  const raf = takviyeRafi(durum);
  const satirlar = new Map<string, SepetSatiri>();
  const ekle = (k: Ihtiyac, neden: string, elle = false) => {
    const anahtar = sepetAnahtari(k);
    const v = satirlar.get(anahtar) ?? {
      ...k,
      anahtar,
      miktar: 0,
      al: 0,
      reyon: (k.urun && urunler[k.urun]?.reyon) || (raf.has(duzle(k.ad)) ? 'Takviye' : 'Diğer'),
      neden: [],
      elle: false,
    };
    v.miktar += k.miktar;
    v.elle ||= elle;
    if (!v.neden.includes(neden)) v.neden.push(neden);
    satirlar.set(anahtar, v);
  };
  // Gün gün düşülür: tarihi o güne yetişmeyen ürün o gün için yok sayılır.
  let stok = durum.stok ?? [];
  const dus = (l: Ihtiyac[], gun: string, neden: string) => {
    const s = stoktanDus(stok, l, gun);
    stok = s.stok;
    s.eksik.forEach((k) => ekle(k, neden));
  };
  for (const [, t] of Object.entries(sepet.tarifler ?? {})) dus(t.malzemeler, bugun, t.ad);
  for (let i = 0; i < (sepet.gun ?? VARSAYILAN_GUN); i++) {
    const gun = gunEkle(bugun, i);
    const kayit = gunKaydi(durum, gun);
    for (const o of gununOgunleri(durum, haftaninGunu(gun)))
      if (!kayit.yenen?.includes(o.ad)) dus(ihtiyacYap(seciliKalemler(o, kayit)), gun, 'Program');
  }
  for (const k of sepet.elle ?? []) ekle(k, 'Sen ekledin', true);
  for (const t of raf.values()) {
    const k = takviyeIhtiyaci(t);
    if (t.gun === null || t.gun > BITIYOR_GUN) continue;
    const neden = t.gun === 0 ? 'Bitti' : `${t.gun} günlük kaldı`;
    const var_ = satirlar.get(sepetAnahtari(k));
    if (var_) var_.neden.push(neden);
    else ekle(k, neden);
  }

  const sira = (r: string) => (REYONLAR.indexOf(r) + REYONLAR.length + 1) % (REYONLAR.length + 1);
  return [...satirlar.values()]
    .map((s) => {
      const u = s.urun ? urunler[s.urun] : undefined;
      const miktar = Math.ceil(s.miktar);
      const al = u && !ACIK_SATILAN.has(u.reyon) ? Math.ceil(miktar / u.paket) * u.paket : miktar;
      return { ...s, miktar, al };
    })
    .sort((a, b) => sira(a.reyon) - sira(b.reyon) || a.ad.localeCompare(b.ad, 'tr'));
}

/** Alınan satırları mutfağa girecek hale getirir. */
export const mutfagaHazirla = (l: SepetSatiri[], bugun: string): Satir[] =>
  l.map(({ urun, ad, birim, al }) => {
    const u = urun ? urunler[urun] : undefined;
    const skt = u?.rafOmru ? gunEkle(bugun, u.rafOmru) : null;
    return {
      ham: ad,
      urun,
      ad,
      birim,
      miktar: al,
      miktarVar: true,
      yer: u?.yer ?? 'kiler',
      skt,
      sktTahmini: skt !== null,
      adaylar: [],
      sorun: null,
    };
  });

/** Alınanları yerine koyar: takviye rafa, gerisi mutfağa. */
export function alinaniYerlestir(
  durum: Durum,
  l: SepetSatiri[],
  bugun: string,
): { durum: Durum; sayilmayan: string[] } {
  const raf = takviyeRafi(durum);
  const takviyeMi = (s: SepetSatiri) => s.urun === null && raf.has(duzle(s.ad));
  const anahtarlar = new Set(l.map((s) => s.anahtar));
  const sayilmayan: string[] = [];
  let yeni: Durum = {
    ...durum,
    stok: stogaEkle(
      durum.stok ?? [],
      mutfagaHazirla(
        l.filter((s) => !takviyeMi(s)),
        bugun,
      ),
    ),
    sepet: {
      ...durum.sepet,
      alinan: [],
      elle: (durum.sepet?.elle ?? []).filter((k) => !anahtarlar.has(sepetAnahtari(k))),
    },
  };
  for (const s of l.filter(takviyeMi)) {
    const k = duzle(s.ad);
    if (raf.get(k)?.kutu) yeni = kutuEkle(yeni, k, s.miktar);
    else sayilmayan.push(s.ad);
  }
  return { durum: yeni, sayilmayan };
}

/** Elle listede yoksa ekler, varsa çıkarır. */
export function elleDegistir(durum: Durum, k: Ihtiyac): Durum {
  const elle = durum.sepet?.elle ?? [];
  const kalan = elle.filter((x) => sepetAnahtari(x) !== sepetAnahtari(k));
  return {
    ...durum,
    sepet: { ...durum.sepet, elle: kalan.length < elle.length ? kalan : [...elle, k] },
  };
}

export function elleEkle(durum: Durum, satirlar: Satir[]): Durum {
  const elle = [...(durum.sepet?.elle ?? [])];
  for (const { urun, ad, birim, miktar, sorun } of satirlar) {
    if (sorun !== null) continue;
    const i = elle.findIndex((k) => sepetAnahtari(k) === sepetAnahtari({ urun, ad, birim }));
    const eski = elle[i];
    if (eski) elle[i] = { ...eski, miktar: eski.miktar + miktar };
    else elle.push({ urun, ad, birim, miktar });
  }
  return { ...durum, sepet: { ...durum.sepet, elle } };
}

export function sepetMetni(l: SepetSatiri[]): string {
  const reyonlar = [...new Set(l.map((s) => s.reyon))];
  return reyonlar
    .map((r) =>
      [
        r,
        ...l.filter((s) => s.reyon === r).map((s) => `- ${s.ad} ${miktarYaz(s.al, s.birim)}`),
      ].join('\n'),
    )
    .join('\n\n');
}
