import { z } from 'zod';

/** Kullanıcının alt çubuğa sabitleyebileceği ve açıp kapatabileceği modüller. */
export const MODUL_LISTESI = [
  {
    id: 'takvim',
    ad: 'Takvim',
    aciklama: 'Rutin, spor, son kullanma ve ölçümler tek takvimde',
    grup: 'yasam',
    kapatilabilir: false,
    ikon: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  },
  {
    id: 'rutin',
    ad: 'Rutin',
    aciklama: 'Ev temizliği, nevresim, kişisel bakım ve cihaz takibi',
    grup: 'yasam',
    kapatilabilir: true,
    ikon: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  },
  {
    id: 'mutfak',
    ad: 'Mutfak',
    aciklama: 'Buzdolabı, kiler, temizlik stoğu ve son kullanma',
    grup: 'mutfak',
    kapatilabilir: true,
    ikon: 'M8.5 2h7A2.5 2.5 0 0 1 18 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 6 19.5v-15A2.5 2.5 0 0 1 8.5 2zM6 9.5h12M9 5.5V7M9 13v3',
  },
  {
    id: 'alisveris',
    ad: 'Alışveriş',
    aciklama: 'Eksikler ve market sepeti',
    grup: 'mutfak',
    kapatilabilir: true,
    ikon: 'M6 6h15l-1.5 9h-12zM6 6L4 3H2M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  },
  {
    id: 'tarifler',
    ad: 'Tarifler',
    aciklama: 'Evdekilerle ne pişireyim ve favoriler',
    grup: 'mutfak',
    kapatilabilir: true,
    ikon: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z',
  },
  {
    id: 'ogunler',
    ad: 'Öğün',
    aciklama: 'Haftalık öğün planı ve yemek seçimi',
    grup: 'saglik',
    kapatilabilir: true,
    ikon: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7c-3 0-3-11 0-11z',
  },
  {
    id: 'spor',
    ad: 'Spor',
    aciklama: 'Antrenman programı, setler ve dinlenme',
    grup: 'saglik',
    kapatilabilir: true,
    ikon: 'M7 12h10M4 9v6M7 7v10M17 7v10M20 9v6',
  },
  {
    id: 'takviye',
    ad: 'Takviye',
    aciklama: 'Günlük takviyeler ve kutu stoğu',
    grup: 'saglik',
    kapatilabilir: true,
    ikon: 'M4.5 19.5a5 5 0 0 1 0-7l8-8a5 5 0 0 1 7 7l-8 8a5 5 0 0 1-7 0zM8.5 8.5l7 7',
  },
  {
    id: 'gelisim',
    ad: 'Gelişim',
    aciklama: 'Vücut ölçüleri, su ve ağırlık geçmişi',
    grup: 'saglik',
    kapatilabilir: true,
    ikon: 'M4 19h16M7 15l4-4 3 3 5-6',
  },
  {
    id: 'diyet',
    ad: 'Diyet',
    aciklama: 'Kalori, makro hedefi ve tercihler',
    grup: 'saglik',
    kapatilabilir: true,
    ikon: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 12l4-2',
  },
  {
    id: 'tahliller',
    ad: 'Tahliller',
    aciklama: 'Kan tahlili sonuçları ve doktora sorulacaklar',
    grup: 'saglik',
    kapatilabilir: true,
    ikon: 'M9 3h6M10 3v6L5 19a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-10V3M7.5 14h9',
  },
  {
    id: 'bilgi',
    ad: 'Bilgi',
    aciklama: 'Antrenman, beslenme, nefes ve tahlil rehberi',
    grup: 'saglik',
    kapatilabilir: true,
    ikon: 'M12 7v14M3 18V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2 2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v13h-7a2 2 0 0 0-2 2 2 2 0 0 0-2-2z',
  },
] as const;

/** Bir modülün içindeki sayfalar; menüden de doğrudan açılır. */
export const MENU_KISAYOLLARI: {
  adres: string;
  ad: string;
  ozet: string;
  modul: ModulKimligi;
  ikon: string;
}[] = [
  {
    adres: '#studyo',
    ad: 'Hareket stüdyosu',
    ozet: '24 hareketin doğru yapılışı',
    modul: 'spor',
    ikon: 'M12 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM4 9h16M12 9v6M12 15l-4 7M12 15l4 7',
  },
  {
    adres: '#besinler',
    ad: 'Besin rehberi',
    ozet: 'Kalori, makro ve ne zaman yenir',
    modul: 'bilgi',
    ikon: 'M12 7c-2-2-7-1-7 5 0 5 3 9 5 9 1 0 1-.5 2-.5s1 .5 2 .5c2 0 5-4 5-9 0-6-5-7-7-5zM12 7c0-2 1-4 3-5',
  },
  {
    adres: '#nefes',
    ad: 'Nefes',
    ozet: 'Diyafram ve kaldırış nefesi',
    modul: 'spor',
    ikon: 'M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8a3 3 0 1 1-3 3',
  },
];

export type ModulKimligi = (typeof MODUL_LISTESI)[number]['id'];
export type ModulGrubu = (typeof MODUL_LISTESI)[number]['grup'];

export const MODUL_GRUPLARI: { id: ModulGrubu; ad: string }[] = [
  { id: 'saglik', ad: 'Beslenme ve spor' },
  { id: 'mutfak', ad: 'Mutfak ve ev' },
  { id: 'yasam', ad: 'Yaşam ve düzen' },
];

export const VARSAYILAN_ALT_CUBUK: ModulKimligi[] = ['ogunler', 'spor', 'mutfak'];
export const ALT_CUBUK_ADET = 3;

const modulIdSemasi = z.enum([
  'takvim',
  'rutin',
  'mutfak',
  'alisveris',
  'tarifler',
  'ogunler',
  'spor',
  'takviye',
  'gelisim',
  'diyet',
  'tahliller',
  'bilgi',
]);

export const modulAyariSemasi = z.looseObject({
  /** Alt çubukta Bugün ile Menü arasında sabitlenen en çok 3 modül. */
  altCubuk: z.array(modulIdSemasi).optional(),
  /** Kullanıcının gizlediği modüller. */
  kapali: z.array(modulIdSemasi).optional(),
});

export type ModulAyari = z.infer<typeof modulAyariSemasi>;

const MODUL_HARITA = Object.fromEntries(MODUL_LISTESI.map((m) => [m.id, m])) as Record<
  ModulKimligi,
  (typeof MODUL_LISTESI)[number]
>;

export const modulBilgisi = (id: ModulKimligi) => MODUL_HARITA[id];

export function modulAcikMi(ayar: ModulAyari | undefined, id: ModulKimligi): boolean {
  if (!MODUL_HARITA[id].kapatilabilir) return true;
  return !(ayar?.kapali?.includes(id) ?? false);
}

/** Bugün ile Menü arasındaki 3 slotu her zaman geçerli ve açık modüllerle doldurur. */
export function altCubukModulleri(ayar: ModulAyari | undefined): ModulKimligi[] {
  const secili = (ayar?.altCubuk ?? VARSAYILAN_ALT_CUBUK).filter(
    (id, i, arr) => arr.indexOf(id) === i && modulAcikMi(ayar, id),
  );
  const sonuc = [...secili.slice(0, ALT_CUBUK_ADET)];
  for (const m of [...VARSAYILAN_ALT_CUBUK, ...MODUL_LISTESI.map((x) => x.id)]) {
    if (sonuc.length >= ALT_CUBUK_ADET) break;
    if (!sonuc.includes(m) && modulAcikMi(ayar, m)) sonuc.push(m);
  }
  return sonuc;
}

export function altCubukGuncelle(
  ayar: ModulAyari | undefined,
  secilenler: ModulKimligi[],
): ModulAyari {
  const temiz = secilenler
    .filter((id, i, arr) => arr.indexOf(id) === i && modulAcikMi(ayar, id))
    .slice(0, ALT_CUBUK_ADET);
  return { ...ayar, altCubuk: temiz };
}

export function modulDegistir(
  ayar: ModulAyari | undefined,
  id: ModulKimligi,
  acik: boolean,
): ModulAyari {
  if (!MODUL_HARITA[id].kapatilabilir) return ayar ?? {};
  const kapali = new Set<ModulKimligi>(ayar?.kapali ?? []);
  if (acik) kapali.delete(id);
  else kapali.add(id);
  const yeni: ModulAyari = { ...ayar, kapali: [...kapali] };
  // Kapatılan modül alt çubuktaysa yerine açık bir modül gelsin.
  if (!acik && yeni.altCubuk?.includes(id)) {
    yeni.altCubuk = altCubukModulleri(yeni);
  }
  return yeni;
}
