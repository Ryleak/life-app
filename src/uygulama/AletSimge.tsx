import type { Suzgec } from '../lib/ogunYemek';

const CIZGI: Record<Suzgec | 'hepsi', string> = {
  hepsi: 'M3 18h18M5 18a7 7 0 0 1 14 0M12 8v3M12 6.5v.01',
  airfryer:
    'M7 3h10a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM4 11h16M10 15h4M12 15v3M9 7h.01M15 7h.01',
  firin: 'M4 4h16v16H4zM4 9h16M7 12.5h10V17H7zM7.5 6.5h.01M11 6.5h.01M16.5 6.5h.01',
  tava: 'M2.5 11h13a6.5 4.5 0 0 1-13 0zM15.500 11.500H22M6 7.500c0-1.500 1-1.500 1-3M10.500 7.500c0-1.500 1-1.500 1-3',
  ocaksiz: 'M3 12h18a9 9 0 0 1-18 0zM8 12c-2-3 0-6 3-6 0 2 0 4-1 6M13 12c0-3 2-5 5-5 0 2-1 4-2 5',
  hizli: 'M13 2L5 13h6l-1 9 9-12h-6z',
};

/** Pişirme şeklinin çizimi; rengi yazının rengidir. */
export default function AletSimge({ ad }: { ad: Suzgec | 'hepsi' }) {
  return (
    <svg class="alet-simge" viewBox="0 0 24 24" aria-hidden="true">
      <path d={CIZGI[ad]} />
    </svg>
  );
}
