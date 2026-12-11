import { expect, it } from 'vitest';
import { bosDurum, type Durum } from './depo';
import { disaridaYe, gunKaydi, gunYaz, yemeyiGeriAl } from './gunluk';
import { stogaEkle, stokFarki, stoktanDus } from './stok';
import { ayristir } from './ayristir';

const GUN = '2026-12-11';
const stoklu = (): Durum => ({ ...bosDurum(), stok: stogaEkle([], ayristir('10 yumurta', GUN)) });
const yumurta = (d: Durum) => (d.stok ?? []).reduce((t, p) => t + p.miktar, 0);

function evdeYe(d: Durum): Durum {
  const { stok } = stoktanDus(
    d.stok ?? [],
    [{ urun: 'yumurta', ad: 'Yumurta', birim: 'adet', miktar: 2 }],
    GUN,
  );
  return gunYaz({ ...d, stok }, GUN, {
    yenen: ['Öğle'],
    dusulen: { Öğle: stokFarki(d.stok ?? [], stok) },
  });
}

it('dışarıda yenen öğün yendi sayılır, stoktan düşmez', () => {
  const d = disaridaYe(stoklu(), GUN, 'Öğle');
  expect(yumurta(d)).toBe(10);
  expect(gunKaydi(d, GUN)).toMatchObject({ yenen: ['Öğle'], disarida: ['Öğle'] });
});

it('evde yenmiş öğün dışarıda diye düzeltilince düşülen geri gelir', () => {
  const evde = evdeYe(stoklu());
  expect(yumurta(evde)).toBe(8);
  const d = disaridaYe(evde, GUN, 'Öğle');
  expect(yumurta(d)).toBe(10);
  expect(gunKaydi(d, GUN).yenen).toEqual(['Öğle']);
  // İkinci kez geri konmaz.
  expect(yumurta(yemeyiGeriAl(d, GUN, 'Öğle'))).toBe(10);
});

it('işaret kalkınca dışarıda bilgisi de kalkar, başka öğüne dokunulmaz', () => {
  let d = disaridaYe(stoklu(), GUN, 'Öğle');
  d = disaridaYe(d, GUN, 'Akşam');
  expect(gunKaydi(yemeyiGeriAl(d, GUN, 'Öğle'), GUN)).toMatchObject({
    yenen: ['Akşam'],
    disarida: ['Akşam'],
  });
});
