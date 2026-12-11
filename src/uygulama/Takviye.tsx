import { useEffect, useRef, useState } from 'preact/hooks';
import { gunKaydi, takviyeIsaretle } from '../lib/gunluk';
import { elleDegistir, sepetAnahtari } from '../lib/alisveris';
import { duzle } from '../lib/katalog';
import {
  haftaninGunu,
  takviyeAdi,
  takviyeDozu,
  takviyeOku,
  type TakviyeBirimi,
  type TakviyeZamani,
} from '../lib/program';
import {
  alimYaz,
  BITIYOR_GUN,
  birimYaz,
  dozYaz,
  kutuEkle,
  TAKVIYE_BIRIMLERI,
  takviyeIhtiyaci,
  takviyeRafi,
  type Takviye as Kayit,
} from '../lib/takviye';
import MiktarGirdi from './MiktarGirdi';
import type { EkranOzellik } from './ortak';
import ProgramDuzenle from './ProgramDuzenle';

const RENKLER = ['#7a5bb8', '#d58f12', '#d9702f', '#3f6fb5', '#4b9154', '#b93a2a', '#0b6673'];
const renk = (ad: string) =>
  RENKLER[[...duzle(ad)].reduce((t, c) => t + c.charCodeAt(0), 0) % RENKLER.length] ?? '#0b6673';
const tozMu = (yazi: string) =>
  takviyeDozu(yazi)?.birim === 'g' || /\d\s*(servis|ölçek)(?!\p{L})/iu.test(yazi);
const sayi = (n: number) => n.toLocaleString('tr', { maximumFractionDigits: 1 });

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
  const { durum } = p;
  const [duzenle, setDuzenle] = useState(false);
  const [secili, setSecili] = useState<string | null>(null);
  const zamanlar = takviyeOku(durum.program?.takviye ?? '');
  const raf = takviyeRafi(durum);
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
                const { gun } = x;
                return (
                  <button
                    key={k}
                    type="button"
                    class="urun"
                    aria-expanded={secili === k}
                    onClick={() => setSecili(secili === k ? null : k)}
                  >
                    <span class="ust2">
                      <Sise ad={x.ad} toz={x.birim !== 'adet'} />
                    </span>
                    <b>{x.ad}</b>
                    {gun === null ? (
                      <small>Kalanı gir</small>
                    ) : (
                      <span
                        class={`skt ${gun <= 3 ? 'gecti' : gun <= BITIYOR_GUN ? 'yakin' : 'iyi'}`}
                      >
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
          {secili !== null && acik && (
            <TakviyePenceresi {...p} k={secili} t={acik} kapat={() => setSecili(null)} />
          )}
        </>
      )}
      <button
        type="button"
        class={`dugme ${zamanlar.length > 0 ? 'ikincil' : ''}`}
        onClick={() => setDuzenle(true)}
      >
        {zamanlar.length > 0 ? 'Takviye programını düzenle' : 'Takviyeleri yaz'}
      </button>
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

function TakviyePenceresi({
  durum,
  degistir,
  k,
  t,
  kapat,
}: EkranOzellik & { k: string; t: Kayit; kapat: () => void }) {
  const ihtiyac = takviyeIhtiyaci(t);
  const listede = (durum.sepet?.elle ?? []).some(
    (x) => sepetAnahtari(x) === sepetAnahtari(ihtiyac),
  );
  const azaldi = t.gun !== null && t.gun <= BITIYOR_GUN;
  const b = TAKVIYE_BIRIMLERI[t.birim];
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [k]);
  return (
    <section ref={ref} class="kutu takviye-detay" aria-label={t.ad}>
      <div class="satir">
        <h2>{t.ad}</h2>
        <button type="button" class="kucuk-dugme" onClick={kapat}>
          Kapat
        </button>
      </div>
      <p class="soluk">Nasıl alıyorsun?</p>
      <div class="cipler">
        {(Object.keys(TAKVIYE_BIRIMLERI) as TakviyeBirimi[]).map((x) => (
          <button
            key={x}
            type="button"
            class="cip"
            aria-pressed={x === t.birim}
            onClick={() => {
              if (x !== t.birim)
                degistir(birimYaz(durum, k, x), `${t.ad}: ${TAKVIYE_BIRIMLERI[x].ad}.`);
            }}
          >
            {TAKVIYE_BIRIMLERI[x].ad}
          </button>
        ))}
      </div>
      <p class="soluk">Her alımda</p>
      <MiktarGirdi
        ad={`${t.ad} alımı`}
        miktar={t.alim}
        birim={b.kisa}
        adim={t.birim === 'adet' ? 1 : 5}
        yap={(n) => degistir(alimYaz(durum, k, n))}
      />
      <p class="soluk">
        Günde {t.kez} kez, toplam {sayi(t.gunluk)} {b.kisa}. Her "Aldım" {sayi(t.alim)} {b.kisa}{' '}
        düşer.
      </p>
      <p class="soluk">
        {t.doz === null ? 'Elinde kalan' : `Elinde kalan: ${t.gun ?? 0} gün yeter.`}
      </p>
      <MiktarGirdi
        ad={t.ad}
        miktar={t.doz ?? 0}
        birim={b.kisa}
        adim={b.adim}
        yap={(n) => degistir(dozYaz(durum, k, n))}
      />
      <p class="soluk">Bir kutuda</p>
      <MiktarGirdi
        ad={`${t.ad} kutusu`}
        miktar={t.kutu ?? 0}
        birim={b.kisa}
        adim={t.birim === 'adet' ? 10 : 50}
        yap={(n) =>
          degistir({ ...durum, takviyeKutu: { ...durum.takviyeKutu, [k]: Math.max(0, n) } })
        }
      />
      {t.kutu ? (
        <button type="button" class="dugme" onClick={() => degistir(kutuEkle(durum, k))}>
          Yeni kutu aldım (+{sayi(t.kutu)} {b.kisa})
        </button>
      ) : null}
      {azaldi && !listede ? (
        <p class="soluk">Az kaldı, alışveriş listesine kendiliğinden girdi.</p>
      ) : (
        <button
          type="button"
          class="dugme ikincil"
          onClick={() => degistir(elleDegistir(durum, ihtiyac))}
        >
          {listede ? 'Alışveriş listesinden çıkar' : 'Alışveriş listesine ekle'}
        </button>
      )}
    </section>
  );
}
