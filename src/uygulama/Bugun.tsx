import { useState } from 'preact/hooks';
import { bugununIsleri, type Is } from '../lib/bugunListe';
import { gunKaydi, gununOgunleri, gunYaz, seciliKalemler, takviyeIsaretle } from '../lib/gunluk';
import { bosMu, ornekDurum } from '../lib/ornek';
import { haftaninGunu, takviyeOku } from '../lib/program';
import type { UygulamaTarifi } from '../lib/oneri';
import { OgunIcerik, ogunMakrosu, tarifListesi, yedim, yemeyiGeriAl } from './Ogunler';
import type { EkranOzellik } from './ortak';
import { antrenmanDurumu } from './Spor';

function Tik({ bitti }: { bitti: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" />
      {bitti && <path d="M7 12.5l3.2 3.2L17 9" />}
    </svg>
  );
}

function Ok({ acik }: { acik: boolean }) {
  return (
    <svg class="ok" viewBox="0 0 24 24" aria-hidden="true">
      <path d={acik ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
    </svg>
  );
}

export default function Bugun(p: EkranOzellik & { site: UygulamaTarifi[] | null }) {
  const { durum, bugun, degistir } = p;
  const [acik, setAcik] = useState<string | null>(null);
  const kayit = gunKaydi(durum, bugun);
  const ogunler = gununOgunleri(durum, haftaninGunu(bugun));
  const zamanlar = takviyeOku(durum.program?.takviye ?? '');
  const spor = antrenmanDurumu(durum, bugun);
  const isler = bugununIsleri(ogunler, zamanlar, spor.toplam > 0);
  const tarifler = tarifListesi(durum, p.site);

  const bittiMi = (x: Is): boolean =>
    x.tur === 'ogun'
      ? (kayit.yenen?.includes(x.ogun.ad) ?? false)
      : x.tur === 'takviye'
        ? (kayit.takviye?.includes(x.zaman.ad) ?? false)
        : spor.biten >= spor.toplam;
  const biten = isler.filter(bittiMi).length;

  const tikla = (x: Is) => {
    const bitti = bittiMi(x);
    if (x.tur === 'ogun') {
      if (bitti) yemeyiGeriAl(p, x.ogun);
      else yedim(p, x.ogun);
    } else if (x.tur === 'takviye') {
      degistir(
        takviyeIsaretle(durum, bugun, x.zaman.ad, x.zaman.icerik),
        bitti ? `${x.zaman.ad}: işaret kalktı.` : `${x.zaman.ad}: alındı.`,
      );
    } else {
      const setler = Object.fromEntries(
        spor.a.hareketler.map((h) => [h.anahtar, bitti ? 0 : h.set]),
      );
      degistir(
        gunYaz(durum, bugun, { setler }),
        bitti ? 'Antrenman işareti kalktı.' : 'Antrenman bitti.',
      );
    }
  };

  const bilgi = (x: Is): { ad: string; alt: string } => {
    if (x.tur === 'ogun') {
      const m = ogunMakrosu(p, x.ogun, seciliKalemler(x.ogun, kayit));
      const yemek = tarifler.find((t) => t.id === kayit.yemek?.[x.ogun.ad]);
      return {
        ad: x.ogun.ad,
        alt: [m.kcal > 0 ? `${m.kcal} kcal` : '', yemek?.ad ?? ''].filter(Boolean).join(' · '),
      };
    }
    if (x.tur === 'takviye') return { ad: x.zaman.ad, alt: x.zaman.icerik.join(', ') };
    return {
      ad: spor.a.ad || 'Antrenman',
      alt: `${spor.biten} / ${spor.toplam} set`,
    };
  };

  if (isler.length === 0)
    return (
      <section class="kutu">
        <h2>Bugün için program yok</h2>
        <p class="soluk">
          Öğün, antrenman ve takviyeni yaz; her gün burada sırayla tik atacağın bir liste çıksın.
        </p>
        <a class="dugme" href="#ayarlar">
          Programı yapıştır
        </a>
        {bosMu(durum) && (
          <button
            type="button"
            class="dugme ikincil"
            onClick={() => degistir({ ...durum, ...ornekDurum(bugun) }, 'Örnek veri yüklendi.')}
          >
            Önce örnekle dene
          </button>
        )}
      </section>
    );

  return (
    <>
      <section class="ilerleme" aria-label="Bugünün ilerlemesi">
        <p>
          <b>
            {biten} / {isler.length}
          </b>{' '}
          tamam
        </p>
        <svg class="cubuk" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true">
          <rect width="100" height="6" rx="3" />
          <rect width={(100 * biten) / isler.length} height="6" rx="3" />
        </svg>
      </section>
      <ol class="isler">
        {isler.map((x) => {
          const bitti = bittiMi(x);
          const { ad, alt } = bilgi(x);
          const ac = acik === x.anahtar;
          return (
            <li key={x.anahtar} class={`is ${bitti ? 'bitti' : ''} ${x.tur}`}>
              <div class="is-satir">
                <button
                  type="button"
                  class="tik"
                  aria-pressed={bitti}
                  aria-label={`${ad}: ${bitti ? 'işareti kaldır' : 'yaptım'}`}
                  onClick={() => tikla(x)}
                >
                  <Tik bitti={bitti} />
                </button>
                <button
                  type="button"
                  class="is-ac"
                  aria-expanded={ac}
                  onClick={() => setAcik(ac ? null : x.anahtar)}
                >
                  <span>
                    <b>{ad}</b>
                    {alt && <small>{alt}</small>}
                  </span>
                  <Ok acik={ac} />
                </button>
              </div>
              {ac && (
                <div class="is-ic">
                  {x.tur === 'ogun' && (
                    <OgunIcerik p={p} o={x.ogun} bugunMu tarifler={tarifler} baslik={false} />
                  )}
                  {x.tur === 'takviye' && (
                    <>
                      <ul class="duz">
                        {x.zaman.icerik.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                      <a class="dugme ikincil" href="#takviye">
                        Takviye rafına git
                      </a>
                    </>
                  )}
                  {x.tur === 'spor' && (
                    <>
                      <ul class="duz">
                        {spor.a.hareketler.map((h) => (
                          <li key={h.anahtar}>
                            {h.adlar.map((a) => a.ad).join(' + ')} · {h.set} set
                          </li>
                        ))}
                      </ul>
                      <a class="dugme ikincil" href="#spor">
                        Setleri işaretle
                      </a>
                    </>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
