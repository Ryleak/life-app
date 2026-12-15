import { describe, expect, it } from 'vitest';
import { artirabilirMi, gecerliKg, hepsiniYaz, setleriYaz, tekrarYaz } from './antrenman';
import { bosDurum, type Durum } from './depo';
import { gunKaydi } from './gunluk';
import { baslat, duraklat, gecenSaniye, kronometreOku } from './kronometre';
import { sporOku, type Hareket } from './program';
import { oncekiKayit } from './takip';

const BUGUN = '2026-12-15';
const [press, kosu] = sporOku('Incline Press 3x6-10\nYürüyüş 15 dk').hareketler as [
  Hareket,
  Hareket,
];
const gecmis = (): Durum => ({
  ...bosDurum(),
  gunluk: {
    '2026-12-08': {
      kg: { [press.anahtar]: 30 },
      setler: { [press.anahtar]: 3 },
      tekrar: { [press.anahtar]: [10, 9, 8] },
    },
  },
});

describe('antrenman kaydı', () => {
  it('sete dokununca görünen ağırlık ve geçen seferki tekrar bugüne yazılır', () => {
    const k = gunKaydi(setleriYaz(gecmis(), BUGUN, press, 2), BUGUN);
    expect(k.kg).toEqual({ [press.anahtar]: 30 });
    expect(k.tekrar).toEqual({ [press.anahtar]: [10, 9] });
  });

  it('geçmiş yoksa tekrar hedefin altından başlar, düzeltilen korunur', () => {
    let d = setleriYaz(bosDurum(), BUGUN, press, 1);
    expect(gunKaydi(d, BUGUN).tekrar).toEqual({ [press.anahtar]: [6] });
    expect(gunKaydi(d, BUGUN).kg).toEqual({});
    d = setleriYaz(tekrarYaz(d, BUGUN, press, 0, 8), BUGUN, press, 2);
    expect(gunKaydi(d, BUGUN).tekrar).toEqual({ [press.anahtar]: [8, 6] });
  });

  it('yanlış dokunuş geri alınınca kendiliğinden yazılan ağırlık silinir, elle yazılan kalır', () => {
    const geri = setleriYaz(setleriYaz(gecmis(), BUGUN, press, 1), BUGUN, press, 0);
    expect(gunKaydi(geri, BUGUN).kg).toEqual({});
    const elle = { ...gecmis() };
    elle.gunluk = { ...elle.gunluk, [BUGUN]: { kg: { [press.anahtar]: 32.5 } } };
    const d = setleriYaz(setleriYaz(elle, BUGUN, press, 1), BUGUN, press, 0);
    expect(gecerliKg(d, BUGUN, press)).toBe(32.5);
  });

  it('toplu bitirmede ağırlık yazılır, girilmeyen tekrar uydurulmaz', () => {
    const k = gunKaydi(hepsiniYaz(gecmis(), BUGUN, [press, kosu], true), BUGUN);
    expect(k.setler).toEqual({ [press.anahtar]: 3, [kosu.anahtar]: 1 });
    expect(k.kg).toEqual({ [press.anahtar]: 30 });
    expect(k.tekrar).toBeUndefined();
  });

  it('yalnız her set üst sınıra ulaştıysa artırmayı önerir', () => {
    expect(artirabilirMi(press, oncekiKayit(gecmis(), press.anahtar, BUGUN))).toBe(false);
    expect(artirabilirMi(press, { kg: 30, tekrar: [10, 10, 11] })).toBe(true);
    expect(artirabilirMi(press, { kg: 30, tekrar: [10, 10] })).toBe(false);
  });
});

describe('antrenman saati', () => {
  it('başlangıç anından hesaplanır; duraklayınca durur, sürünce eklenir', () => {
    const bos = kronometreOku(null, BUGUN);
    const a = baslat(bos, 1000);
    expect(gecenSaniye(a, 61_000)).toBe(60);
    const b = duraklat(a, 61_000);
    expect(gecenSaniye(b, 900_000)).toBe(60);
    expect(gecenSaniye(baslat(b, 900_000), 905_000)).toBe(65);
  });

  it('kaydı geri okur; başka günün ya da bozuk kaydı saymaz', () => {
    const a = baslat(kronometreOku(null, BUGUN), 1000);
    expect(kronometreOku(JSON.stringify(a), BUGUN)).toEqual(a);
    expect(kronometreOku(JSON.stringify(a), '2026-12-16').baslangic).toBeNull();
    expect(kronometreOku('{bozuk', BUGUN).birikmis).toBe(0);
  });
});
