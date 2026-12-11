import { useState } from 'preact/hooks';
import { GRUPLAR, istememYaz } from '../lib/istemem';
import { yenir } from '../lib/diyet';
import { duzle, urunler } from '../lib/katalog';
import type { UygulamaTarifi } from '../lib/oneri';
import Cizim from './Cizim';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';

const YIYECEK = Object.entries(urunler)
  .filter(([id]) => yenir(id))
  .sort((a, b) => a[1].ad.localeCompare(b[1].ad, 'tr'));

const degis = (l: readonly string[], x: string) =>
  l.includes(x) ? l.filter((y) => y !== x) : [...l, x];

export default function Yemediklerim({
  durum,
  degistir,
  site,
  kapat,
}: EkranOzellik & { site: UygulamaTarifi[] | null; kapat: () => void }) {
  const [gruplar, setGruplar] = useState<readonly string[]>(durum.istemem?.gruplar ?? []);
  const [secili, setSecili] = useState<readonly string[]>(durum.istemem?.urunler ?? []);
  const [metin, setMetin] = useState('');
  const aranan = duzle(metin);
  const gorunen = YIYECEK.filter(([id, u]) =>
    aranan ? duzle([u.ad, ...u.esAd].join(' ')).includes(aranan) : secili.includes(id),
  );
  return (
    <Pencere
      baslik="Yemediklerim"
      kapat={kapat}
      tam
      alt={
        <button
          type="button"
          class="dugme"
          onClick={() => {
            const istemem = { gruplar: [...gruplar], urunler: [...secili] };
            if (degistir(istememYaz(durum, istemem, site ?? []), 'Önerilerin güncellendi.'))
              kapat();
          }}
        >
          Kaydet
        </button>
      }
    >
      <p class="soluk">Seçtiklerin hiçbir yemek önerisinde çıkmaz.</p>
      <div class="cipler">
        {Object.entries(GRUPLAR).map(([id, g]) => (
          <button
            key={id}
            type="button"
            class="cip"
            aria-pressed={gruplar.includes(id)}
            onClick={() => setGruplar((l) => degis(l, id))}
          >
            {g.ad}
          </button>
        ))}
      </div>
      <label class="alan">
        Başka yiyecek ara
        <input
          type="search"
          placeholder="mantar, pırasa, kereviz"
          autocomplete="off"
          value={metin}
          onInput={(e) => setMetin(e.currentTarget.value)}
        />
      </label>
      {aranan && gorunen.length === 0 && <p class="soluk">Böyle bir yiyecek bulunamadı.</p>}
      <div class="karolar">
        {gorunen.map(([id, u]) => (
          <button
            key={id}
            type="button"
            class="karo"
            aria-pressed={secili.includes(id)}
            onClick={() => setSecili((l) => degis(l, id))}
          >
            <Cizim urun={id} />
            <b>{u.ad}</b>
          </button>
        ))}
      </div>
      <p class="soluk">
        Alerjin ya da çölyak hastalığın varsa yalnız buna güvenme; paketin etiketini oku.
      </p>
    </Pencere>
  );
}
