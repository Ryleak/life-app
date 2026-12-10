import { ara, duzle, icinde, tamBul, urunler, type Birim, type Yer } from './katalog';
import { gunEkle, gunFarki, tarihYap } from './tarih';

export interface Satir {
  ham: string;
  /** Katalog kimliği; katalogda yoksa null. */
  urun: string | null;
  ad: string;
  birim: Birim;
  miktar: number;
  /** Miktar yazıldı mı, yoksa paket miktarı mı varsayıldı. */
  miktarVar: boolean;
  yer: Yer;
  skt: string | null;
  sktTahmini: boolean;
  /** Hangi ürün olduğu belirsizse seçenekler. */
  adaylar: string[];
  /** Doluysa satır düzeltilmeden eklenmez. */
  sorun: string | null;
}

const BELIRSIZ = 'Hangisi?';
type Olcu = 'g' | 'ml' | 'adet' | 'paket';
const OLCULER: Record<string, [Olcu, number]> = {
  kg: ['g', 1000],
  kilo: ['g', 1000],
  kilogram: ['g', 1000],
  g: ['g', 1],
  gr: ['g', 1],
  gram: ['g', 1],
  l: ['ml', 1000],
  lt: ['ml', 1000],
  litre: ['ml', 1000],
  ml: ['ml', 1],
  adet: ['adet', 1],
  tane: ['adet', 1],
  paket: ['paket', 1],
  pk: ['paket', 1],
  kutu: ['paket', 1],
  sise: ['paket', 1],
  kavanoz: ['paket', 1],
  demet: ['paket', 1],
  poset: ['paket', 1],
};
const SURELER: Record<string, number> = { gun: 1, gunluk: 1, hafta: 7, haftalik: 7, ay: 30 };
const AYLAR = 'ocak subat mart nisan mayis haziran temmuz agustos eylul ekim kasim aralik'.split(
  ' ',
);
const SAYILAR: Record<string, number> = {
  ceyrek: 0.25,
  yarim: 0.5,
  bir: 1,
  iki: 2,
  uc: 3,
  dort: 4,
  bes: 5,
  alti: 6,
  yedi: 7,
  sekiz: 8,
  dokuz: 9,
  on: 10,
};

/** Virgül ayraçtır; iki rakam arasındaysa ondalıktır (1,5 kg). */
const parcala = (metin: string): string[] =>
  metin
    .split(/\n|;|,(?!\d)|(?<!\d),|\s+ve\s+/)
    .map((p) => p.trim())
    .filter(Boolean);

function yilBul(ay: number, gun: number, bugun: string): string | null {
  const yil = Number(bugun.slice(0, 4));
  const t = tarihYap(yil, ay, gun);
  // Aralıkta yazılan "5 ocak" gelecek yıldır; yeni geçmiş tarih ise gerçekten geçmiştir.
  return t && gunFarki(t, bugun) > 60 ? tarihYap(yil + 1, ay, gun) : t;
}

