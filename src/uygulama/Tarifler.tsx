import { useState } from 'preact/hooks';
import { tarifMakro } from '../lib/diyet';
import { eksikler } from '../lib/gunluk';
import { miktarYaz } from '../lib/katalog';
import {
  haftalikMenu,
  katla,
  kendiTarifi,
  oneriler,
  tarifAra,
  type Oneri,
  type UygulamaTarifi,
} from '../lib/oneri';
import { pisir } from '../lib/bunuYap';
import { OGUN_TURLERI, type OgunTuru } from '../lib/tarif';
import type { EkranOzellik } from './ortak';
import BunuYap from './BunuYap';
import { Bolum } from './Mutfak';
import Pencere from './Pencere';
import Tabak from './Tabak';

const SUZGECLER = {
  hizli: '20 dakikada',
  evde: 'Evdekilerle',
  az: '1-2 eksikle',
  favori: 'Favoriler',
  hepsi: 'Hepsi',
};
type Suzgec = keyof typeof SUZGECLER;
const SAYFA = 20;

export default function Tarifler(
  p: EkranOzellik & {
    site: UygulamaTarifi[] | null;
    hepsi: UygulamaTarifi[] | null;
    acik: string | null;
  },
) {
  const { durum, bugun, degistir, site, acik } = p;
  const [suzgec, setSuzgec] = useState<Suzgec>('hizli');
  const [ogun, setOgun] = useState<OgunTuru | null>(null);
  const [arama, setArama] = useState('');
  const [kac, setKac] = useState(SAYFA);
  const [menu, setMenu] = useState<number | null>(null);
  const [yeni, setYeni] = useState(false);

  const hepsi = [...(durum.tarifler ?? []).map(kendiTarifi), ...(site ?? [])];
  const favori = new Set(durum.favoriler ?? []);
  const sirali = oneriler(hepsi, durum.stok ?? [], bugun);
  const gecer = ({ tarif: t, eksik }: Oneri) =>
    (arama.trim() !== '' ||
      suzgec === 'hepsi' ||
      (suzgec === 'evde' && eksik.length === 0) ||
      (suzgec === 'az' && eksik.length <= 2) ||
      (suzgec === 'hizli' && t.sure <= 20) ||
      (suzgec === 'favori' && favori.has(t.id))) &&
    (ogun === null || t.ogun === ogun) &&
    tarifAra(t, arama);
  const liste = sirali.filter(gecer);
  const secili = sirali.find((o) => o.tarif.id === acik);

  const sepeteKoy = (l: { t: UygulamaTarifi; kat: number }[], metin: string) =>
    degistir(
      {
        ...durum,
        sepet: {
          ...durum.sepet,
          tarifler: {
            ...durum.sepet?.tarifler,
            ...Object.fromEntries(
              l.map(({ t, kat }) => [t.id, { ad: t.ad, malzemeler: katla(t.malzemeler, kat) }]),
            ),
          },
        },
      },
      metin,
    );

  return (
    <>
      <Bolum ad="Bana bir yemek öner" ozet="Evdekilere ve aletine göre tek öneri">
        <BunuYap durum={durum} bugun={bugun} degistir={degistir} site={site} hepsi={p.hepsi} />
      </Bolum>
      <label class="alan">
        Yemek ya da malzeme ara
        <input
          type="search"
          value={arama}
          placeholder="tavuk, mercimek, omlet"
          onInput={(e) => setArama(e.currentTarget.value)}
        />
      </label>
      <div class="cipler">
        {(Object.keys(SUZGECLER) as Suzgec[]).map((k) => (
          <button
            key={k}
            type="button"
            class="cip"
            aria-pressed={k === suzgec}
            onClick={() => {
              setSuzgec(k);
              setKac(SAYFA);
            }}
          >
            {SUZGECLER[k]}
          </button>
        ))}
      </div>
      <label class="alan">
        Öğün
        <select
          value={ogun ?? ''}
          onChange={(e) => setOgun((e.currentTarget.value || null) as OgunTuru | null)}
        >
          <option value="">Hepsi</option>
          {Object.entries(OGUN_TURLERI).map(([k, ad]) => (
            <option key={k} value={k}>
              {ad}
            </option>
          ))}
        </select>
      </label>
      {site === null && <p class="soluk">Tarifler yükleniyor…</p>}
      {site !== null && liste.length === 0 && (
        <section class="kutu">
          <h2>Uyan tarif yok</h2>
          <p class="soluk">
            {suzgec === 'favori'
              ? 'Beğendiğin tarifi açıp favorilere ekle.'
              : 'Mutfağına ürün ekle ya da "Hepsi"ne bak.'}
          </p>
        </section>
      )}
      <ul class="liste izgara">
        {liste.slice(0, kac).map(({ tarif: t, eksik, acil }) => {
          const makro = tarifMakro(t, durum.besin);
          return (
            <li key={t.id}>
              <a class="kutu tarif" href={`#tarif-${t.id}`}>
                <Tabak urunler={t.malzemeler.map((m) => m.urun)} />
                <span>
                  <b>{t.ad}</b>
                  <small class="soluk">
                    {t.sure} dk, {makro.kcal} kcal
                  </small>
                  <small class="pky">
                    <i>P {makro.protein}</i> <i>K {makro.karb}</i> <i>Y {makro.yag}</i>
                  </small>
                  {eksik.length > 0 ? (
                    <small class="uyari">
                      Eksik:{' '}
                      {eksik
                        .slice(0, 4)
                        .map((k) => k.ad)
                        .join(', ')}
                      {eksik.length > 4 && ` ve ${eksik.length - 4} ürün`}
                    </small>
                  ) : (
                    <small class="iyi">Hepsi mutfakta var</small>
                  )}
                  {acil.length > 0 && (
                    <small class="uyari">Tarihi yaklaşan: {acil.join(', ')}</small>
                  )}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      {liste.length > kac && (
        <button type="button" class="dugme ikincil" onClick={() => setKac(kac + SAYFA)}>
          Daha çok göster ({liste.length - kac})
        </button>
      )}
      <div class="ikili">
        <button type="button" class="dugme ikincil" onClick={() => setMenu(0)}>
          Haftalık menü öner
        </button>
        <button type="button" class="dugme ikincil" onClick={() => setYeni(true)}>
          Kendi tarifini ekle
        </button>
      </div>
      {menu !== null && (
        <Pencere baslik="Haftalık menü" kapat={() => setMenu(null)}>
          <ul class="onizle">
            {haftalikMenu(sirali, menu).map((t) => (
              <li key={t.id}>
                <b>{t.ad}</b> <span class="soluk">{t.sure} dk</span>
              </li>
            ))}
          </ul>
          <div class="ikili">
            <button type="button" class="dugme ikincil" onClick={() => setMenu(menu + 1)}>
              Başka öner
            </button>
            <button
              type="button"
              class="dugme"
              onClick={() => {
                const l = haftalikMenu(sirali, menu);
                if (
                  sepeteKoy(
                    l.map((t) => ({ t, kat: 1 })),
                    `${l.length} yemeğin eksikleri listede.`,
                  )
                ) {
                  setMenu(null);
                  location.hash = '#alisveris';
                }
              }}
            >
              Sepete koy
            </button>
          </div>
        </Pencere>
      )}
      {yeni && <TarifYaz {...p} kapat={() => setYeni(false)} />}
      {secili && (
        <TarifPenceresi
          key={secili.tarif.id}
          t={secili.tarif}
          p={p}
          favori={favori.has(secili.tarif.id)}
          sepeteKoy={sepeteKoy}
        />
      )}
    </>
  );
}

function TarifPenceresi({
  t,
  p: { durum, bugun, degistir },
  favori,
  sepeteKoy,
}: {
  t: UygulamaTarifi;
  p: EkranOzellik;
  favori: boolean;
  sepeteKoy: (l: { t: UygulamaTarifi; kat: number }[], metin: string) => boolean;
}) {
  const [kisi, setKisi] = useState(t.porsiyon);
  const kat = kisi / t.porsiyon;
  const malzemeler = katla(t.malzemeler, kat);
  const stok = durum.stok ?? [];
  const yok = eksikler(
    stok,
    malzemeler.map((m) => ({ ...m, ham: '', adaylar: [] })),
    bugun,
  );
  const favoriler = durum.favoriler ?? [];
  const kapat = () => {
    location.hash = '#tarifler';
  };

  return (
    <Pencere baslik={t.ad} kapat={kapat}>
      <div class="resim">
        <Tabak urunler={t.malzemeler.map((m) => m.urun)} />
      </div>
      <p class="soluk">
        {t.sure} dk. {t.ozet}
      </p>
      <div class="adim">
        <button type="button" aria-label="Azalt" onClick={() => setKisi(Math.max(1, kisi - 1))}>
          −
        </button>
        <b>{kisi} porsiyon</b>
        <button type="button" aria-label="Artır" onClick={() => setKisi(Math.min(20, kisi + 1))}>
          +
        </button>
      </div>
      <ul class="malzeme">
        {malzemeler.map((m, i) => (
          <li key={i}>
            <span>
              {m.ad}
              {yok.some((y) => y.ad === m.ad) && <small class="kotu"> eksik</small>}
            </span>
            <b>{miktarYaz(m.miktar, m.birim)}</b>
          </li>
        ))}
      </ul>
      <ol class="adimlar">
        {t.adimlar.map((a, i) => (
          <li key={i}>{a}</li>
        ))}
      </ol>
      <div class="ikili">
        <button
          type="button"
          class="dugme ikincil"
          aria-pressed={favori}
          onClick={() =>
            degistir({
              ...durum,
              favoriler: favori ? favoriler.filter((x) => x !== t.id) : [...favoriler, t.id],
            })
          }
        >
          {favori ? 'Favoriden çıkar' : 'Favorilere ekle'}
        </button>
        {t.kendi ? (
          <button
            type="button"
            class="dugme ikincil"
            onClick={() => {
              degistir(
                { ...durum, tarifler: (durum.tarifler ?? []).filter((x) => x.id !== t.id) },
                `${t.ad} silindi.`,
              );
              kapat();
            }}
          >
            Tarifi sil
          </button>
        ) : (
          <button
            type="button"
            class="dugme ikincil"
            onClick={() => {
              degistir(pisir(durum, t.id, malzemeler, bugun), `${t.ad} pişti, stoktan düşüldü.`);
              kapat();
            }}
          >
            Pişirdim
          </button>
        )}
      </div>
      <div class="alt-cubuk">
        <button
          type="button"
          class="dugme"
          onClick={() => {
            if (
              sepeteKoy(
                [{ t, kat }],
                yok.length > 0
                  ? `${yok.length} eksik alışveriş listesinde.`
                  : `${t.ad} pişireceklerine eklendi.`,
              )
            )
              kapat();
          }}
        >
          {yok.length > 0 ? `${yok.length} eksiği sepete koy` : 'Bunu pişireceğim'}
        </button>
      </div>
    </Pencere>
  );
}

function TarifYaz({ durum, degistir, kapat }: EkranOzellik & { kapat: () => void }) {
  const [ad, setAd] = useState('');
  const [sure, setSure] = useState(30);
  const [malzeme, setMalzeme] = useState('');
  const [yapilis, setYapilis] = useState('');
  const t = kendiTarifi({ id: 'yeni', ad, sure, malzeme, yapilis });
  const tamam = ad.trim() !== '' && sure > 0 && t.malzemeler.length > 0;
  return (
    <Pencere
      baslik="Kendi tarifin"
      kapat={kapat}
      birakma={ad || malzeme || yapilis ? 'Tarif kaydedilmedi. Yine de kapatılsın mı?' : undefined}
    >
      <label class="alan">
        Adı
        <input value={ad} onInput={(e) => setAd(e.currentTarget.value)} />
      </label>
      <label class="alan">
        Süre (dakika)
        <input
          type="number"
          inputMode="numeric"
          min="1"
          value={sure}
          onInput={(e) => setSure(e.currentTarget.valueAsNumber || 0)}
        />
      </label>
      <label class="alan">
        Malzemeler
        <textarea
          rows={3}
          value={malzeme}
          placeholder="200 g tavuk, 1 soğan, 10 g zeytinyağı"
          onInput={(e) => setMalzeme(e.currentTarget.value)}
        />
      </label>
      <p class="soluk">
        {t.malzemeler.map((m) => `${miktarYaz(m.miktar, m.birim)} ${m.ad}`).join(', ')}
      </p>
      <label class="alan">
        Yapılışı, her satıra bir adım
        <textarea rows={4} value={yapilis} onInput={(e) => setYapilis(e.currentTarget.value)} />
      </label>
      <div class="alt-cubuk">
        <button
          type="button"
          class="dugme"
          disabled={!tamam}
          onClick={() => {
            const kayit = { id: `k-${crypto.randomUUID()}`, ad: ad.trim(), sure, malzeme, yapilis };
            if (
              degistir(
                { ...durum, tarifler: [...(durum.tarifler ?? []), kayit] },
                `${kayit.ad} kaydedildi.`,
              )
            )
              kapat();
          }}
        >
          Kaydet
        </button>
      </div>
    </Pencere>
  );
}
