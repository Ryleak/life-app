import { useState } from 'preact/hooks';
import {
  eksikler,
  gununOgunleri,
  gunKaydi,
  gunYaz,
  secimAnahtari,
  seciliKalemler,
} from '../lib/gunluk';
import { miktarYaz } from '../lib/katalog';
import { GUN_KISA, HAFTA, haftaninGunu, type Makro, type Ogun } from '../lib/program';
import { stogaGeriKoy, stokFarki, stoktanDus } from '../lib/stok';
import Cizim from './Cizim';
import type { EkranOzellik } from './ortak';
import ProgramDuzenle from './ProgramDuzenle';
import Tabak from './Tabak';

export function GunSec({
  secili,
  bugunku,
  sec,
}: {
  secili: number;
  bugunku: number;
  sec: (g: number) => void;
}) {
  return (
    <div class="gunler">
      {HAFTA.map((g) => (
        <button key={g} type="button" aria-pressed={g === secili} onClick={() => sec(g)}>
          {GUN_KISA[g]}
          {g === bugunku && <i />}
        </button>
      ))}
    </div>
  );
}

/** Öğünü yenmiş işaretler, malzemesini stoktan düşer. */
export function yedim({ durum, bugun, degistir }: EkranOzellik, o: Ogun) {
  const kayit = gunKaydi(durum, bugun);
  const yenen = seciliKalemler(o, kayit).flatMap((k) =>
    k.miktar === null ? [] : [{ ...k, miktar: k.miktar }],
  );
  const { stok, eksik } = stoktanDus(durum.stok ?? [], yenen, bugun);
  degistir(
    gunYaz({ ...durum, stok }, bugun, {
      yenen: [...(kayit.yenen ?? []), o.ad],
      dusulen: { ...kayit.dusulen, [o.ad]: stokFarki(durum.stok ?? [], stok) },
    }),
    eksik.length > 0
      ? `${o.ad} yendi. Mutfakta yetmeyen: ${eksik.map((k) => k.ad).join(', ')}.`
      : `${o.ad} yendi, stoktan düşüldü.`,
  );
}

const MAKRO_ADI: [keyof Makro, string, string][] = [
  ['protein', 'protein', '#2f9aa8'],
  ['karb', 'karb', '#f2b632'],
  ['yag', 'yağ', '#e2503d'],
];

export function MakroSatiri({ makro }: { makro: Makro }) {
  return (
    <p class="makro">
      <b>{makro.kcal} kcal</b>
      {MAKRO_ADI.map(([k, ad, renk]) => (
        <span key={k}>
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <circle cx="5" cy="5" r="5" fill={renk} />
          </svg>
          {makro[k]} g {ad}
        </span>
      ))}
    </p>
  );
}

export default function Ogunler(p: EkranOzellik) {
  const { durum, bugun, degistir } = p;
  const bugunku = haftaninGunu(bugun);
  const [gun, setGun] = useState(bugunku);
  const [duzenle, setDuzenle] = useState(false);
  const kayit = gun === bugunku ? gunKaydi(durum, bugun) : {};
  const ogunler = gununOgunleri(durum, gun);

  return (
    <>
      <GunSec secili={gun} bugunku={bugunku} sec={setGun} />
      {ogunler.length === 0 && (
        <section class="kutu">
          <h2>Bu güne öğün yazılmamış</h2>
          <p class="soluk">Yaz ya da yapıştır; aynı planı diğer günlere de kopyalayabilirsin.</p>
        </section>
      )}
      {ogunler.map((o) => {
        const yendi = kayit.yenen?.includes(o.ad) ?? false;
        const kalemler = seciliKalemler(o, kayit);
        const yok = eksikler(durum.stok ?? [], kalemler, bugun);
        return (
          <section key={o.ad} class={`kutu ogun ${yendi ? 'bitti' : ''}`}>
            <div class="ogun-bas">
              <Tabak urunler={kalemler.map((k) => k.urun)} />
              <div>
                <h2>{o.ad}</h2>
                {o.makro && <MakroSatiri makro={o.makro} />}
              </div>
            </div>
            {o.satirlar.map((s, i) => {
              const k = kalemler[i];
              if (!k) return null;
              return (
                <div key={i} class="kalem">
                  <div class="satir">
                    <Cizim urun={k.urun} />
                    <span>
                      <b>{k.ad}</b>
                      {!yendi && yok.includes(k) && <small class="kotu">Mutfakta yetmiyor</small>}
                    </span>
                    {k.miktar !== null && <b>{miktarYaz(k.miktar, k.birim)}</b>}
                  </div>
                  {s.length > 1 && !yendi && gun === bugunku && (
                    <div class="cipler">
                      {s.map((x, j) => (
                        <button
                          key={j}
                          type="button"
                          class="cip"
                          aria-pressed={x === k}
                          onClick={() =>
                            degistir(
                              gunYaz(durum, bugun, {
                                secim: { ...kayit.secim, [secimAnahtari(o.ad, i)]: j },
                              }),
                            )
                          }
                        >
                          {x.ad}
                        </button>
                      ))}
                    </div>
                  )}
                  {s.length > 1 && gun !== bugunku && (
                    <small class="soluk">
                      ya da{' '}
                      {s
                        .slice(1)
                        .map((x) => x.ad)
                        .join(', ')}
                    </small>
                  )}
                </div>
              );
            })}
            {gun === bugunku &&
              (yendi ? (
                <button
                  type="button"
                  class="dugme ikincil"
                  onClick={() =>
                    degistir(
                      gunYaz(
                        {
                          ...durum,
                          stok: stogaGeriKoy(durum.stok ?? [], kayit.dusulen?.[o.ad] ?? []),
                        },
                        bugun,
                        {
                          yenen: kayit.yenen?.filter((a) => a !== o.ad) ?? [],
                          dusulen: { ...kayit.dusulen, [o.ad]: [] },
                        },
                      ),
                      'İşaret kalktı, malzemeler mutfağa geri kondu.',
                    )
                  }
                >
                  Yendi, işareti kaldır
                </button>
              ) : (
                <button type="button" class="dugme" onClick={() => yedim(p, o)}>
                  Yedim
                </button>
              ))}
          </section>
        );
      })}
      <button
        type="button"
        class={`dugme ${ogunler.length > 0 ? 'ikincil' : ''}`}
        onClick={() => setDuzenle(true)}
      >
        {ogunler.length > 0 ? 'Bu günü düzenle ya da kopyala' : 'Öğünleri yaz'}
      </button>
      {duzenle && <ProgramDuzenle {...p} tur="ogun" gun={gun} kapat={() => setDuzenle(false)} />}
    </>
  );
}
