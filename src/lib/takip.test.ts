import { describe, expect, it } from 'vitest';
import { bosDurum, type Durum } from './depo';
import { haftaOzeti } from './gelisim';
import { disaridaYe, gunKaydi, yemeyiGeriAl } from './gunluk';
import {
  disaridaElle,
  disaridaTahmini,
  icilenSu,
  oncekiKayit,
  suEkle,
  suHedefi,
  suYaz,
  VARSAYILAN_SU,
  yenenToplam,
} from './takip';

const BUGUN = '2026-12-12'; // cumartesi, haftanın 6. günü

describe('su', () => {
  it('hedef: elle yazılan, yoksa son kilodan, o da yoksa 2,5 L', () => {
    expect(suHedefi(bosDurum())).toBe(VARSAYILAN_SU);
    const kilolu: Durum = { ...bosDurum(), olcumler: { '2026-12-01': { kilo: 80 } } };
    expect(suHedefi(kilolu)).toBe(2750);
    expect(suHedefi({ ...kilolu, su: { hedef: 3000 } })).toBe(3000);
  });

  it('bardak ekler, geri alınca sıfırın altına inmez', () => {
    let d = suEkle(bosDurum(), BUGUN, 250);
    d = suEkle(d, BUGUN, 250);
    expect(icilenSu(d, BUGUN)).toBe(500);
    expect(icilenSu(suEkle(d, BUGUN, -1000), BUGUN)).toBe(0);
    expect(icilenSu(d, '2026-12-11')).toBe(0);
  });

  it('litreyi okunur yazar', () => {
    expect(suYaz(750)).toBe('750 ml');
    expect(suYaz(1250)).toBe('1,25 L');
    expect(suYaz(2000)).toBe('2 L');
  });

  it('haftalık ortalama yalnız su yazılan günlerden', () => {
    const d: Durum = {
      ...bosDurum(),
      gunluk: { '2026-12-07': { su: 2000 }, '2026-12-08': { su: 3000 }, '2026-12-09': {} },
    };
    expect(haftaOzeti(d, '2026-12-07').su).toBe(2500);
    expect(haftaOzeti(bosDurum(), '2026-12-07').su).toBe(0);
  });
});

describe('yenen toplam', () => {
  it('yalnız yenen öğünleri toplar', () => {
    const d: Durum = {
      ...bosDurum(),
      program: {
        ogun: {
          '6': 'Kahvaltı (400 kcal, 30 g protein):\n3 yumurta\nÖğle (600 kcal, 50 g protein):\n200 g tavuk göğsü',
        },
      },
      gunluk: { [BUGUN]: { yenen: ['Kahvaltı'] } },
    };
    expect(yenenToplam(d, BUGUN)).toMatchObject({ kcal: 400, protein: 30 });
    expect(yenenToplam(bosDurum(), BUGUN).kcal).toBe(0);
  });
});

describe('önceki kayıt', () => {
  it('bugünden önceki son ağırlığı verir; sıfırı ve bugünü saymaz', () => {
    const d: Durum = {
      ...bosDurum(),
      gunluk: {
        '2026-12-01': { kg: { squat: 40 }, setler: { squat: 3 } },
        '2026-12-05': { kg: { squat: 45 }, setler: { squat: 2 } },
        '2026-12-08': { kg: { squat: 0 } },
        [BUGUN]: { kg: { squat: 50 } },
      },
    };
    expect(oncekiKayit(d, 'squat', BUGUN)).toEqual({
      tarih: '2026-12-05',
      kg: 45,
      set: 2,
      tekrar: [],
    });
    expect(oncekiKayit(d, 'bench', BUGUN)).toBeNull();
  });
});

describe('dışarıda yenen', () => {
  const program = {
    ogun: { '6': 'Öğle (600 kcal, 50 g protein):\n200 g tavuk göğsü' },
  };
  const temel = (): Durum => ({ ...bosDurum(), program });

  it('tahmin programdakinden oranlanır ve toplamı yaklaşık yapar', () => {
    const m = disaridaTahmini({ kcal: 600, protein: 50, karb: 40, yag: 20 }, 'agir');
    expect(m).toMatchObject({ kcal: 840, protein: 70, tahmin: true });
    const d = disaridaYe(temel(), BUGUN, 'Öğle', m);
    expect(yenenToplam(d, BUGUN)).toMatchObject({ kcal: 840, protein: 70, yaklasik: true });
  });

  it('elle yazılan aynen sayılır, yaklaşık değildir', () => {
    const d = disaridaYe(temel(), BUGUN, 'Öğle', disaridaElle(950, 42));
    expect(yenenToplam(d, BUGUN)).toMatchObject({ kcal: 950, protein: 42, yaklasik: false });
  });

  it('değer yazılmamışsa programdaki sayılır, yaklaşıktır; geri alınca silinir', () => {
    const d = disaridaYe(temel(), BUGUN, 'Öğle');
    expect(yenenToplam(d, BUGUN)).toMatchObject({ kcal: 600, yaklasik: true });
    const e = disaridaYe(temel(), BUGUN, 'Öğle', disaridaElle(950, 42));
    const geri = yemeyiGeriAl(e, BUGUN, 'Öğle');
    expect(gunKaydi(geri, BUGUN).disaridaMakro).toEqual({});
    expect(yenenToplam(geri, BUGUN)).toMatchObject({ kcal: 0, yaklasik: false });
  });
});
