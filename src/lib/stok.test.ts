import { describe, expect, it } from 'vitest';
import { ayristir } from './ayristir';
import { ANAHTAR, yukle } from './depo';
import { grupla, kalanGun, partiDegistir, sayacArtir, sikAlinanlar, stogaEkle } from './stok';

const BUGUN = '2026-12-10';
let n = 0;
const ekle = (stok: ReturnType<typeof stogaEkle>, m: string) =>
  stogaEkle(stok, ayristir(m, BUGUN), () => `p${n++}`);

describe('stok', () => {
  it('aynı tarihli alım birleşir, farklı tarihli ayrı durur', () => {
    let s = ekle([], 'süt 3 gün');
    s = ekle(s, 'süt 3 gün');
    s = ekle(s, 'süt 9 gün');
    expect(s.map((p) => p.miktar)).toEqual([2000, 1000]);
    const [g] = grupla(s);
    expect(g).toMatchObject({ miktar: 3000 });
    expect(g?.enYakin.skt).toBe('2026-12-13');
  });

  it('sorunlu satırı eklemez, verilen listeyi değiştirmez', () => {
    const s = ekle([], 'yumurta');
    expect(ekle(s, 'peynir')).toEqual(s);
    expect(s).toHaveLength(1);
  });

  it('miktarı biten parti silinir', () => {
    const s = ekle([], 'yumurta');
    const id = s[0]?.id ?? '';
    expect(partiDegistir(s, id, { miktar: 4 })[0]).toMatchObject({ miktar: 4, ilk: 10 });
    expect(partiDegistir(s, id, { miktar: 0 })).toEqual([]);
  });

  it('kalan günü hesaplar', () => {
    const [p] = ekle([], 'süt 8.12.2026');
    const [q] = ekle([], 'süt 8 aralık');
    expect(q && kalanGun(q, BUGUN)).toBe(-2);
    expect(p?.skt ?? null).not.toBe('');
  });

  it('sık alınanlar sayıya göre gelir', () => {
    const sayac = sayacArtir({ bal: 1, silinmis: 9 }, ayristir('kefir, kefir, peynir', BUGUN));
    expect(sayac).toEqual({ bal: 1, silinmis: 9, kefir: 2 });
    expect(sikAlinanlar(sayac).slice(0, 3)).toEqual(['kefir', 'bal', 'yumurta']);
  });

  it('stok içeren ve içermeyen kayıt okunur', () => {
    const oku = (d: unknown) =>
      yukle({
        getItem: (k) => (k === ANAHTAR ? JSON.stringify(d) : null),
        setItem: () => undefined,
      });
    expect(oku({ surum: 1 }).stok).toBeUndefined();
    const stok = ekle([], 'süt');
    expect(oku({ surum: 1, stok }).stok).toEqual(stok);
  });
});
