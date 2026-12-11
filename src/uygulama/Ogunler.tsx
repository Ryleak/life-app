import { useEffect, useRef, useState } from 'preact/hooks';
import {
  eksikler,
  gununOgunleri,
  gunKaydi,
  gunYaz,
  secimAnahtari,
  seciliKalemler,
} from '../lib/gunluk';
import { makroHesapla } from '../lib/diyet';
import { miktarYaz } from '../lib/katalog';
import { kendiTarifi, type UygulamaTarifi } from '../lib/oneri';
import { ogunYemekleri } from '../lib/ogunYemek';
import { GUN_KISA, HAFTA, haftaninGunu, type Makro, type Ogun } from '../lib/program';
import { stogaGeriKoy, stokFarki, stoktanDus } from '../lib/stok';
import Cizim from './Cizim';
import type { EkranOzellik } from './ortak';
import { Git } from './Mutfak';
import ProgramDuzenle from './ProgramDuzenle';
import Tabak from './Tabak';

/** Haftanın günleri; her kartta o gün ne olduğu yazar. */
export function GunSec({
  secili,
  bugunku,
  sec,
  etiket,
}: {
  secili: number;
  bugunku: number;
  sec: (g: number) => void;
  etiket: (g: number) => string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const serit = ref.current;
    const kart = serit?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (serit && kart)
      serit.scrollTo({ left: kart.offsetLeft - (serit.clientWidth - kart.offsetWidth) / 2 });
  }, [secili]);
  return (
    <div class="hafta" ref={ref} role="group" aria-label="Gün">
      {HAFTA.map((g) => (
        <button key={g} type="button" aria-pressed={g === secili} onClick={() => sec(g)}>
          <b>{g === bugunku ? 'Bugün' : GUN_KISA[g]}</b>
          <small>{etiket(g)}</small>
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

/** Öğünün malzemeleriyle yapılan tarifler; kartın içinde açılır, miktar programdan gelir. */
function YemekListesi({
  p,
  o,
  tarifler,
  kapat,
}: {
  p: EkranOzellik;
  o: Ogun;
  tarifler: UygulamaTarifi[];
  kapat: () => void;
}) {
  const { durum, bugun, degistir } = p;
  const kayit = gunKaydi(durum, bugun);
  const l = ogunYemekleri(o, tarifler);
  return (
    <div class="yemekler">
      <p class="soluk">Tarif yapılışı verir; miktar ve kalori programındaki gibi kalır.</p>
      {l.length === 0 && (
        <p class="soluk">Bu öğünün malzemeleriyle yapılan bir tarif bulunamadı.</p>
      )}
      {l.map(({ tarif, yok, secim }) => {
        const kullanilan = Object.entries(secim).flatMap(
          ([i, j]) => o.satirlar[Number(i)]?.[j]?.ad ?? [],
        );
        return (
          <div key={tarif.id} class="yemek">
            <span>
              <b>{tarif.ad}</b>
              <small class="soluk">
                {tarif.sure} dk · {kullanilan.join(', ')}
              </small>
              {yok.length > 0 && (
                <small class="kotu">Programda yok: {yok.map((m) => m.ad).join(', ')}</small>
              )}
            </span>
            <div class="ikili">
              <button
                type="button"
                class="dugme"
                onClick={() => {
                  const yeniSecim = { ...kayit.secim };
                  for (const [i, j] of Object.entries(secim))
                    yeniSecim[secimAnahtari(o.ad, Number(i))] = j;
                  degistir(
                    gunYaz(durum, bugun, {
                      secim: yeniSecim,
                      yemek: { ...kayit.yemek, [o.ad]: tarif.id },
                    }),
                    `${o.ad}: ${tarif.ad} seçildi.`,
                  );
                  kapat();
                }}
              >
                Bunu seç
              </button>
              <a class="dugme ikincil" href={`#tarif-${tarif.id}`}>
                Tarifi aç
              </a>
            </div>
          </div>
        );
      })}
      <button type="button" class="dugme ikincil" onClick={kapat}>
        Vazgeç
      </button>
    </div>
  );
}

export const ogunMakrosu = (
  p: EkranOzellik,
  o: Ogun,
  kalemler: ReturnType<typeof seciliKalemler>,
) =>
  o.makro ??
  makroHesapla(
    kalemler.flatMap((k) => (k.miktar === null ? [] : [{ urun: k.urun, miktar: k.miktar }])),
    p.durum.besin ?? {},
  );

export function yemeyiGeriAl({ durum, bugun, degistir }: EkranOzellik, o: Ogun) {
  const kayit = gunKaydi(durum, bugun);
  degistir(
    gunYaz({ ...durum, stok: stogaGeriKoy(durum.stok ?? [], kayit.dusulen?.[o.ad] ?? []) }, bugun, {
      yenen: kayit.yenen?.filter((a) => a !== o.ad) ?? [],
      dusulen: { ...kayit.dusulen, [o.ad]: [] },
    }),
    'İşaret kalktı, malzemeler mutfağa geri kondu.',
  );
}

/** Bir öğünün malzemeleri, seçenekleri, yemek seçimi ve "Yedim". `baslik` yoksa kart başlıksız çizilir. */
export function OgunIcerik({
  p,
  o,
  bugunMu,
  tarifler,
  baslik = true,
}: {
  p: EkranOzellik;
  o: Ogun;
  bugunMu: boolean;
  tarifler: UygulamaTarifi[];
  baslik?: boolean;
}) {
  const { durum, bugun, degistir } = p;
  const [sec, setSec] = useState(false);
  const kayit = bugunMu ? gunKaydi(durum, bugun) : {};
  const yendi = kayit.yenen?.includes(o.ad) ?? false;
  const kalemler = seciliKalemler(o, kayit);
  const yok = eksikler(durum.stok ?? [], kalemler, bugun);
  const makro = ogunMakrosu(p, o, kalemler);
  const yemekId = bugunMu ? kayit.yemek?.[o.ad] : undefined;
  const yemek = yemekId ? tarifler.find((t) => t.id === yemekId) : undefined;
  return (
    <>
      {baslik && (
        <div class="ogun-bas">
          <Tabak urunler={kalemler.map((k) => k.urun)} />
          <div>
            <h2>{o.ad}</h2>
            {makro.kcal > 0 && <MakroSatiri makro={makro} />}
          </div>
        </div>
      )}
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
            {s.length > 1 && !yendi && bugunMu && (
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
            {s.length > 1 && !bugunMu && (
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
      {bugunMu && !yendi && !sec && (
        <div class="satir">
          <span>
            {yemek ? (
              <a href={`#tarif-${yemek.id}`}>
                <b>Bugün: {yemek.ad}</b>
              </a>
            ) : (
              <span class="soluk">Bu malzemelerle ne pişireceğini seç.</span>
            )}
          </span>
          <button
            type="button"
            class="kucuk-dugme"
            aria-expanded={sec}
            onClick={() => setSec(true)}
          >
            {yemek ? 'Değiştir' : 'Ne pişireyim?'}
          </button>
        </div>
      )}
      {bugunMu && !yendi && sec && (
        <YemekListesi p={p} o={o} tarifler={tarifler} kapat={() => setSec(false)} />
      )}
      {bugunMu &&
        (yendi ? (
          <button type="button" class="dugme ikincil" onClick={() => yemeyiGeriAl(p, o)}>
            Yendi, işareti kaldır
          </button>
        ) : (
          <button type="button" class="dugme" onClick={() => yedim(p, o)}>
            Yedim
          </button>
        ))}
    </>
  );
}

export const tarifListesi = (durum: EkranOzellik['durum'], site: UygulamaTarifi[] | null) => [
  ...(durum.tarifler ?? []).map(kendiTarifi),
  ...(site ?? []),
];

export default function Ogunler(p: EkranOzellik & { site: UygulamaTarifi[] | null }) {
  const { durum, bugun, site } = p;
  const bugunku = haftaninGunu(bugun);
  const [gun, setGun] = useState(bugunku);
  const [duzenle, setDuzenle] = useState(false);
  const tarifler = tarifListesi(durum, site);
  const kayit = gun === bugunku ? gunKaydi(durum, bugun) : {};
  const ogunler = gununOgunleri(durum, gun);

  return (
    <>
      <GunSec
        secili={gun}
        bugunku={bugunku}
        sec={setGun}
        etiket={(g) => {
          const n = gununOgunleri(durum, g).length;
          return n > 0 ? `${n} öğün` : 'Boş';
        }}
      />
      {ogunler.length === 0 && (
        <section class="kutu">
          <h2>Bu güne öğün yazılmamış</h2>
          <p class="soluk">Yaz ya da yapıştır; aynı planı diğer günlere de kopyalayabilirsin.</p>
        </section>
      )}
      {ogunler.map((o) => (
        <section
          key={`${gun}-${o.ad}`}
          class={`kutu ogun ${kayit.yenen?.includes(o.ad) ? 'bitti' : ''}`}
        >
          <OgunIcerik p={p} o={o} bugunMu={gun === bugunku} tarifler={tarifler} />
        </section>
      ))}
      <button
        type="button"
        class={`dugme ${ogunler.length > 0 ? 'ikincil' : ''}`}
        onClick={() => setDuzenle(true)}
      >
        {ogunler.length > 0 ? 'Bu günü düzenle ya da kopyala' : 'Öğünleri yaz'}
      </button>
      <Git href="#diyet" ad="Diyet ve hedef" ozet="Kalori hedefin, yemediklerin, tabak önerileri" />
      {duzenle && <ProgramDuzenle {...p} tur="ogun" gun={gun} kapat={() => setDuzenle(false)} />}
    </>
  );
}
