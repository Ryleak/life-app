import type { Durum } from './depo';
import { listeDisi, makroHesapla, type OzelBesin } from './diyet';
import { eksikler, gunKaydi, gunYaz, secimAnahtari, seciliKalemler } from './gunluk';
import { oneriler, tarifAra, type UygulamaTarifi } from './oneri';
import type { Kalem, Makro, Ogun } from './program';
import type { Ihtiyac, Parti } from './stok';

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

export interface Pisirilecek extends OgunYemegi {
  /** Öğünün malzemeleriyle yapılıyor; değilse öğünün yerine geçer. */
  uyuyor: boolean;
  /** Bir kişilik. Öğünde olan malzemede programdaki miktar yazar. */
  malzemeler: Kalem[];
  makro: (ozel?: OzelBesin) => Makro;
}

const ONERI = 30;
const yuvarla = (n: number) => (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10);
const birKisilik = (t: UygulamaTarifi): Kalem[] =>
  t.malzemeler.map((m) => ({
    ...m,
    miktar: yuvarla(m.miktar / t.porsiyon),
    ham: '',
    adaylar: [],
  }));
const makroTopla = (l: Kalem[], ozel?: OzelBesin) =>
  makroHesapla(
    l.flatMap((k) => (k.miktar === null ? [] : [{ urun: k.urun, miktar: k.miktar }])),
    ozel,
  );

function hazirla(o: Ogun, y: OgunYemegi, uyuyor: boolean): Pisirilecek {
  const kisilik = birKisilik(y.tarif);
  if (!uyuyor)
    return { ...y, uyuyor, malzemeler: kisilik, makro: (ozel) => makroTopla(kisilik, ozel) };
  const programdaki = o.satirlar.flatMap((s, i) => s[y.secim[i] ?? 0] ?? []);
  return {
    ...y,
    uyuyor,
    malzemeler: kisilik.map(
      (m) => programdaki.find((k) => k.urun !== null && k.urun === m.urun) ?? m,
    ),
    makro: (ozel) => o.makro ?? makroTopla(programdaki, ozel),
  };
}

/**
 * Öğün için gezilecek yemekler: önce öğünün malzemeleriyle yapılanlar,
 * içlerinde mutfakta eksiği az olan.
 * Arama yazılınca bütün tarifler, eksiği az olan önde. `secili` her zaman listededir.
 */
export function pisirilecekler(
  o: Ogun,
  tarifler: UygulamaTarifi[],
  stok: Parti[],
  bugun: string,
  arama = '',
  secili?: string,
): Pisirilecek[] {
  const bulunan = tarifler.filter((t) => tarifAra(t, arama));
  const uyan = ogunYemekleri(o, bulunan, bulunan.length);
  const eksik = (x: Pisirilecek) => eksikler(stok, x.malzemeler, bugun).length;
  const l = uyan
    .map((y) => hazirla(o, y, true))
    .sort((a, b) => a.yok.length - b.yok.length || eksik(a) - eksik(b))
    .slice(0, arama.trim() ? undefined : ONERI);
  const var_ = new Set(l.map((x) => x.tarif.id));
  const kalan = bulunan.filter((t) => !var_.has(t.id) && (arama.trim() !== '' || t.id === secili));
  for (const { tarif } of oneriler(kalan, stok, bugun)) {
    const y = uyan.find((x) => x.tarif.id === tarif.id);
    l.push(hazirla(o, y ?? { tarif, yok: [], secim: {} }, y !== undefined));
  }
  return l;
}

/** Öğünde yapılacak yemeği yazar; öğüne uymayan yemek öğünün malzemesinin yerine geçer. */
export function yemegiSec(d: Durum, tarih: string, o: Ogun, p: Pisirilecek): Durum {
  const temiz = yemegiBirak(d, tarih, o.ad);
  const k = gunKaydi(temiz, tarih);
  const secim = { ...k.secim };
  if (p.uyuyor) for (const [i, j] of Object.entries(p.secim)) secim[secimAnahtari(o.ad, +i)] = j;
  return gunYaz(temiz, tarih, {
    secim,
    yemek: { ...k.yemek, [o.ad]: p.tarif.id },
    ...(!p.uyuyor && {
      yerine: {
        ...k.yerine,
        [o.ad]: p.malzemeler.map(({ urun, ad, birim, miktar }) => ({
          urun,
          ad,
          birim,
          miktar: miktar ?? 0,
        })),
      },
    }),
  });
}

/** Öğün programdaki haline döner. */
export function yemegiBirak(d: Durum, tarih: string, ogun: string): Durum {
  const k = gunKaydi(d, tarih);
  const at = <T>(r: Record<string, T> | undefined) =>
    Object.fromEntries(Object.entries(r ?? {}).filter(([x]) => x !== ogun));
  return gunYaz(d, tarih, { yemek: at(k.yemek), yerine: at(k.yerine) });
}

/** Öğünün bugünkü besin toplamı. */
export function ogunBesini(o: Ogun, d: Durum, tarih: string | null): Makro {
  const kayit = tarih === null ? {} : gunKaydi(d, tarih);
  const programdaki = kayit.yerine?.[o.ad] === undefined ? o.makro : undefined;
  return programdaki ?? makroTopla(seciliKalemler(o, kayit), d.besin);
}
