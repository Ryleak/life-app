import { kalanGun, type Parti } from '../lib/stok';

/** Bu kadar gün ya da daha azı kalan ürün "yaklaşan" sayılır. */
export const YAKIN_GUN = 3;

export default function SktEtiket({ parti, bugun }: { parti: Parti; bugun: string }) {
  const n = kalanGun(parti, bugun);
  if (n === null) return null;
  const sure = n > 60 ? `${Math.round(n / 30)} ay` : `${n} gün`;
  const metin = n < 0 ? `${-n} gün geçti` : n === 0 ? 'Son gün' : sure;
  const sinif = n < 0 ? 'gecti' : n <= YAKIN_GUN ? 'yakin' : 'iyi';
  return (
    <span class={`skt ${sinif}`} title={parti.sktTahmini ? 'Tahmini tarih' : undefined}>
      {parti.sktTahmini ? `~${metin}` : metin}
    </span>
  );
}
