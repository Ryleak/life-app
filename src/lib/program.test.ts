import { describe, expect, it } from 'vitest';
import { bosDurum } from './depo';
import { eksikler, gunYaz, seciliKalemler, sonKg, takviyeIsaretle } from './gunluk';
import {
  gunlerOku,
  ogunOku,
  programMetni,
  programYapistir,
  sporOku,
  takviyeAdi,
  takviyeOku,
  yukariAl,
} from './program';
import { stogaEkle, stoktanDus } from './stok';
import { ayristir } from './ayristir';

const BUGUN = '2026-12-10';

describe('öğün', () => {
  it('başlık, seçenek ve makro okur', () => {
    const [a, b] = ogunOku(
      'Öğün 1 (500 kcal, 30 g protein, 45 g karb, 20 g yağ): 2 yumurta, 50 g lor\nÖğün 2:\n150 g tavuk / hindi\n- 5 g zeytinyağı',
    );
    expect(a).toMatchObject({
      ad: 'Öğün 1',
      makro: { kcal: 500, protein: 30, karb: 45, yag: 20 },
    });
    expect(a?.satirlar.map((s) => [s[0]?.urun, s[0]?.miktar])).toEqual([
      ['yumurta', 2],
      ['lor', 50],
    ]);
    expect(b?.satirlar[0]?.map((k) => [k.urun, k.miktar])).toEqual([
      ['tavuk-gogsu', 150],
      ['hindi-gogsu', 150],
    ]);
  });

  it('başlıksız metin tek öğündür, aynı ad ayrışır', () => {
    expect(ogunOku('2 yumurta')[0]?.ad).toBe('Öğün 1');
    expect(ogunOku('Ara öğün: elma\nAra öğün: muz').map((o) => o.ad)).toEqual([
      'Ara öğün',
      'Ara öğün 2',
    ]);
    expect(ogunOku('')).toEqual([]);
  });

  it('miktar yazılmadıysa uydurmaz, mutfak ölçüsünü grama çevirir', () => {
    const k = (m: string) => ogunOku(m)[0]?.satirlar[0]?.[0];
    expect(k('yeşillik')).toMatchObject({ urun: 'yesillik', miktar: null });
    expect(k('1 yemek kaşığı zeytinyağı')).toMatchObject({ urun: 'zeytinyagi', miktar: 10 });
    expect(k('150 g tavuk göğsü (ızgara)')).toMatchObject({ urun: 'tavuk-gogsu', miktar: 150 });
    expect(k('150 g ızgara tavuk göğsü')?.adaylar[0]).toBe('tavuk-gogsu');
  });

  it('yenen, seçilen seçeneğe göre stoktan düşer; tarihi geçen sayılmaz', () => {
    const o = ogunOku('Öğle: 150 g tavuk / hindi, 100 g yoğurt, tuz')[0];
    if (!o) throw new Error();
    const kalemler = seciliKalemler(o, { secim: { 'Öğle|0': 1 } });
    expect(kalemler.map((k) => k.urun)).toEqual(['hindi-gogsu', 'yogurt', 'tuz']);
    let n = 0;
    const stok = stogaEkle(
      [],
      ayristir('100 g hindi 1 gün, 100 g hindi 5 gün, 500 g yoğurt 5 aralık', BUGUN),
      () => `p${n++}`,
    );
    expect(eksikler(stok, kalemler, BUGUN).map((k) => k.urun)).toEqual(['yogurt']);
    const s = stoktanDus(
      stok,
      kalemler.flatMap((k) => (k.miktar === null ? [] : [{ ...k, miktar: k.miktar }])),
      BUGUN,
    );
    expect(s.eksik.map((k) => k.ad)).toEqual(['Yoğurt']);
    expect(s.stok.map((p) => [p.id, p.miktar])).toEqual([
      ['p1', 50],
      ['p2', 500],
    ]);
  });
});

