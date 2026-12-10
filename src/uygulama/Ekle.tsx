import { useState } from 'preact/hooks';
import { elleEkle, sepetAnahtari } from '../lib/alisveris';
import { ayristir, miktarAdimi, secimUygula, type Satir } from '../lib/ayristir';
import type { Durum } from '../lib/depo';
import { duzle, miktarYaz, urunler, YERLER, type Yer } from '../lib/katalog';
import { sayacArtir, sikAlinanlar, stogaEkle } from '../lib/stok';
import Cizim from './Cizim';
import Pencere from './Pencere';

type Sekme = Yer | 'favori';
const SEKMELER = Object.entries({ favori: 'Favoriler', ...YERLER }) as [Sekme, string][];
const YER_RESMI: Record<Yer, string> = {
  buzdolabi: 'sut',
  sebzelik: 'domates',
  dondurucu: 'donuk-meyve',
  kiler: 'pirinc',
  arac: 'tencere',
  temizlik: 'bulasik-deterjani',
};
const SIRALI = Object.entries(urunler).sort((a, b) => a[1].ad.localeCompare(b[1].ad, 'tr'));

export default function Ekle({
  durum,
  bugun,
  degistir,
  kapat,
  sepete = false,
}: {
  durum: Durum;
  bugun: string;
  degistir: (yeni: Durum, metin?: string) => boolean;
  kapat: () => void;
  /** Mutfak yerine alışveriş listesine ekler. */
  sepete?: boolean;
}) {
  const [metin, setMetin] = useState('');
  const [sekme, setSekme] = useState<Sekme | null>(null);
  const [reyon, setReyon] = useState<string | null>(null);
  const [secili, setSecili] = useState<Satir[]>([]);
  const [aktif, setAktif] = useState<string | null>(null);
  // Belirsiz satır için yapılan seçim, satırın yazılışına göre hatırlanır.
  const [secimler, setSecimler] = useState<ReadonlyMap<string, string | null>>(new Map());

  const favori = durum.favoriUrunler ?? [];
  const aranan = duzle(metin).trim();
  const bulunan = aranan
    ? SIRALI.filter(([, u]) => duzle([u.ad, ...u.esAd].join(' ')).includes(aranan)).map(
        ([id]) => id,
      )
    : [];
  const okunan = ayristir(metin, bugun).map((s) => {
    const secim = secimler.get(s.ham);
    return secim === undefined ? s : secimUygula(s, secim, bugun);
  });
  // Tek kelime aramadır; miktar, birden çok ürün ya da katalogda olmayan ad ise eklenecek yazıdır.
  const yazildi =
    okunan.length > 1 || okunan.some((s) => s.miktarVar) || (aranan !== '' && bulunan.length === 0);
  const yazilan = yazildi ? okunan : [];
  const hazirYazi = yazilan.filter((s) => s.sorun === null);

  const birlestir = (eski: Satir[], yeni: Satir[]) => {
    const l = new Map(eski.map((s) => [sepetAnahtari(s), s]));
    for (const s of yeni) l.set(sepetAnahtari(s), s);
    return [...l.values()];
  };
  const eklenecek = birlestir(secili, hazirYazi);
  const aktifSatir = secili.find((s) => sepetAnahtari(s) === aktif);

  function urunSec(id: string, ad: string) {
    if (!secili.some((s) => s.urun === id)) {
      const s = ayristir(ad, bugun)[0];
      if (!s) return;
      setSecili([...secili, s]);
    }
    setAktif(id);
  }
  function miktarYap(s: Satir, miktar: number) {
    const k = sepetAnahtari(s);
    setSecili(
      secili.flatMap((x) => (sepetAnahtari(x) !== k ? [x] : miktar > 0 ? [{ ...x, miktar }] : [])),
    );
  }
  function yaziyiAl() {
    const son = hazirYazi.at(-1);
    if (!son) return;
    setSecili(eklenecek);
    setAktif(sepetAnahtari(son));
    // Anlaşılmayanlar kaybolmasın diye yazı alanında kalır.
    setMetin(
      yazilan
        .filter((s) => s.sorun !== null)
        .map((s) => s.ham)
        .join(', '),
    );
  }
  function ekle() {
    const ilk = eklenecek[0];
    if (!ilk) return;
    const tamam = degistir(
      sepete
        ? elleEkle(durum, eklenecek)
        : {
            ...durum,
            stok: stogaEkle(durum.stok ?? [], eklenecek),
            sayac: sayacArtir(durum.sayac ?? {}, eklenecek),
          },
      eklenecek.length === 1 ? `${ilk.ad} eklendi.` : `${eklenecek.length} ürün eklendi.`,
    );
    if (tamam) kapat();
  }

  // Önce yer, kalabalıksa sonra reyon seçilir; yalnız seçilen kısım görünür.
  const favoriler = [...new Set([...favori, ...sikAlinanlar(durum.sayac ?? {})])];
  const yerdeki = SIRALI.filter(([, u]) => u.yer === sekme);
  const kacUrun = (r: string) => yerdeki.filter(([, u]) => u.reyon === r).length;
  const reyonlar = [...new Set(yerdeki.map(([, u]) => u.reyon))].sort(
    (a, b) => kacUrun(b) - kacUrun(a),
  );
  const secilenReyon = reyon ?? reyonlar[0];
  const gorunen = aranan
    ? bulunan
    : sekme === 'favori'
      ? favoriler
      : yerdeki.filter(([, u]) => u.reyon === secilenReyon).map(([id]) => id);
  const yereGit = (k: Sekme | null) => {
    setSekme(k);
    setReyon(null);
  };

  const karo = (id: string) => {
    const u = urunler[id];
    const s = secili.find((x) => x.urun === id);
    return (
      u && (
        <button
          key={id}
          type="button"
          class="karo"
          aria-pressed={s !== undefined}
          onClick={() => urunSec(id, u.ad)}
        >
          <Cizim urun={id} />
          <b>{u.ad}</b>
          {s && <small>{miktarYaz(s.miktar, s.birim)}</small>}
        </button>
      )
    );
  };

  return (
    <Pencere
      baslik={
        sekme === null
          ? sepete
            ? 'Listeye ekle'
            : 'Nereye ekleyelim?'
          : sekme === 'favori'
            ? 'Favoriler'
            : YERLER[sekme]
      }
      geri={sekme === null ? undefined : () => yereGit(null)}
      kapat={kapat}
      tam
      birakma={secili.length > 0 ? 'Seçtiklerin eklenmedi. Yine de kapatılsın mı?' : undefined}
      ust={
        <>
          <form
            class="alan ara"
            onSubmit={(e) => {
              e.preventDefault();
              yaziyiAl();
              (document.activeElement as HTMLElement | null)?.blur();
            }}
          >
            <input
              type="search"
              aria-label="Ürün ara ya da yaz"
              placeholder="Ara ya da yaz: 2 kg tavuk"
              autocomplete="off"
              enterkeyhint="done"
              value={metin}
              onInput={(e) => setMetin(e.currentTarget.value)}
            />
          </form>
          {!aranan && reyonlar.length > 1 && (
            <div class="serit" role="group" aria-label="Reyon">
              {reyonlar.map((x) => (
                <button
                  key={x}
                  type="button"
                  aria-pressed={x === secilenReyon}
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
          {aktifSatir && (
            <MiktarAyari
              s={aktifSatir}
              yap={(n) => miktarYap(aktifSatir, n)}
              favori={aktifSatir.urun !== null && favori.includes(aktifSatir.urun)}
              favoriYap={() => {
                const id = aktifSatir.urun;
                if (id !== null)
                  degistir({
                    ...durum,
                    favoriUrunler: favori.includes(id)
                      ? favori.filter((x) => x !== id)
                      : [...favori, id],
                  });
              }}
            />
          )}
          <button type="button" class="dugme" disabled={eklenecek.length === 0} onClick={ekle}>
            {eklenecek.length === 0
              ? 'Ürün seç'
              : `${eklenecek.length} ürünü ${sepete ? 'listeye' : 'mutfağa'} ekle`}
          </button>
        </>
      }
    >
      {yazilan.length > 0 && (
        <ul class="liste">
          {yazilan.map((s, i) => (
            <li key={i}>
              <div class="satir">
                <Cizim urun={s.urun} />
                <span>
                  <b>{s.ad || s.ham}</b>
                  {s.sorun ? (
                    <small class="kotu">{s.sorun}</small>
                  ) : (
                    <small>{miktarYaz(s.miktar, s.birim)}</small>
                  )}
                </span>
              </div>
              {s.adaylar.length > 0 && (
                <div class="cipler">
                  {s.adaylar.map((id) => (
                    <button
                      key={id}
                      type="button"
                      class="cip"
                      onClick={() => setSecimler(new Map(secimler).set(s.ham, id))}
                    >
                      {urunler[id]?.ad}
                    </button>
                  ))}
                  <button
                    type="button"
                    class="cip"
                    onClick={() => setSecimler(new Map(secimler).set(s.ham, null))}
                  >
                    Yeni: {s.ad}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {yazilan.length === 0 && !aranan && sekme === null && (
        <div class="yerler">
          {SEKMELER.map(([k, ad]) => {
            const resim = k === 'favori' ? favoriler[0] : YER_RESMI[k];
            return (
              <button key={k} type="button" class="karo yer" onClick={() => yereGit(k)}>
                <Cizim urun={resim ?? null} />
                <b>{ad}</b>
              </button>
            );
          })}
        </div>
      )}
      {yazilan.length === 0 && (aranan || sekme !== null) && (
        <div class="karolar">{gorunen.map(karo)}</div>
      )}
    </Pencere>
  );
}

function MiktarAyari({
  s,
  yap,
  favori,
  favoriYap,
}: {
  s: Satir;
  yap: (n: number) => void;
  favori: boolean;
  favoriYap: () => void;
}) {
  const adim = miktarAdimi(s);
  return (
    <div class="miktar-ayar">
      {s.urun !== null && (
        <button
          type="button"
          class="yildiz"
          aria-label={`${s.ad} favori`}
          aria-pressed={favori}
          onClick={favoriYap}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" />
          </svg>
        </button>
      )}
      <b>{s.ad}</b>
      <button
        type="button"
        class="kucuk-dugme"
        aria-label={s.miktar <= adim ? `${s.ad} çıkar` : 'Azalt'}
        onClick={() => yap(s.miktar - adim)}
      >
        {s.miktar <= adim ? 'Çıkar' : '−'}
      </button>
      <label>
        <input
          type="number"
          inputMode="numeric"
          min="1"
          aria-label={`${s.ad} miktarı`}
          value={s.miktar}
          onInput={(e) => {
            const n = e.currentTarget.valueAsNumber;
            if (n > 0) yap(n);
          }}
        />
        {s.birim}
      </label>
      <button
        type="button"
        class="kucuk-dugme"
        aria-label="Artır"
        onClick={() => yap(s.miktar + adim)}
      >
        +
      </button>
    </div>
  );
}
