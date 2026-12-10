import { useEffect } from 'preact/hooks';
import { YERLER, yerSemasi } from '../lib/katalog';
import { miktarAdimi } from '../lib/ayristir';
import { partiDegistir, yerDegistir, type Parti } from '../lib/stok';
import Cizim from './Cizim';
import MiktarGirdi from './MiktarGirdi';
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
        return (
          <section key={p.id} class="parti">
            <MiktarGirdi
              ad={p.ad}
              miktar={p.miktar}
              birim={p.birim}
              adim={miktarAdimi(p)}
              yap={(miktar) => degis(p, { miktar })}
            />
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
                  onChange={(e) =>
                    degis(p, yerDegistir(p, yerSemasi.parse(e.currentTarget.value), bugun))
                  }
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
