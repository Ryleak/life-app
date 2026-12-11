import { useMemo, useRef, useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import { tarifMakro } from '../lib/diyet';
import { eksikler, gunKaydi, gununOgunleri } from '../lib/gunluk';
import { miktarYaz } from '../lib/katalog';
import {
  pisirilecekler,
  pisirmeSekli,
  yemegiBirak,
  yemegiSec,
  yemekHazirla,
  type Pisirilecek,
  type Suzgec,
} from '../lib/ogunYemek';
import { haftaninGunu } from '../lib/program';
import type { UygulamaTarifi } from '../lib/oneri';
import { ALETLER } from '../lib/tarif';
import AletSimge from './AletSimge';
import { tarifBilgisi } from './BunuYap';
import Kart from './Kart';
import { MakroSatiri, tarifListesi } from './Ogunler';
import type { EkranOzellik } from './ortak';
import Tabak from './Tabak';
import Yapilis from './Yapilis';

const KAYDIRMA = 60;
const SAYFA = 10;
const SUZGEC: [Suzgec | null, string][] = [
  [null, 'Hepsi'],
  ['airfryer', 'Airfryer'],
  ['firin', 'Fırın'],
  ['tava', 'Tek tava'],
  ['ocaksiz', 'Ocaksız'],
  ['hizli', '15 dakika'],
];

/** Yemek sayfasından dönünce kalınan yer. */
let kalinan = { ogun: '', arama: '', suzgec: null as Suzgec | null, id: null as string | null };

type Ozellik = EkranOzellik & { site: UygulamaTarifi[] | null; ad: string };
const ogunBul = ({ durum, bugun, ad }: Ozellik) =>
  gununOgunleri(durum, haftaninGunu(bugun)).find((x) => x.ad === ad);

function sec(p: Ozellik, o: NonNullable<ReturnType<typeof ogunBul>>, x: Pisirilecek) {
  if (p.degistir(yemegiSec(p.durum, p.bugun, o, x), `${o.ad}: ${x.tarif.ad}.`))
    location.hash = adresYap('is', `ogun:${o.ad}`);
}

/** Öğün için yemek önerir; süzgeç ve arama seçenekleri daraltır. */
export default function Pisir(p: Ozellik) {
  const { durum, bugun, site } = p;
  const secili = gunKaydi(durum, bugun).yemek?.[p.ad];
  if (kalinan.ogun !== p.ad) kalinan = { ogun: p.ad, arama: '', suzgec: null, id: secili ?? null };
  const [k, setK] = useState(kalinan);
  const [kac, setKac] = useState(SAYFA);
  const yaz = (yeni: Partial<typeof kalinan>) => {
    kalinan = { ...k, ...yeni };
    setK(kalinan);
  };
  const bas = useRef<number | null>(null);
  const ust = useRef<HTMLElement>(null);

  const o = ogunBul(p);
  const liste = useMemo(
    () =>
      o && site
        ? pisirilecekler(
            o,
            tarifListesi(durum, site),
            durum.stok ?? [],
            bugun,
            k.arama,
            k.suzgec ? undefined : secili,
            k.suzgec,
          )
        : [],
    [durum, site, bugun, k.arama, k.suzgec, p.ad],
  );
  if (!o) return <Kart href="#bugun" ad="Bu öğün programda yok" ozet="Bugüne dön" />;
  if (site === null) return <p class="soluk">Tarifler yükleniyor…</p>;

  const araniyor = k.arama.trim() !== '';
  const yer = Math.max(
    0,
    liste.findIndex((x) => x.tarif.id === k.id),
  );
  const acik = araniyor ? undefined : liste[yer];
  const git = (adim: number) => {
    yaz({ id: liste[(yer + adim + liste.length) % liste.length]?.tarif.id ?? null });
    ust.current?.scrollIntoView({ block: 'nearest' });
  };
  const oburleri = liste.filter((x) => x !== acik);
  const sekil = acik && pisirmeSekli(acik.tarif);
  const yok = acik ? eksikler(durum.stok ?? [], acik.malzemeler, bugun) : [];

  return (
    <>
      <label class="alan">
        Yemek ya da malzeme ara
        <input
          type="search"
          value={k.arama}
          placeholder="tavuk, omlet, makarna"
          onInput={(e) => {
            setKac(SAYFA);
            yaz({ arama: e.currentTarget.value, id: null });
          }}
        />
      </label>
      <div class="suzgec" role="group" aria-label="Nasıl pişsin?">
        {SUZGEC.map(([s, ad]) => (
          <button
            key={ad}
            type="button"
            aria-pressed={k.suzgec === s}
            onClick={() => {
              setKac(SAYFA);
              yaz({ suzgec: s, id: null });
            }}
          >
            <AletSimge ad={s ?? 'hepsi'} />
            {ad}
          </button>
        ))}
      </div>
      {liste.length === 0 && (
        <section class="kutu">
          <h2>Programına uyan yemek yok</h2>
          <p class="soluk">
            {k.suzgec
              ? 'Bu pişirme şekliyle öğündeki malzemelerden yapılan tarif yok. Hepsi’ni seç.'
              : 'Öğündeki malzemelerden yapılan tarif yok. Programın dışında bir şey istersen yukarıdan ara.'}
          </p>
        </section>
      )}
      {acik && (
        <section
          ref={ust}
          class={`ogun-sahne bunu-yap secki ${sekil ?? ''}`}
          onTouchStart={(e) => {
            bas.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const fark = (e.changedTouches[0]?.clientX ?? 0) - (bas.current ?? 0);
            // Ekranın kenarından başlayan hareket telefonun geri hareketidir.
            if (bas.current !== null && bas.current > 30 && Math.abs(fark) > KAYDIRMA)
              git(fark < 0 ? 1 : -1);
            bas.current = null;
          }}
        >
          <div key={acik.tarif.id} class="gelen">
            <Tabak urunler={acik.malzemeler.map((m) => m.urun)} />
            <h2 aria-live="polite">{acik.tarif.ad}</h2>
            <p class="bilgiler">
              {sekil && (
                <span>
                  <AletSimge ad={sekil} /> {ALETLER[sekil]}
                </span>
              )}
              <span>{acik.tarif.sure} dk</span>
              {acik.tarif.bulasik !== undefined && (
                <span>
                  {acik.tarif.bulasik === 0 ? 'Bulaşık yok' : `${acik.tarif.bulasik} kap`}
                </span>
              )}
            </p>
          </div>
          <MakroSatiri makro={acik.makro(durum.besin)} />
          <p>
            {yok.length === 0 ? (
              <b>Malzemenin hepsi evde var.</b>
            ) : (
              <>
                <b>Evde yok: </b>
                {yok
                  .slice(0, 4)
                  .map((m) => m.ad)
                  .join(', ')}
                {yok.length > 4 && ` ve ${yok.length - 4} malzeme daha`}
              </>
            )}
          </p>
          <button type="button" class="dugme" onClick={() => sec(p, o, acik)}>
            Bunu yapacağım
          </button>
          <div class="ikili">
            <a class="dugme sade" href={adresYap('yemek', `${acik.tarif.id}/${o.ad}`)}>
              Nasıl yapılır?
            </a>
            <button
              type="button"
              class="dugme sade"
              disabled={liste.length < 2}
              onClick={() => git(1)}
            >
              Başka öner
            </button>
          </div>
          <p class="kacinci">
            {yer > 0 ? (
              <button type="button" onClick={() => git(-1)}>
                ‹ Önceki
              </button>
            ) : (
              <span />
            )}
            {yer + 1} / {liste.length}
            <span />
          </p>
        </section>
      )}
      {oburleri.length > 0 && (
        <>
          <h2>{araniyor ? `${liste.length} yemek bulundu` : 'Bunlar da olur'}</h2>
          <ul class="yemek-karolari">
            {oburleri.slice(0, kac).map(({ tarif: t }) => {
              const s = pisirmeSekli(t);
              return (
                <li key={t.id}>
                  <a class="kart" href={adresYap('yemek', `${t.id}/${o.ad}`)}>
                    <Tabak urunler={t.malzemeler.map((m) => m.urun)} />
                    <b>{t.ad}</b>
                    <small>
                      {s && <AletSimge ad={s} />}
                      {t.sure} dk, {tarifMakro(t, durum.besin).protein} g protein
                    </small>
                  </a>
                </li>
              );
            })}
          </ul>
          {oburleri.length > kac && (
            <button type="button" class="dugme ikincil" onClick={() => setKac(kac + SAYFA)}>
              Daha çok göster ({oburleri.length - kac})
            </button>
          )}
        </>
      )}
    </>
  );
}

/** Tek yemeğin malzemeleri ve yapılışı. */
export function Yemek(p: Ozellik & { id: string }) {
  const { durum, bugun, degistir, site } = p;
  const o = ogunBul(p);
  if (site === null) return <p class="soluk">Tarif yükleniyor…</p>;
  const t = tarifListesi(durum, site).find((x) => x.id === p.id);
  if (!o || !t) return <Kart href="#bugun" ad="Bu yemek bulunamadı" ozet="Bugüne dön" />;
  const x = yemekHazirla(o, t);
  const yok = eksikler(durum.stok ?? [], x.malzemeler, bugun);
  const secili = gunKaydi(durum, bugun).yemek?.[o.ad] === t.id;
  return (
    <section class="kutu pisirme">
      <div class="ogun-bas">
        <Tabak urunler={x.malzemeler.map((m) => m.urun)} />
        <div>
          <p>{t.ozet}</p>
          <p class="soluk">{tarifBilgisi(t)}</p>
        </div>
      </div>
      <MakroSatiri makro={x.makro(durum.besin)} />
      {secili ? (
        <>
          <p class="iyi">Bu öğünde bunu yapıyorsun.</p>
          <div class="ikili">
            <a class="dugme ikincil" href={adresYap('pisir', o.ad)}>
              Değiştir
            </a>
            <button
              type="button"
              class="dugme ikincil"
              onClick={() => {
                if (degistir(yemegiBirak(durum, bugun, o.ad), `${o.ad}: programdaki haline döndü.`))
                  location.hash = adresYap('is', `ogun:${o.ad}`);
              }}
            >
              Vazgeç
            </button>
          </div>
        </>
      ) : (
        <button type="button" class="dugme" onClick={() => sec(p, o, x)}>
          Bunu yapacağım
        </button>
      )}
      {!x.uyuyor && !secili && (
        <p class="soluk">
          Seçersen bugün programındaki öğünün yerine geçer; eksiği alışverişe girer.
        </p>
      )}
      <h2>Malzemeler, 1 kişilik</h2>
      <ul class="malzeme">
        {x.malzemeler.map((m, i) => (
          <li key={i}>
            <span>
              {m.ad}
              {yok.includes(m) ? (
                <small class="kotu"> Evde yok</small>
              ) : (
                <small class="iyi"> Var</small>
              )}
            </span>
            {m.miktar !== null && <b>{miktarYaz(m.miktar, m.birim)}</b>}
          </li>
        ))}
      </ul>
      <Yapilis t={t} />
    </section>
  );
}
