import { useState } from 'preact/hooks';
import {
  diyetHedefi,
  ELLE_SINIR,
  elleOku,
  HAREKET,
  HEDEF,
  hedefeUygun,
  KAYNAKLAR,
  LIF_GRAM,
  listeDisi,
  ogunBasina,
  tabaklar,
  tarifMakro,
  urunBesini,
  yenir,
  type Hareket,
  type Hedef,
  type Profil,
} from '../lib/diyet';
import { duzle, miktarYaz, urunler } from '../lib/katalog';
import { kendiTarifi, type UygulamaTarifi } from '../lib/oneri';
import type { Makro } from '../lib/program';
import Cizim from './Cizim';
import { MakroSatiri } from './Ogunler';
import type { EkranOzellik } from './ortak';
import { yasakli } from '../lib/istemem';
import Pencere from './Pencere';
import Tabak from './Tabak';

/** Hedef girilmediyse tabaklar bu ölçüyle hazırlanır. */
const GENEL_OGUN: Makro = { kcal: 550, protein: 40, karb: 55, yag: 18 };
const TARIF_SAYISI = 10;

const YIYECEK = Object.entries(urunler)
  .filter(([id]) => yenir(id))
  .sort((a, b) => a[1].ad.localeCompare(b[1].ad, 'tr'));
const REYONLAR = [...new Set(YIYECEK.map(([, u]) => u.reyon))];

