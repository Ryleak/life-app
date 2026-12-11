import type { Parti } from './stok';
import { gunEkle } from './tarih';

export const kacir = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
const duz = (tarih: string) => tarih.replaceAll('-', '');

/** iCalendar satırı en çok 75 bayt olur; harf ortasından bölünmez. */
export function katla(satir: string): string {
  let sonuc = '';
  let boy = 0;
  for (const h of satir) {
    const n = new TextEncoder().encode(h).length;
    if (boy + n > 74) {
      sonuc += '\r\n ';
      boy = 1;
    }
    sonuc += h;
    boy += n;
  }
  return sonuc;
}

/** Tarihi geçmemiş ürünler; bir gün önce sabah hatırlatır. */
export function sktTakvimi(stok: Parti[], bugun: string): string | null {
  const l = stok.filter((p) => p.skt !== null && p.skt >= bugun);
  if (l.length === 0) return null;
  const damga = `${duz(bugun)}T000000Z`;
  const satirlar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//life-app//TR',
    ...l.flatMap((p) => {
      const skt = p.skt ?? bugun;
      return [
        'BEGIN:VEVENT',
        `UID:${p.id}@life-app`,
        `DTSTAMP:${damga}`,
        `DTSTART;VALUE=DATE:${duz(skt)}`,
        `DTEND;VALUE=DATE:${duz(gunEkle(skt, 1))}`,
        `SUMMARY:${kacir(`${p.ad} son gün${p.sktTahmini ? ' (tahmini)' : ''}`)}`,
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${kacir(p.ad)}`,
        'TRIGGER:-PT15H',
        'END:VALARM',
        'END:VEVENT',
      ];
    }),
    'END:VCALENDAR',
  ];
  return satirlar.map(katla).join('\r\n') + '\r\n';
}
