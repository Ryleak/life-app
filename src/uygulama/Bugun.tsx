import { miktarYaz } from '../lib/katalog';
import { kalanGun, type Parti } from '../lib/stok';
import Cizim from './Cizim';
import SktEtiket, { YAKIN_GUN } from './SktEtiket';

export default function Bugun({
  stok,
  bugun,
  sec,
}: {
  stok: Parti[];
  bugun: string;
  sec: (idler: string[]) => void;
}) {
  const tarihli = stok
    .map((p) => ({ p, n: kalanGun(p, bugun) }))
    .flatMap(({ p, n }) => (n === null ? [] : [{ p, n }]))
    .sort((a, b) => a.n - b.n);
  const gecen = tarihli.filter((x) => x.n < 0);
  const yakin = tarihli.filter((x) => x.n >= 0 && x.n <= YAKIN_GUN);

  const liste = (l: typeof tarihli) => (
    <ul class="liste">
      {l.map(({ p }) => (
        <li key={p.id}>
          <button type="button" class="satir" onClick={() => sec([p.id])}>
            <Cizim urun={p.urun} oran={p.miktar / p.ilk} />
            <span>
              <b>{p.ad}</b>
              <small>{miktarYaz(p.miktar, p.birim)}</small>
            </span>
            <SktEtiket parti={p} bugun={bugun} />
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      {gecen.length > 0 && (
        <section class="kutu">
          <h2>Tarihi geçenler</h2>
          <p class="kotu">Tüketmeden önce pakete bak. ~ işaretliler tahmindir.</p>
          {liste(gecen)}
        </section>
      )}
      <section class="kutu">
        <h2>Tarihi yaklaşanlar</h2>
        {yakin.length > 0 ? (
          liste(yakin)
        ) : (
          <p class="soluk">
            {stok.length === 0
              ? 'Mutfağın boş. "Ürün ekle"ye dokunup evdekileri yaz.'
              : 'Önümüzdeki üç günde tarihi dolan ürün yok.'}
          </p>
        )}
      </section>
    </>
  );
}