export default function Diyet(p: EkranOzellik & { site: UygulamaTarifi[] | null }) {
  const { durum, degistir, site } = p;
  const [pencere, setPencere] = useState<'profil' | 'yiyecek' | null>(null);
  const [elleAcik, setElleAcik] = useState(false);
  const [besin, setBesin] = useState<string | null>(null);
  const diyet = durum.diyet ?? {};
  const { profil, elle } = diyet;
  const yalniz = diyet.yalniz ?? [];
  const ozel = durum.besin ?? {};
  const hedef = diyetHedefi(diyet);
  const ogun = hedef?.makro ? ogunBasina(hedef.makro, hedef.ogun) : null;

  const yasak = yasakli(durum.istemem);
  const yenenler = yalniz.filter((id) => !yasak.has(id));
  const oneri = tabaklar(yenenler, ogun ?? GENEL_OGUN, 3, ozel);
  const tarifler = [...(durum.tarifler ?? []).map(kendiTarifi), ...(site ?? [])]
    .map((t) => ({ t, yok: listeDisi(t, yalniz) }))
    .filter(({ yok }) => yok.length <= 1)
    .map((x) => ({ ...x, uygun: ogun !== null && hedefeUygun(x.t, ogun, ozel) }))
    .sort(
      (a, b) =>
        a.yok.length - b.yok.length || Number(b.uygun) - Number(a.uygun) || a.t.sure - b.t.sure,
    )
    .slice(0, TARIF_SAYISI);

  return (
    <>
      <section class="kutu">
        <h2>Günlük hedefim</h2>
        {!hedef && (
          <p class="soluk">
            İsteğe bağlı. Diyetisyeninin ya da hocanın verdiği değerleri kendin yaz ya da boy, kilo
            ve hedefini gir, hesaplansın.
          </p>
        )}
        {elle && <p class="soluk">Kendi girdiğin hedef.</p>}
        {hedef?.sorun && <p class="kotu">{hedef.sorun}</p>}
        {hedef?.makro && (
          <>
            <p class="hedef">
              <b>{hedef.makro.kcal.toLocaleString('tr')}</b> kcal
            </p>
            <dl class="makrolar">
              {(
                [
                  ['Protein', hedef.makro.protein],
                  ['Karbonhidrat', hedef.makro.karb],
                  ['Yağ', hedef.makro.yag],
                  ['Lif', LIF_GRAM],
                ] as const
              ).map(([ad, n]) => (
                <div key={ad}>
                  <dt>{ad}</dt>
                  <dd>{n} g</dd>
                </div>
              ))}
            </dl>
            {ogun && (
              <p class="soluk">
                Öğün başına yaklaşık {ogun.kcal} kcal, {ogun.protein} g protein.
              </p>
            )}
            {!elle && (
              <p class="soluk">
                Tahmindir, sende %10 kadar sapabilir. Böbrek hastalığı, şeker, ilaç, hamilelik ya da
                emzirme varsa uygulamadan önce doktoruna danış.
              </p>
            )}
            {!elle && (
              <details>
                <summary>Nasıl hesaplandı?</summary>
                <ul>
                  {KAYNAKLAR.map(([ad, adres]) => (
                    <li key={adres}>
                      <a href={adres} target="_blank" rel="noreferrer">
                        {ad}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </>
        )}
        {elleAcik ? (
          <ElleForm {...p} kapat={() => setElleAcik(false)} />
        ) : (
          <div class="ikili">
            <button
              type="button"
              class={hedef ? 'dugme ikincil' : 'dugme'}
              onClick={() => setElleAcik(true)}
            >
              {elle ? 'Değiştir' : 'Kendim gireceğim'}
            </button>
            {elle ? (
              <button
                type="button"
                class="dugme ikincil"
                onClick={() =>
                  degistir({ ...durum, diyet: { ...diyet, elle: undefined } }, 'Hedef kaldırıldı.')
                }
              >
                Kaldır
              </button>
            ) : (
              <button type="button" class="dugme ikincil" onClick={() => setPencere('profil')}>
                {profil ? 'Yeniden hesapla' : 'Hesapla'}
              </button>
            )}
          </div>
        )}
        {profil && !elle && !elleAcik && (
          <button
            type="button"
            class="dugme ikincil"
            onClick={() =>
              degistir({ ...durum, diyet: { ...diyet, profil: undefined } }, 'Hedef kaldırıldı.')
            }
          >
            Hesaplananı kaldır
          </button>
        )}
      </section>

      <section class="kutu">
        <h2>Sadece bunları yiyeceğim</h2>
        <p class="soluk">
          {yalniz.length === 0
            ? 'Yiyeceklerini işaretle, yalnız onlarla yapılanlar önerilsin.'
            : yalniz
                .map((id) => urunler[id]?.ad)
                .filter(Boolean)
                .join(', ')}
        </p>
        <div class={yalniz.length > 0 ? 'ikili' : ''}>
          <button
            type="button"
            class={yalniz.length > 0 ? 'dugme ikincil' : 'dugme'}
            onClick={() => setPencere('yiyecek')}
          >
            {yalniz.length > 0 ? 'Değiştir' : 'Yiyeceklerimi işaretle'}
          </button>
          {yalniz.length > 0 && (
            <button
              type="button"
              class="dugme ikincil"
              onClick={() =>
                degistir({ ...durum, diyet: { ...diyet, yalniz: [] } }, 'İşaretler kaldırıldı.')
              }
            >
              Temizle
            </button>
          )}
        </div>
      </section>

      {yalniz.length > 0 && (
        <>
          <h2>Sana göre tabaklar</h2>
          {oneri.length === 0 && (
            <p class="soluk">
              Tabak için et, balık, yumurta, lor ya da bakliyat gibi bir protein kaynağı işaretle.
            </p>
          )}
          {oneri.map((t) => (
            <section key={t.id} class="kutu">
              <div class="satir">
                <Tabak urunler={t.malzemeler.map((m) => m.urun)} />
                <span>
                  <b>{t.ad}</b>
                  <small>
                    {t.malzemeler.map((m) => `${miktarYaz(m.miktar, m.birim)} ${m.ad}`).join(', ')}
                  </small>
                </span>
              </div>
              <MakroSatiri makro={t.makro} />
              <button
                type="button"
                class="dugme ikincil"
                onClick={() =>
                  degistir(
                    {
                      ...durum,
                      sepet: {
                        ...durum.sepet,
                        tarifler: {
                          ...durum.sepet?.tarifler,
                          [t.id]: { ad: t.ad, malzemeler: t.malzemeler },
                        },
                      },
                    },
                    'Pişireceklerine eklendi; eksikleri alışveriş listesinde.',
                  )
                }
              >
                Bunu pişireceğim
              </button>
            </section>
          ))}
          {oneri.length > 0 && (
            <p class="soluk">Çiğ ve kuru tartıya göre, bir öğünlük{ogun ? '' : ' genel ölçü'}.</p>
          )}

          <h2>Bunlarla yapılan tarifler</h2>
          {site !== null && tarifler.length === 0 && (
            <p class="soluk">Uyan tarif yok. Birkaç yiyecek daha işaretle.</p>
          )}
          <ul class="liste">
            {tarifler.map(({ t, yok, uygun }) => (
              <li key={t.id}>
                <a class="kutu tarif" href={`#tarif-${t.id}`}>
                  <Tabak urunler={t.malzemeler.map((m) => m.urun)} />
                  <span>
                    <b>{t.ad}</b>
                    <MakroSatiri makro={tarifMakro(t, ozel)} />
                    {yok.length > 0 ? (
                      <small class="uyari">Listende yok: {yok.map((m) => m.ad).join(', ')}</small>
                    ) : (
                      <small class="iyi">Hepsi listende{uygun ? ', hedefine uygun' : ''}</small>
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p class="soluk">Baharat, limon, soğan, sarımsak ve zeytinyağı serbest sayılır.</p>
        </>
      )}
      {yalniz.length > 0 && (
        <section class="kutu">
          <details>
            <summary>Besin değerleri</summary>
            <p class="soluk">
              Markaya göre değişir. Paketteki değer farklıysa dokunup yaz; hesaplar ona göre çıkar.
            </p>
            <ul class="liste">
              {yalniz.map((id) => {
                const u = urunler[id];
                const b = urunBesini(id, ozel);
                return (
                  u && (
                    <li key={id}>
                      <button type="button" class="satir" onClick={() => setBesin(id)}>
                        <Cizim urun={id} />
                        <span>
                          <b>{u.ad}</b>
                          <small>
                            {b.protein} g protein, {b.karb} g karb, {b.yag} g yağ
                          </small>
                        </span>
                        {(b.yaklasik || b.yazildi) && (
                          <small class={b.yazildi ? 'iyi' : 'uyari'}>
                            {b.yazildi ? 'Paketten' : 'Yaklaşık'}
                          </small>
                        )}
                      </button>
                    </li>
                  )
                );
              })}
            </ul>
          </details>
        </section>
      )}
      {besin !== null && (
        <BesinPenceresi {...p} key={besin} id={besin} kapat={() => setBesin(null)} />
      )}
      {pencere === 'profil' && <ProfilPenceresi {...p} kapat={() => setPencere(null)} />}
      {pencere === 'yiyecek' && <YiyecekPenceresi {...p} kapat={() => setPencere(null)} />}
    </>
  );
}

const sayi = (s: string) => Number(s.trim().replace(',', '.'));

function ProfilPenceresi({ durum, degistir, kapat }: EkranOzellik & { kapat: () => void }) {
  const eski = durum.diyet?.profil;
  const [cinsiyet, setCinsiyet] = useState<Profil['cinsiyet'] | null>(eski?.cinsiyet ?? null);
  const [yazi, setYazi] = useState({
    yas: String(eski?.yas ?? ''),
    boy: String(eski?.boy ?? ''),
    kilo: String(eski?.kilo ?? ''),
    yagOrani: String(eski?.yagOrani ?? ''),
  });
  const [hareket, setHareket] = useState<Hareket>(eski?.hareket ?? 'hafif');
  const [hedef, setHedef] = useState<Hedef>(eski?.hedef ?? 'ver');
  const [ogun, setOgun] = useState(eski?.ogun ?? 3);

  const ALANLAR = [
    ['yas', 'Yaş', 10, 100],
    ['boy', 'Boy (cm)', 120, 230],
    ['kilo', 'Kilo (kg)', 30, 300],
    ['yagOrani', 'Yağ oranı % (varsa)', 3, 60],
  ] as const;
  const hatali = ALANLAR.filter(([k, , az, cok]) => {
    if (yazi[k].trim() === '') return k !== 'yagOrani';
    const n = sayi(yazi[k]);
    return !(n >= az && n <= cok);
  });
  const tamam = cinsiyet !== null && hatali.length === 0;

  return (
    <Pencere
      baslik="Hedefimi hesapla"
      kapat={kapat}
      alt={
        <button
          type="button"
          class="dugme"
          disabled={!tamam}
          onClick={() => {
            if (cinsiyet === null) return;
            const profil: Profil = {
              cinsiyet,
              yas: sayi(yazi.yas),
              boy: sayi(yazi.boy),
              kilo: sayi(yazi.kilo),
              yagOrani: yazi.yagOrani.trim() ? sayi(yazi.yagOrani) : null,
              hareket,
              hedef,
              ogun,
            };
            if (degistir({ ...durum, diyet: { ...durum.diyet, profil } })) kapat();
          }}
        >
          Hesapla
        </button>
      }
    >
      <p class="soluk">Bilgilerin yalnız bu cihazda durur.</p>
      <div class="ikili">
        {(
          [
            ['kadin', 'Kadın'],
            ['erkek', 'Erkek'],
          ] as const
        ).map(([k, ad]) => (
          <button
            key={k}
            type="button"
            class={cinsiyet === k ? 'dugme' : 'dugme ikincil'}
            aria-pressed={cinsiyet === k}
            onClick={() => setCinsiyet(k)}
          >
            {ad}
          </button>
        ))}
      </div>
      <div class="ikili">
        {ALANLAR.map(([k, ad, az, cok]) => {
          const yanlis = yazi[k] !== '' && hatali.some(([h]) => h === k);
          return (
            <label key={k} class="alan">
              {ad}
              <input
                type="text"
                inputMode="decimal"
                autocomplete="off"
                value={yazi[k]}
                onInput={(e) => {
                  const v = e.currentTarget.value;
                  setYazi((y) => ({ ...y, [k]: v }));
                }}
              />
              {yanlis && (
                <small class="kotu">
                  {az} ile {cok} arası yaz
                </small>
              )}
            </label>
          );
        })}
      </div>
      <label class="alan">
        Hedefim
        <select value={hedef} onChange={(e) => setHedef(e.currentTarget.value as Hedef)}>
          {Object.entries(HEDEF).map(([k, [ad]]) => (
            <option key={k} value={k}>
              {ad}
            </option>
          ))}
        </select>
      </label>
      <label class="alan">
        Hareketim
        <select value={hareket} onChange={(e) => setHareket(e.currentTarget.value as Hareket)}>
          {Object.entries(HAREKET).map(([k, [ad]]) => (
            <option key={k} value={k}>
              {ad}
            </option>
          ))}
        </select>
      </label>
      <label class="alan">
        Günde kaç öğün
        <select value={ogun} onChange={(e) => setOgun(Number(e.currentTarget.value))}>
          {[2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
    </Pencere>
  );
}

const ELLE_ALANLAR = [
  ['kcal', 'Kalori (kcal)'],
  ['protein', 'Protein (g)'],
  ['karb', 'Karbonhidrat (g)'],
  ['yag', 'Yağ (g)'],
] as const;

/** Sayfanın içinde açılır; açılır pencere yok. */
function ElleForm({ durum, degistir, kapat }: EkranOzellik & { kapat: () => void }) {
  const eski = durum.diyet?.elle;
  const [yazi, setYazi] = useState({
    kcal: eski ? String(eski.kcal) : '',
    protein: eski ? String(eski.protein) : '',
    karb: eski ? String(eski.karb) : '',
    yag: eski ? String(eski.yag) : '',
  });
  const [ogun, setOgun] = useState(eski?.ogun ?? durum.diyet?.profil?.ogun ?? 4);
  const [denendi, setDenendi] = useState(false);
  const sonuc = elleOku(yazi, ogun);
  return (
    <form
      class="elle-form"
      onSubmit={(e) => {
        e.preventDefault();
        setDenendi(true);
        if (!sonuc.hedef) return;
        if (
          degistir({ ...durum, diyet: { ...durum.diyet, elle: sonuc.hedef } }, 'Hedef kaydedildi.')
        )
          kapat();
      }}
    >
      <div class="ikili">
        {ELLE_ALANLAR.map(([k, ad]) => {
          const yanlis = (denendi || yazi[k] !== '') && sonuc.hatali.includes(k);
          return (
            <label key={k} class="alan">
              {ad}
              <input
                type="text"
                inputMode="decimal"
                autocomplete="off"
                value={yazi[k]}
                aria-invalid={yanlis}
                onInput={(e) => {
                  const v = e.currentTarget.value;
                  setYazi((y) => ({ ...y, [k]: v }));
                }}
              />
              {yanlis && (
                <small class="kotu">
                  {ELLE_SINIR[k][0]} ile {ELLE_SINIR[k][1].toLocaleString('tr')} arası yaz
                </small>
              )}
            </label>
          );
        })}
      </div>
      <label class="alan">
        Günde kaç öğün
        <select value={ogun} onChange={(e) => setOgun(Number(e.currentTarget.value))}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <div class="ikili">
        <button type="submit" class="dugme">
          Kaydet
        </button>
        <button type="button" class="dugme ikincil" onClick={kapat}>
          Vazgeç
        </button>
      </div>
    </form>
  );
}

function YiyecekPenceresi({ durum, degistir, kapat }: EkranOzellik & { kapat: () => void }) {
  const [secili, setSecili] = useState<readonly string[]>(durum.diyet?.yalniz ?? []);
  const [reyon, setReyon] = useState(REYONLAR[0]);
  const [metin, setMetin] = useState('');
  const aranan = duzle(metin);
  const gorunen = YIYECEK.filter(([, u]) =>
    aranan ? duzle([u.ad, ...u.esAd].join(' ')).includes(aranan) : u.reyon === reyon,
  );
  const evdeki = [
    ...new Set((durum.stok ?? []).flatMap((s) => (s.urun && yenir(s.urun) ? [s.urun] : []))),
  ];
  return (
    <Pencere
      baslik="Ne yiyeceksin?"
      kapat={kapat}
      tam
      ust={
        <>
          <form
            class="alan ara"
            onSubmit={(e) => {
              e.preventDefault();
              (document.activeElement as HTMLElement | null)?.blur();
            }}
          >
            <input
              type="search"
              aria-label="Yiyecek ara"
              placeholder="Yiyecek ara"
              autocomplete="off"
              enterkeyhint="search"
              value={metin}
              onInput={(e) => {
                setMetin(e.currentTarget.value);
                e.currentTarget.closest('dialog')?.scrollTo(0, 0);
              }}
            />
          </form>
          {!aranan && (
            <div class="serit" role="group" aria-label="Reyon">
              {REYONLAR.map((x) => (
                <button
                  key={x}
                  type="button"
                  aria-pressed={x === reyon}
                  onClick={(e) => {
                    setReyon(x);
                    e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest' });
                    e.currentTarget.closest('dialog')?.scrollTo(0, 0);
                  }}
                >
                  {x}
                </button>
              ))}
            </div>
          )}
        </>
      }
      alt={
        <>
          {evdeki.some((id) => !secili.includes(id)) && (
            <button
              type="button"
              class="dugme ikincil"
              onClick={() => setSecili([...new Set([...secili, ...evdeki])])}
            >
              Mutfaktakileri işaretle
            </button>
          )}
          <button
            type="button"
            class="dugme"
            onClick={() => {
              if (degistir({ ...durum, diyet: { ...durum.diyet, yalniz: [...secili] } })) kapat();
            }}
          >
            {secili.length} yiyeceği kaydet
          </button>
        </>
      }
    >
      {gorunen.length === 0 && <p class="soluk">Böyle bir yiyecek bulunamadı.</p>}
      <div class="karolar">
        {gorunen.map(([id, u]) => (
          <button
            key={id}
            type="button"
            class="karo"
            aria-pressed={secili.includes(id)}
            onClick={() =>
              setSecili((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))
            }
          >
            <Cizim urun={id} />
            <b>{u.ad}</b>
          </button>
        ))}
      </div>
    </Pencere>
  );
}

const BESIN_ALANLARI = ['Protein (g)', 'Karbonhidrat (g)', 'Yağ (g)'];

function BesinPenceresi({
  durum,
  degistir,
  id,
  kapat,
}: EkranOzellik & { id: string; kapat: () => void }) {
  const ozel = durum.besin ?? {};
  const b = urunBesini(id, ozel);
  const [yazi, setYazi] = useState([b.protein, b.karb, b.yag].map(String));
  const u = urunler[id];
  const adet = u?.birim === 'adet';
  const [p = NaN, k = NaN, y = NaN] = yazi.map((x) => (x.trim() ? sayi(x) : NaN));
  const tamam = [p, k, y].every((n) => n >= 0) && (adet || p + k + y <= 100);
  return (
    <Pencere
      baslik={u?.ad ?? id}
      kapat={kapat}
      alt={
        <button
          type="button"
          class="dugme"
          disabled={!tamam}
          onClick={() => {
            if (degistir({ ...durum, besin: { ...ozel, [id]: [p, k, y] } })) kapat();
          }}
        >
          Kaydet
        </button>
      }
    >
      <p class="soluk">
        Pakette yazan {adet ? 'bir tanesinin' : `100 ${u?.birim ?? 'g'}`} değerleri.
      </p>
      {BESIN_ALANLARI.map((ad, i) => (
        <label key={ad} class="alan">
          {ad}
          <input
            type="text"
            inputMode="decimal"
            autocomplete="off"
            value={yazi[i]}
            onFocus={(e) => e.currentTarget.select()}
            onInput={(e) => {
              const v = e.currentTarget.value;
              setYazi((l) => l.map((x, j) => (j === i ? v : x)));
            }}
          />
        </label>
      ))}
      {!tamam && <p class="kotu">Üçüne de sayı yaz; toplamları 100’ü geçemez.</p>}
      {b.yazildi && (
        <button
          type="button"
          class="dugme ikincil"
          onClick={() => {
            const kalan = Object.fromEntries(Object.entries(ozel).filter(([x]) => x !== id));
            if (degistir({ ...durum, besin: kalan })) kapat();
          }}
        >
          Tablodaki değere dön
        </button>
      )}
    </Pencere>
  );
}
