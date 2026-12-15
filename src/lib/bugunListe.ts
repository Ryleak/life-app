import { gununTakviyesi, type Ogun, type TakviyeZamani } from './program';
import { duzle } from './katalog';

interface IsTemeli {
  anahtar: string;
  sira: number;
  /** Yalnız yazılmış ya da seçilmişse. */
  saat?: string;
}
export type Is = IsTemeli &
  ({ tur: 'ogun'; ogun: Ogun } | { tur: 'takviye'; zaman: TakviyeZamani } | { tur: 'spor' });

/** Takviye zamanının günün neresine düştüğü (0 sabah, 100 gece); öğünler 10-90 arasına yayılır. */
export function zamanSirasi(ad: string): number {
  const d = duzle(ad);
  if (/yatmadan|gece|uyku/.test(d)) return 99;
  if (/ac karn|uyan/.test(d)) return 5;
  if (/kahvalti|sabah/.test(d)) return /sonra|tok|ile/.test(d) ? 15 : 8;
  if (/ogle/.test(d)) return /sonra/.test(d) ? 42 : 35;
  if (/antrenman|spor/.test(d)) return /once/.test(d) ? 48 : 55;
  if (/ikindi/.test(d)) return 60;
  if (/aksam/.test(d)) return /sonra/.test(d) ? 88 : 75;
  return 50;
}

/** Öğün adı günün bir vaktini söylüyorsa onun yeri; yoksa null. */
export function ogunAdSirasi(ad: string): number | null {
  const d = duzle(ad);
  if (/kahvalti/.test(d)) return 10;
  if (/ogle/.test(d)) return 40;
  if (/ikindi/.test(d)) return 60;
  if (/aksam/.test(d)) return 85;
  if (/gece|yatmadan/.test(d)) return 95;
  return null;
}

/** "14:00" → günün akışındaki yeri; 08:00 = 10, 20:00 = 90. Gece yarısından sonrası güne eklenir. */
export function saatSirasi(saat: string): number {
  const [sa = 0, dk = 0] = saat.split(':').map(Number);
  const dakika = sa * 60 + dk + (sa < 4 ? 1440 : 0);
  return 10 + (dakika - 480) / 9;
}

/** Saati yazılmamış öğün, saati belli komşularının arasına yerleşir. */
function ogunSiralari(ogunler: Ogun[], saatler: (string | undefined)[]): number[] {
  const n = ogunler.length;
  const duz = (i: number) => (n === 1 ? 50 : 10 + (80 * i) / (n - 1));
  const belli = ogunler.map((o, i) => {
    const s = saatler[i];
    return s ? saatSirasi(s) : ogunAdSirasi(o.ad);
  });
  if (!saatler.some(Boolean)) return belli.map((x, i) => x ?? duz(i));
  return belli.map((x, i) => {
    if (x !== null) return x;
    const a = belli.findLastIndex((y, j) => j < i && y !== null);
    const b = belli.findIndex((y, j) => j > i && y !== null);
    const once = belli[a] ?? null;
    const sonra = belli[b] ?? null;
    if (once !== null && sonra !== null) return once + ((sonra - once) * (i - a)) / (b - a);
    if (once !== null) return Math.max(duz(i), once + 15 * (i - a));
    if (sonra !== null) return Math.min(duz(i), sonra - 15 * (b - i));
    return duz(i);
  });
}

/** Antrenman saati seçilmemişse idman günü takviyesinden: öncekinin ardı, sonrakinin öncesi. */
function sporSirasi(takviye: TakviyeZamani[], ogunSira: number[]): number {
  for (const z of takviye) {
    if (z.gun !== 'idman' || !z.saat) continue;
    const s = saatSirasi(z.saat);
    if (/once/.test(duzle(z.ad))) return s + 5;
    if (/sonra/.test(duzle(z.ad)) || /whey|protein/.test(duzle(z.icerik.join(' ')))) {
      const oncekiOgun = Math.max(0, ...ogunSira.filter((x) => x < s));
      return Math.max(s - 10, (oncekiOgun + s) / 2);
    }
  }
  return 50;
}

/**
 * Bugünün yapılacakları, günün akışına göre sıralı. `saatler` kullanıcının seçtikleri
 * ("ogun:Öğün 1", "takviye:Sabah", "spor"); programda yazılı saatten önce gelir.
 */
export function bugununIsleri(
  ogunler: Ogun[],
  takviye: TakviyeZamani[],
  sporVar: boolean,
  saatler: Record<string, string> = {},
  idman: boolean = sporVar,
): Is[] {
  const ogunSaatleri = ogunler.map(
    (o) => saatler[`ogun:${o.ad}`] ?? o.saat ?? takviye.find((z) => z.ad === o.ad)?.saat,
  );
  const ogunSira = ogunSiralari(ogunler, ogunSaatleri);
  const takviyeSirasi = (z: TakviyeZamani, saat: string | undefined): number => {
    if (saat) return saatSirasi(saat);
    // "Öğün 3" takviyesi o öğünle birlikte alınır.
    const i = ogunAdSirasi(z.ad) === null ? ogunler.findIndex((o) => o.ad === z.ad) : -1;
    return ogunSira[i] ?? zamanSirasi(z.ad);
  };
  const saatli = (saat: string | undefined) => (saat ? { saat } : {});
  const l: Is[] = [
    ...ogunler.map((ogun, i): Is => ({
      tur: 'ogun',
      anahtar: `ogun:${ogun.ad}`,
      sira: ogunSira[i] ?? 50,
      ogun,
      ...saatli(ogunSaatleri[i]),
    })),
    ...gununTakviyesi(takviye, idman).map((zaman): Is => {
      const saat = saatler[`takviye:${zaman.ad}`] ?? zaman.saat;
      return {
        tur: 'takviye',
        anahtar: `takviye:${zaman.ad}`,
        sira: takviyeSirasi(zaman, saat),
        zaman,
        ...saatli(saat),
      };
    }),
  ];
  if (sporVar)
    l.push({
      tur: 'spor',
      anahtar: 'spor',
      sira: saatler.spor ? saatSirasi(saatler.spor) : sporSirasi(takviye, ogunSira),
      ...saatli(saatler.spor),
    });
  // Yatarken alınan, geç saatli öğünün de ardından gelir.
  const son = Math.max(0, ...l.map((x) => x.sira));
  for (const x of l) if (!x.saat && x.sira === 99 && son > 99) x.sira = son + 1;
  // Eşit sırada takviye öğünden sonra gelir; sort kararlıdır.
  return l.sort((a, b) => a.sira - b.sira);
}