describe('spor', () => {
  it.each([
    ['Leg extension 3x12 60 sn 30 kg', ['Leg extension', '12 tekrar', 3, 60, 30]],
    ['Leg extension 3 x 12, 90 sn dinlenme, 22,5 kg', ['Leg extension', '12 tekrar', 3, 90, 22.5]],
    ['Wall sit 3x30 sn, 30 sn dinlenme', ['Wall sit', '30 sn', 3, 30, null]],
    ['Tempolu yürüyüş 45 dk', ['Tempolu yürüyüş', '45 dk', 1, 0, null]],
    ['Pull up 2 set yapabildiğin kadar', ['Pull up', 'yapabildiğin kadar', 2, 60, null]],
    ['1. Barbell row 4x8-10', ['Barbell row', '8-10 tekrar', 4, 60, null]],
  ])('%s', (metin, beklenen) => {
    const h = sporOku(metin).hareketler;
    expect(h).toHaveLength(1);
    const x = h[0];
    expect([x?.adlar[0]?.ad, x?.adlar[0]?.hedef, x?.set, x?.dinlenme, x?.kg]).toEqual(beklenen);
  });

  it('başlık, süperset ve alt satırları okur', () => {
    const a = sporOku(
      'Bacak:\nLunge\n3 set 10 tekrar\n60 sn dinlenme\nPlank 60 sn + Crunch 15 tekrar 2 tur 30 sn dinlenme\nLunge 10 tekrar',
    );
    expect(a.ad).toBe('Bacak');
    expect(a.hareketler.map((h) => [h.anahtar, h.set, h.dinlenme])).toEqual([
      ['lunge', 3, 60],
      ['plank crunch', 2, 30],
      ['lunge 2', 1, 0],
    ]);
  });

  it('sıra değişince hareketler aynı kalır', () => {
    const m = 'Bacak:\nLunge 3x10 12,5 kg\nPlank 60 sn + Crunch 15 tekrar 2 tur 30 sn dinlenme';
    const y = sporOku(yukariAl(m, 1));
    expect(y.ad).toBe('Bacak');
    expect(y.hareketler).toEqual([...sporOku(m).hareketler].reverse());
  });

  it('son ağırlığı hatırlar', () => {
    let d = gunYaz(bosDurum(), '2026-12-01', { kg: { lunge: 10 } });
    d = gunYaz(d, '2026-12-08', { kg: { lunge: 12.5 } });
    expect(sonKg(d, 'lunge', BUGUN)).toBe(12.5);
    expect(sonKg(d, 'lunge', '2026-12-05')).toBe(10);
    expect(sonKg(d, 'squat', BUGUN)).toBeNull();
  });
});

describe('takviye', () => {
  it('zamanları ve adı okur', () => {
    expect(takviyeOku('Sabah: vitamin C 1 tablet, kolajen 5 g\nYatmadan önce: Magnezyum')).toEqual([
      { ad: 'Sabah', icerik: ['vitamin C 1 tablet', 'kolajen 5 g'] },
      { ad: 'Yatmadan önce', icerik: ['Magnezyum'] },
    ]);
    expect(takviyeAdi('Demir 20 mg')).toBe('Demir');
    expect(takviyeAdi('D3')).toBe('D3');
  });

  it('işaretlemek bir doz düşer, geri almak geri koyar', () => {
    const d = { ...bosDurum(), takviyeStok: { magnezyum: 5 } };
    const a = takviyeIsaretle(d, BUGUN, 'Gece', ['Magnezyum 1 kapsül', 'Çinko']);
    expect(a.takviyeStok).toEqual({ magnezyum: 4 });
    expect(takviyeIsaretle(a, BUGUN, 'Gece', ['Magnezyum 1 kapsül', 'Çinko']).takviyeStok).toEqual({
      magnezyum: 5,
    });
  });
});

describe('bütün programı yapıştırma', () => {
  it('gün aralığını anlar', () => {
    expect(gunlerOku('Pazartesi-Çarşamba, cumartesi')).toEqual([1, 2, 3, 6]);
    expect(gunlerOku('cuma-pazar')).toEqual([5, 6, 0]);
    expect(gunlerOku('hafta içi')).toEqual([1, 2, 3, 4, 5]);
    expect(gunlerOku('dün')).toBeNull();
  });

  it('yalnız yazılan günü değiştirir', () => {
    const { program, sorun } = programYapistir(
      '# Öğün Salı\nÖğün 1: 2 yumurta\n\n# Antrenman çar, cmt\nKardiyo:\nPlank 60 sn\n# Takviye\nSabah: D3',
      { ogun: { 1: 'eski' }, takviye: 'eski' },
    );
    expect(sorun).toBeNull();
    expect(program.ogun).toEqual({ 1: 'eski', 2: 'Öğün 1: 2 yumurta' });
    expect(Object.keys(program.spor ?? {})).toEqual(['3', '6']);
    expect(program.takviye).toBe('Sabah: D3');
  });

  it.each(['2 yumurta', '# Hava durumu', '# Spor dün\nPlank'])('anlamazsa dokunmaz: %s', (m) => {
    const eski = { takviye: 'eski' };
    const s = programYapistir(m, eski);
    expect(s.sorun).not.toBeNull();
    expect(s.program).toBe(eski);
  });
});

describe('program metni', () => {
  it('kayıtlı programı yapıştırılabilir metne geri çevirir', () => {
    const yazi =
      '# Öğün pazartesi-cumartesi\nKahvaltı: 2 yumurta\n\n# Öğün pazar\nKahvaltı: menemen\n\n# Spor salı, cuma\nBacak:\nLunge 3x10\n\n# Takviye\nSabah: D3';
    const { program } = programYapistir(yazi, {});
    const metin = programMetni(program);
    expect(metin).toBe(yazi);
    expect(programYapistir(metin, {}).program).toEqual(program);
  });
  it('boş programda boş metin verir', () => {
    expect(programMetni({})).toBe('');
  });
});
