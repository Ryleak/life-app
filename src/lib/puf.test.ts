import { describe, expect, it } from 'vitest';
import { hazirlik, pufNoktalari } from './puf';

const t = {
  ad: 'Fırında tavuk',
  ogun: 'ana',
  porsiyon: 2,
  malzemeler: [{ urun: 'tavuk-gogsu' }, { urun: 'brokoli' }],
  adimlar: ['Tavuğu doğra.', '200 derecede pişir.'],
};

describe('püf noktaları', () => {
  it('kısa tarifin hazırlığını, pişme ölçüsünü ve saklamasını verir', () => {
    expect(hazirlik(t).join(' ')).toMatch(/kurula.*Sebzeleri yıka.*Fırını 10 dakika/);
    expect(pufNoktalari(t).join(' ')).toMatch(/74 derece.*2 gün/);
    expect(pufNoktalari({ ...t, porsiyon: 1 }).join(' ')).not.toContain('2 gün');
  });

  it('ayrıntılı tarife dokunmaz', () => {
    const uzun = { ...t, adimlar: ['1', '2', '3', '4', '5'] };
    expect([...hazirlik(uzun), ...pufNoktalari(uzun)]).toEqual([]);
  });
});
