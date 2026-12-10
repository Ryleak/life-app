import { describe, expect, it } from 'vitest';
import { ayristir } from './ayristir';
import { bosDurum } from './depo';
import { bulutaYaz, buluttanOku, BulutYeniHatasi } from './gist';
import { bosMu, ornekDurum } from './ornek';
import { sifreCoz, sifrele } from './sifrele';
import { stogaEkle } from './stok';
import { sktTakvimi } from './takvim';

const BUGUN = '2026-12-10';

describe('şifreleme', () => {
  it('parolayla geri açılır, yanlış parolayla açılmaz', async () => {
    const zarf = await sifrele('gizli ğüşıöç', 'uzun bir parola');
    expect(zarf).not.toContain('gizli');
    expect(await sifreCoz(zarf, 'uzun bir parola')).toBe('gizli ğüşıöç');
    await expect(sifreCoz(zarf, 'baska')).rejects.toThrow('Parola yanlış');
    await expect(sifreCoz('{}', 'x')).rejects.toThrow('okunamadı');
  });
});

/** Bellekte duran sahte Gist sunucusu. */
function sahteGithub() {
  let gist: { id: string; updated_at: string; files: Record<string, unknown> } | null = null;
  let n = 0;
  const getir = ((adres: string, s: RequestInit = {}) => {
    if (s.method) {
      const govde = JSON.parse(s.body as string) as { files: Record<string, unknown> };
      gist = { id: 'g1', updated_at: `t${++n}`, files: govde.files };
      return Promise.resolve(Response.json(gist));
    }
    if (adres.includes('?')) return Promise.resolve(Response.json(gist ? [gist] : []));
    return Promise.resolve(gist ? Response.json(gist) : new Response('', { status: 404 }));
  }) as typeof fetch;
  return getir;
}

describe('bulut yedeği', () => {
  it('yazar, başka cihazdan bulur, habersiz ezmez', async () => {
    const getir = sahteGithub();
    await expect(buluttanOku({ anahtar: 'a' }, getir)).rejects.toThrow('bulunamadı');
    const bir = await bulutaYaz({ anahtar: 'a' }, 'x1', false, getir);
    expect(bir).toEqual({ anahtar: 'a', id: 'g1', surum: 't1' });

    await expect(bulutaYaz({ anahtar: 'a' }, 'x2', false, getir)).rejects.toThrow(BulutYeniHatasi);
    const iki = await buluttanOku({ anahtar: 'a' }, getir);
    expect(iki.sifreli).toBe('x1');
    await bulutaYaz(iki.ayar, 'x2', false, getir);
    await expect(bulutaYaz(bir, 'x3', false, getir)).rejects.toThrow(BulutYeniHatasi);
    await bulutaYaz(bir, 'x3', true, getir);
    expect((await buluttanOku(bir, getir)).sifreli).toBe('x3');
  });

  it('geçersiz anahtarı söyler', async () => {
    const getir = (() =>
      Promise.resolve(new Response('', { status: 401 }))) as unknown as typeof fetch;
    await expect(buluttanOku({ anahtar: 'a' }, getir)).rejects.toThrow('anahtarı geçersiz');
  });
});

describe('takvim', () => {
  it('geçmemiş tarihleri yazar', () => {
    const stok = stogaEkle([], ayristir('süt 3 gün', BUGUN), () => 's1');
    const ics = sktTakvimi(stok, BUGUN) ?? '';
    expect(ics).toContain('DTSTART;VALUE=DATE:20261213\r\nDTEND;VALUE=DATE:20261214');
    expect(ics).toContain('SUMMARY:Süt son gün\r\n');
    expect(sktTakvimi(stok, '2026-12-14')).toBeNull();
  });
});

describe('örnek', () => {
  it('her satırı katalogda tanınır', () => {
    expect(bosMu(bosDurum())).toBe(true);
    const d = ornekDurum(BUGUN);
    expect(bosMu(d)).toBe(false);
    expect(d.stok).toHaveLength(13);
    expect(d.stok?.filter((p) => p.urun === null)).toEqual([]);
  });
});
