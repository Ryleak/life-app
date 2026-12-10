import { useState } from 'preact/hooks';
import { gunKaydi, takviyeIsaretle } from '../lib/gunluk';
import { duzle } from '../lib/katalog';
import { haftaninGunu, takviyeAdi, takviyeOku, type TakviyeZamani } from '../lib/program';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';
import ProgramDuzenle from './ProgramDuzenle';

const RENKLER = ['#7a5bb8', '#d58f12', '#d9702f', '#3f6fb5', '#4b9154', '#b93a2a', '#0b6673'];
const renk = (ad: string) =>
  RENKLER[[...duzle(ad)].reduce((t, c) => t + c.charCodeAt(0), 0) % RENKLER.length] ?? '#0b6673';
const tozMu = (yazi: string) => /\d\s*(g|gr|servis|ölçek)(?!\p{L})/iu.test(yazi);

function Hap({ yazi }: { yazi: string }) {
  const r = renk(takviyeAdi(yazi));
  return (
    <svg class="hap" viewBox="0 0 40 24" aria-hidden="true">
      {tozMu(yazi) ? (
        <>
          <circle cx="20" cy="12" r="11" fill={r} />
          <circle cx="20" cy="12" r="5" fill="#fff" opacity=".75" />
        </>
      ) : (
        <g transform="rotate(-18 20 12)">
          <rect x="2" y="4" width="36" height="16" rx="8" fill="#fff" />
          <path d="M20 4h-10a8 8 0 0 0 0 16h10z" fill={r} />
        </g>
      )}
    </svg>
  );
}

function Sise({ ad, toz }: { ad: string; toz: boolean }) {
  const r = renk(ad);
  return (
    <svg viewBox="0 0 72 84" aria-hidden="true">
      <path
        d={
          toz
            ? 'M12 24h48v50q0 6-6 6H18q-6 0-6-6z'
            : 'M22 22h28q7 5 7 14v38q0 6-6 6H21q-6 0-6-6V36q0-9 7-14z'
        }
        fill={r}
      />
      <rect x={toz ? 9 : 19} y="8" width={toz ? 54 : 34} height="16" rx="5" fill="#f4f8f9" />
      <path d={toz ? 'M12 38h48v28H12z' : 'M15 42h42v24H15z'} fill="#fffbe8" />
      <circle cx="36" cy={toz ? 52 : 54} r="7" fill={r} />
      <path
        d={toz ? 'M18 30v46' : 'M21 36v38'}
        stroke="#fff"
        stroke-width="3.5"
        stroke-linecap="round"
        opacity=".4"
      />
    </svg>
  );
}

export function HapGozu({ z, p }: { z: TakviyeZamani; p: EkranOzellik }) {
  const alindi = gunKaydi(p.durum, p.bugun).takviye?.includes(z.ad) ?? false;
  return (
    <button
      type="button"
      class="goz"
      aria-pressed={alindi}
      onClick={() => p.degistir(takviyeIsaretle(p.durum, p.bugun, z.ad, z.icerik))}
    >
      <span>
        <b>{z.ad}</b>
        <small>{z.icerik.join(', ')}</small>
      </span>
      {alindi ? (
        <b class="aldim">Aldım</b>
      ) : (
        <span class="haplar">
          {z.icerik.map((x) => (
            <Hap key={x} yazi={x} />
          ))}
        </span>
      )}
    </button>
  );
}

export default function Takviye(p: EkranOzellik) {
  const { durum, degistir } = p;
  const [duzenle, setDuzenle] = useState(false);
  const [secili, setSecili] = useState<string | null>(null);
  const zamanlar = takviyeOku(durum.program?.takviye ?? '');
  const raf = new Map<string, { ad: string; toz: boolean; gunluk: number }>();
  for (const x of zamanlar.flatMap((z) => z.icerik)) {
    const ad = takviyeAdi(x);
    const var_ = raf.get(duzle(ad));
    raf.set(duzle(ad), {
      ad: ad.charAt(0).toLocaleUpperCase('tr') + ad.slice(1),
      toz: tozMu(x),
      gunluk: (var_?.gunluk ?? 0) + 1,
    });
  }
  const doz = (k: string) => durum.takviyeStok?.[k];
  const dozYaz = (k: string, n: number) => {
    if (Number.isFinite(n) && n >= 0)
      degistir({ ...durum, takviyeStok: { ...durum.takviyeStok, [k]: Math.floor(n) } });
  };
  const acik = secili === null ? undefined : raf.get(secili);

  return (
    <>
      {zamanlar.length > 0 ? (
        <div class="hapkutu">
          {zamanlar.map((z) => (
            <HapGozu key={z.ad} z={z} p={p} />
          ))}
        </div>
      ) : (
        <section class="kutu">
          <h2>Takviye programın boş</h2>
          <p class="soluk">Ne zaman ne aldığını yaz; hap kutun buna göre dolar.</p>
        </section>
      )}
      {raf.size > 0 && (
        <>
          <h2>Takviye rafı</h2>
          <div class="kiler">
            <div class="raf">
              {[...raf].map(([k, x]) => {
                const n = doz(k);
                const gun = n === undefined ? null : Math.floor(n / x.gunluk);
                return (
                  <button key={k} type="button" class="urun" onClick={() => setSecili(k)}>
                    <span class="ust2">
                      <Sise ad={x.ad} toz={x.toz} />
                    </span>
                    <b>{x.ad}</b>
                    {gun === null ? (
                      <small>Dozunu gir</small>
                    ) : (
                      <span class={`skt ${gun <= 3 ? 'gecti' : gun <= 10 ? 'yakin' : 'iyi'}`}>
                        {gun} gün yeter
                      </span>
                    )}
                  </button>
                );
              })}
              {Array.from({ length: (3 - (raf.size % 3)) % 3 }, (_, i) => (
                <div key={i} class="urun bos" aria-hidden="true">
                  <span class="ust2" />
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      <button
        type="button"
        class={`dugme ${zamanlar.length > 0 ? 'ikincil' : ''}`}
        onClick={() => setDuzenle(true)}
      >
        {zamanlar.length > 0 ? 'Takviye programını düzenle' : 'Takviyeleri yaz'}
      </button>
      {secili !== null && acik && (
        <Pencere baslik={acik.ad} kapat={() => setSecili(null)}>
          <label class="alan">
            Elinde kaç doz var? Her "Aldım" bir doz düşer.
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={doz(secili) ?? ''}
              onInput={(e) => dozYaz(secili, e.currentTarget.valueAsNumber)}
            />
          </label>
        </Pencere>
      )}
      {duzenle && (
        <ProgramDuzenle
          {...p}
          tur="takviye"
          gun={haftaninGunu(p.bugun)}
          kapat={() => setDuzenle(false)}
        />
      )}
    </>
  );
}
