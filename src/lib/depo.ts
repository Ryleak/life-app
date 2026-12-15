import { z } from 'zod';
import { diyetSemasi, ozelBesinSemasi } from './diyet';
import { yemekSemasi } from './bunuYap';
import { istememSemasi } from './istemem';
import { olcumlerSemasi } from './gelisim';
import { sepetSemasi } from './alisveris';
import { gunKaydiSemasi } from './gunluk';
import { hatirlaticiSemasi } from './hatirlatici';
import { modulAyariSemasi } from './modul';
import { kendiTarifSemasi } from './oneri';
import { programSemasi } from './program';
import { rutinSemasi } from './rutin';
import { partiSemasi } from './stok';
import { suAyariSemasi } from './takip';
import { doktorSorusuSemasi, tahlillerSemasi } from './tahlil';
import { takviyeBirimSemasi } from './takviye';

// ryleak.github.io altındaki bütün siteler aynı localStorage'ı paylaşır; önek karışmayı önler.
export const ANAHTAR = 'life-app:durum';
export const BOZUK_ANAHTAR = 'life-app:bozuk';
export const SURUM = 1;

// looseObject: eski sürüm, tanımadığı alanı silmez.
const durumSemasi = z.looseObject({
  surum: z.literal(SURUM),
  stok: z.array(partiSemasi).optional(),
  /** Örnek veriyle geziliyor; temizlenince ya da sahiplenilince kalkar. */
  ornek: z.boolean().optional(),
  /** Ürün kaç kez eklendi; sık alınanları sıralar. */
  sayac: z.record(z.string(), z.number()).optional(),
  program: programSemasi.optional(),
  /** Tarih → o gün yapılanlar. */
  gunluk: z.record(z.string(), gunKaydiSemasi).optional(),
  /** Takviye → elde kalan miktar (birimi takviyeBirim). */
  takviyeStok: z.record(z.string(), z.number()).optional(),
  /** Takviye → bir kutudaki miktar. */
  takviyeKutu: z.record(z.string(), z.number()).optional(),
  /** Takviye → hap (adet), toz (g) ya da sıvı (ml); yoksa programdan anlaşılır. */
  takviyeBirim: z.record(z.string(), takviyeBirimSemasi).optional(),
  /** Takviye → bir alımda alınan miktar; yoksa programdan, o da yoksa 1. */
  takviyeAlim: z.record(z.string(), z.number()).optional(),
  sepet: sepetSemasi.optional(),
  favoriler: z.array(z.string()).optional(),
  diyet: diyetSemasi.optional(),
  /** Paketten yazılan besin değerleri. */
  besin: ozelBesinSemasi.optional(),
  /** Tarih → vücut ölçüleri. */
  olcumler: olcumlerSemasi.optional(),
  yemek: yemekSemasi.optional(),
  /** Yenmeyenler; önerilere girmez. */
  istemem: istememSemasi.optional(),
  favoriUrunler: z.array(z.string()).optional(),
  /** Kullanıcının kendi tarifleri. */
  tarifler: z.array(kendiTarifSemasi).optional(),
  /** Takvim hatırlatıcılarının saatleri. */
  hatirlatici: hatirlaticiSemasi.optional(),
  /** Bardak boyu ve günlük su hedefi. */
  su: suAyariSemasi.optional(),
  /** Ev ve kişisel bakım rutinleri. */
  rutinler: z.array(rutinSemasi).optional(),
  /** Alt çubuk kısayolları ve gizlenen modüller. */
  moduller: modulAyariSemasi.optional(),
  /** Tarih → tahlil kimliği → sonuç; yalnız cihazda durur. */
  tahliller: tahlillerSemasi.optional(),
  /** Doktora sorulacaklar ve cevapları. */
  doktorSorulari: z.array(doktorSorusuSemasi).optional(),
});
export type Durum = z.infer<typeof durumSemasi>;
type Depolama = Pick<Storage, 'getItem' | 'setItem'>;

export const bosDurum = (): Durum => ({ surum: SURUM });

function coz(metin: string): Durum | null {
  try {
    const sonuc = durumSemasi.safeParse(JSON.parse(metin));
    return sonuc.success ? sonuc.data : null;
  } catch {
    return null;
  }
}

/** Okunamayan kayıt silinmez; kurtarılabilsin diye ayrı anahtara alınır. */
export function yukle(depolama: Depolama): Durum {
  const ham = depolama.getItem(ANAHTAR);
  if (ham === null) return bosDurum();
  const durum = coz(ham);
  if (durum) return durum;
  depolama.setItem(BOZUK_ANAHTAR, ham);
  return bosDurum();
}

export function kaydet(durum: Durum, depolama: Depolama): void {
  depolama.setItem(ANAHTAR, JSON.stringify(durum));
}

export const disaAktar = (durum: Durum): string => JSON.stringify(durum, null, 2);

export function iceAktar(metin: string): Durum {
  const durum = coz(metin);
  if (!durum) throw new Error('Bu dosya bir Edendia yedeği değil. Verine dokunulmadı.');
  return durum;
}