export function satirOku(ham: string, bugun: string): Satir {
  const soz = ham.split(/\s+/);
  const duz = soz.map((s) => s.toLocaleLowerCase('tr')).map((s) => ({ s, d: duzle(s) }));
  const adSozleri: string[] = [];
  const miktarlar: { n: number; olcu: Olcu | null; kat: number }[] = [];
  let skt: string | null = null;
  let sorun: string | null = null;

  const sktYaz = (t: string | null) => {
    if (t === null) sorun = 'Tarih anlaşılmadı';
    else if (skt !== null && skt !== t) sorun = 'İki ayrı tarih var';
    else skt = t;
  };

  for (let i = 0; i < soz.length; i++) {
    const { s, d } = duz[i] ?? { s: '', d: '' };
    const sonraki = duz[i + 1]?.d ?? '';
    if (d === 'skt' || d === 'stt') continue;
    if (d === 'bugun' || d === 'yarin') {
      sktYaz(gunEkle(bugun, d === 'yarin' ? 1 : 0));
      continue;
    }
    const uzun = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (uzun) {
      sktYaz(tarihYap(Number(uzun[1]), Number(uzun[2]), Number(uzun[3])));
      continue;
    }
    // Ay iki haneli yazılırsa tarihtir: 15.12 tarih, 1.5 miktar.
    const kisa = /^(\d{1,2})[./](\d{2})(?:[./](\d{4}|\d{2}))?$/.exec(s);
    if (kisa && !(sonraki in OLCULER)) {
      const [gun, ay] = [Number(kisa[1]), Number(kisa[2])];
      const yil = kisa[3];
      sktYaz(
        yil
          ? tarihYap(yil.length === 2 ? 2000 + Number(yil) : Number(yil), ay, gun)
          : yilBul(ay, gun, bugun),
      );
      continue;
    }
    const sayi = /^(\d+(?:[.,]\d+)?)([a-zçğıöşü]*)$/.exec(s);
    const n = sayi
      ? Number((sayi[1] ?? '').replace(',', '.'))
      : Object.hasOwn(SAYILAR, d)
        ? SAYILAR[d]
        : undefined;
    if (n === undefined) {
      adSozleri.push(soz[i] ?? '');
      continue;
    }
    const bitisik = duzle(sayi?.[2] ?? '');
    const ek = bitisik || sonraki;
    const atla = bitisik ? 0 : 1;
    if (Object.hasOwn(SURELER, ek)) {
      sktYaz(gunEkle(bugun, Math.round(n * (SURELER[ek] ?? 1))));
      i += atla;
    } else if (!bitisik && AYLAR.includes(ek)) {
      sktYaz(yilBul(AYLAR.indexOf(ek) + 1, n, bugun));
      i += 1;
    } else if (Object.hasOwn(OLCULER, ek)) {
      const [olcu, kat] = OLCULER[ek] ?? ['adet', 1];
      miktarlar.push({ n, olcu, kat });
      i += atla;
    } else if (bitisik) {
      adSozleri.push(soz[i] ?? '');
    } else {
      miktarlar.push({ n, olcu: null, kat: 1 });
    }
  }

  const adYazi = adSozleri.join(' ').replace(/^[\s\-•*.]+|[\s.:]+$/g, '');
  let adaylar: string[] = [];
  let id = tamBul(adYazi) ?? null;
  if (id === null && duzle(adYazi).length >= 3) {
    adaylar = ara(adYazi);
    if (adaylar.length === 1) {
      id = adaylar[0] ?? null;
      adaylar = [];
    } else if (adaylar.length === 0) adaylar = icinde(adYazi);
  }
  const u = id === null ? undefined : urunler[id];
  if (!adYazi) sorun = 'Ürün adı yok';
  else if (adaylar.length > 0) sorun ??= BELIRSIZ;

  // "2 paket 500 g makarna": küçük sayı çarpan olur.
  let m = miktarlar[0];
  const ikinci = miktarlar[1];
  if (m && ikinci) {
    const carpan = [m, ikinci].find((x) => x.olcu === null || x.olcu === 'paket');
    const asil = [m, ikinci].find((x) => x !== carpan && x.olcu !== null && x.olcu !== 'paket');
    if (miktarlar.length === 2 && carpan && asil) m = { ...asil, n: asil.n * carpan.n };
    else sorun ??= 'Miktar anlaşılmadı';
  }

  const birim: Birim = u?.birim ?? (m?.olcu === 'g' || m?.olcu === 'ml' ? m.olcu : 'adet');
  let miktar = u?.paket ?? 1;
  if (m) {
    const deger = m.n * m.kat;
    const agirlik = m.olcu === 'g' || m.olcu === 'ml';
    if (!u || (agirlik && birim !== 'adet')) miktar = deger;
    else if (agirlik) {
      if (u.tane) miktar = Math.round(deger / u.tane);
      else sorun ??= 'Bu ürün adetle tutuluyor';
    } else if (m.olcu === 'paket') miktar = deger * u.paket;
    else if (birim === 'adet') miktar = deger;
    else if (u.tane) miktar = deger * u.tane;
    // Birimsiz küçük sayı pakettir (2 süt), büyük sayı gramdır (500 pirinç).
    else miktar = m.olcu === null && deger >= 20 ? deger : deger * u.paket;
  }
  if (!(miktar > 0)) sorun ??= 'Miktar sıfırdan büyük olmalı';

  const sktTahmini = skt === null && typeof u?.rafOmru === 'number';
  return {
    ham,
    urun: id,
    ad: u?.ad ?? adYazi.charAt(0).toLocaleUpperCase('tr') + adYazi.slice(1),
    birim,
    miktar,
    miktarVar: m !== undefined,
    yer: u?.yer ?? 'kiler',
    skt: sktTahmini ? gunEkle(bugun, u?.rafOmru ?? 0) : skt,
    sktTahmini,
    adaylar,
    sorun,
  };
}

export const ayristir = (metin: string, bugun: string): Satir[] =>
  parcala(metin).map((p) => satirOku(p, bugun));

/** Belirsiz satırda seçilen ürünü ya da yazıldığı gibi yeni ürünü uygular. */
/** Ürünün paketine göre dokunularak seçilecek miktarlar. */
export function miktarSecenekleri({ urun, birim }: Pick<Satir, 'urun' | 'birim'>): number[] {
  const paket = (urun ? urunler[urun]?.paket : undefined) ?? (birim === 'adet' ? 1 : 500);
  if (paket === 1) return [1, 2, 3, 4];
  return [...new Set([0.5, 1, 2, 3].map((k) => Math.ceil(paket * k)))];
}

export function secimUygula(satir: Satir, secim: string | null, bugun: string): Satir {
  if (secim === null)
    return { ...satir, adaylar: [], sorun: satir.sorun === BELIRSIZ ? null : satir.sorun };
  const ad = urunler[secim]?.ad ?? satir.ad;
  const kalan = satir.ham
    .split(/\s+/)
    .filter(
      (s) => !satir.ad.toLocaleLowerCase('tr').split(/\s+/).includes(s.toLocaleLowerCase('tr')),
    )
    .join(' ');
  return { ...satirOku(`${kalan} ${ad}`.trim(), bugun), ham: satir.ham };
}
