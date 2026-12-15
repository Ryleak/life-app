import { describe, expect, it } from 'vitest';
import { acKapa, hatirlaticilar, hatirlaticiTakvimi, saatYaz, varsayilanSaat } from './hatirlatici';
import type { Program } from './program';

const ogun = 'Öğün 1:\n2 yumurta\nÖğün 2:\n150 g tavuk göğsü';
const program: Program = {
  ogun: { '1': ogun, '3': ogun, '5': ogun },
  takviye: 'Sabah: D vitamini, Omega 3\nAkşam yemeğinden sonra: Magnezyum',
};
const BUGUN = '2026-12-11'; // cuma

describe('hatırlatıcılar', () => {
  it('günün akışından makul saat önerir', () => {
    expect(varsayilanSaat(8)).toBe('07:30');
    expect(varsayilanSaat(80)).toBe('19:15');
    expect(varsayilanSaat(99)).toBe('22:30');
  });

  it('takviye her gün, öğün yalnız yazıldığı günler; saate göre sıralı', () => {
    const l = hatirlaticilar(program);
    expect(l.map((h) => [h.baslik, h.gunler.length])).toEqual([
      ['Takviye: Sabah', 7],
      ['Öğün 1', 3],
      ['Öğün 2', 3],
      ['Takviye: Akşam yemeğinden sonra', 7],
    ]);
    expect(l[0]?.aciklama).toBe('D vitamini, Omega 3');
  });

  it('kullanıcının saatini ve kapattığını tutar', () => {
    let ayar = saatYaz(undefined, 'takviye:Sabah', '09:15');
    ayar = acKapa(ayar, 'ogun:Öğün 2', false);
    const l = hatirlaticilar(program, ayar);
    expect(l.find((h) => h.anahtar === 'takviye:Sabah')?.saat).toBe('09:15');
    expect(l.find((h) => h.anahtar === 'ogun:Öğün 2')?.acik).toBe(false);
    expect(acKapa(ayar, 'ogun:Öğün 2', true).kapali).toEqual([]);
  });

  it('haftalık tekrarlayan, vaktinde uyaran takvim yazar', () => {
    const ics = hatirlaticiTakvimi(
      hatirlaticilar(program, acKapa({}, 'ogun:Öğün 2', false)),
      BUGUN,
    );
    expect(ics).not.toBeNull();
    const t = ics ?? '';
    expect(t.match(/BEGIN:VEVENT/g)).toHaveLength(3);
    expect(t).toContain('RRULE:FREQ=DAILY');
    expect(t).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR');
    // Öğün 1 bugün (cuma) var: ilk tarih bugün.
    expect(t).toMatch(/DTSTART:20261211T\d{4}00\r\nDURATION:PT15M\r\nRRULE:FREQ=WEEKLY/);
    expect(t).toContain('TRIGGER:PT0M');
    expect(t).not.toContain('Öğün 2');
    expect(t.split('\r\n').every((s) => new TextEncoder().encode(s).length <= 75)).toBe(true);
  });

  it('hiçbiri açık değilse takvim yok', () => {
    expect(hatirlaticiTakvimi([], BUGUN)).toBeNull();
  });

  it('yazılı saati ve idman gününü kullanır', () => {
    const l = hatirlaticilar({
      ogun: { '1': ogun, '2': ogun },
      spor: { '1': 'Squat 3x10' },
      takviye: 'Öğün 1 (08:30): D3\nGece (22:50, idman günü): Whey',
    });
    expect(l.map((h) => [h.baslik, h.saat, h.gunler.length])).toEqual([
      ['Takviye: Öğün 1', '08:30', 7],
      ['Öğün 1', '08:30', 2],
      ['Öğün 2', '20:00', 2],
      ['Antrenman', '21:30', 1],
      ['Takviye: Gece', '22:50', 1],
    ]);
  });
});
