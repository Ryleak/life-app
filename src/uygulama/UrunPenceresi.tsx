import { useEffect } from 'preact/hooks';
import { miktarYaz, YERLER, yerSemasi } from '../lib/katalog';
import { partiDegistir, type Parti } from '../lib/stok';
import Cizim from './Cizim';
import Pencere from './Pencere';
import SktEtiket from './SktEtiket';

export default function UrunPenceresi({
  partiler,
  stok,
  bugun,
  yaz,
  kapat,
}: {
  partiler: Parti[];
  stok: Parti[];
  bugun: string;
  yaz: (yeni: Parti[], metin?: string) => boolean;
  kapat: () => void;
}) {
  const ilk = partiler[0];
  useEffect(() => {
    if (!ilk) kapat();
  }, [ilk, kapat]);
  if (!ilk) return null;

  const degis = (p: Parti, yeni: Partial<Parti>) => {
    const bitti = yeni.miktar !== undefined && yeni.miktar <= 0;
    yaz(partiDegistir(stok, p.id, yeni), bitti ? `${p.ad} bitti.` : undefined);
  };

  return (
    <Pencere baslik={ilk.ad} kapat={kapat}>
      <div class="resim">
        <Cizim urun={ilk.urun} oran={ilk.miktar / ilk.ilk} />
      </div>
      {partiler.map((p) => {
        const adim = p.birim === 'adet' ? 1 : p.miktar > 1000 ? 250 : 100;
        return (
          <section key={p.id} class="parti">
            <div class="adim">
              <button
                type="button"
                aria-label="Azalt"
                onClick={() => degis(p, { miktar: Math.max(0, p.miktar - adim) })}
              >
                −
              </button>
              <b>{miktarYaz(p.miktar, p.birim)}</b>
              <button
                type="button"
                aria-label="Artır"
                onClick={() => degis(p, { miktar: p.miktar + adim })}
              >
                +
              </button>
            </div>
            <div class="ikili">
              <label class="alan">
                Son kullanma
                <input
                  type="date"
                  value={p.skt ?? ''}
                  onChange={(e) =>
                    degis(p, { skt: e.currentTarget.value || null, sktTahmini: false })
                  }
                />
              </label>
              <label class="alan">
                Yeri
                <select
                  value={p.yer}
                  onChange={(e) => degis(p, { yer: yerSemasi.parse(e.currentTarget.value) })}
                >
                  {Object.entries(YERLER).map(([k, ad]) => (
                    <option key={k} value={k}>
                      {ad}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div class="parti-alt">
              <SktEtiket parti={p} bugun={bugun} />
              <button type="button" class="kucuk-dugme" onClick={() => degis(p, { miktar: 0 })}>
                Bitti
              </button>
            </div>
          </section>
        );
      })}
    </Pencere>
  );
}
