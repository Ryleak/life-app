import { useEffect, useRef, useState } from 'preact/hooks';
import { elleEkle } from '../lib/alisveris';
import { ayristir, miktarSecenekleri, secimUygula, type Satir } from '../lib/ayristir';
import type { Durum } from '../lib/depo';
import { miktarYaz, urunler, YERLER } from '../lib/katalog';
import { sayacArtir, sikAlinanlar, stogaEkle } from '../lib/stok';
import Cizim from './Cizim';
import Pencere from './Pencere';

const tarihYaz = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('tr', { day: 'numeric', month: 'short' });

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
  // Belirsiz satır için yapılan seçim, satırın yazılışına göre hatırlanır.
  const [secimler, setSecimler] = useState<ReadonlyMap<string, string | null>>(new Map());
  const [miktarlar, setMiktarlar] = useState<ReadonlyMap<string, number>>(new Map());
  const alan = useRef<HTMLTextAreaElement>(null);
  useEffect(() => alan.current?.focus(), []);

  const satirlar = ayristir(metin, bugun).map((s) => {
    const secim = secimler.get(s.ham);
    const y = secim === undefined ? s : secimUygula(s, secim, bugun);
    const miktar = miktarlar.get(s.ham);
    return miktar === undefined ? y : { ...y, miktar, miktarVar: true };
  });
  const hazir = satirlar.filter((s) => s.sorun === null);
  const sec = (s: Satir, secim: string | null) => setSecimler(new Map(secimler).set(s.ham, secim));

  const miktarSec = (s: Satir, miktar: number) =>
    setMiktarlar(new Map(miktarlar).set(s.ham, miktar));
  const favori = durum.favoriUrunler ?? [];
  const onerilen = [...new Set([...favori, ...sikAlinanlar(durum.sayac ?? {})])].filter(
    (id) => !satirlar.some((s) => s.urun === id),
  );

  function ekle(eklenecek: Satir[]) {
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
    if (!tamam) return;
    // Anlaşılmayanlar kaybolmasın diye yazı alanında kalır.
    const kalan = satirlar.filter((s) => s.sorun !== null).map((s) => s.ham);
    if (kalan.length > 0) setMetin(kalan.join('\n'));
    else kapat();
  }

  return (
    <Pencere baslik={sepete ? 'Listeye ekle' : 'Ürün ekle'} kapat={kapat}>
      <label class="alan">
        Virgülle ayırıp hepsini yaz
        <textarea
          ref={alan}
          rows={2}
          value={metin}
          placeholder="2 kg tavuk, 10 yumurta, süt 3 gün"
          autocomplete="off"
          enterkeyhint="done"
          onInput={(e) => setMetin(e.currentTarget.value)}
          onKeyDown={(e) => {
            // Telefonda satır atlama kalsın; klavyede Ctrl+Enter ekler.
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) ekle(hazir);
          }}
        />
      </label>
      {satirlar.length > 0 && (
        <ul class="liste">
          {satirlar.map((s, i) => (
            <li key={i}>
              <div class="satir">
                <Cizim urun={s.urun} />
                <span>
                  <b>{s.ad || s.ham}</b>
                  {s.sorun ? (
                    <small class="kotu">{s.sorun}</small>
                  ) : (
                    <small>
                      {miktarYaz(s.miktar, s.birim)}
                      {!sepete && `, ${YERLER[s.yer]}`}
                      {!sepete && s.skt && `, ${s.sktTahmini ? 'tahmini ' : ''}${tarihYaz(s.skt)}`}
                    </small>
                  )}
                </span>
              </div>
              {s.sorun === null && (
                <div class="cipler miktar">
                  {miktarSecenekleri(s).map((n) => (
                    <button
                      key={n}
                      type="button"
                      class="cip"
                      aria-pressed={n === s.miktar}
                      onClick={() => miktarSec(s, n)}
                    >
                      {miktarYaz(n, s.birim)}
                    </button>
                  ))}
                  <label class="cip">
                    <input
                      type="number"
                      inputMode="numeric"
                      min="1"
                      aria-label={`${s.ad} miktarı`}
                      value={s.miktar}
                      onInput={(e) => {
                        const n = e.currentTarget.valueAsNumber;
                        if (n > 0) miktarSec(s, n);
                      }}
                    />
                    {s.birim}
                  </label>
                  {s.urun !== null && (
                    <button
                      type="button"
                      class="cip"
                      aria-pressed={favori.includes(s.urun)}
                      onClick={() =>
                        degistir({
                          ...durum,
                          favoriUrunler: favori.includes(s.urun ?? '')
                            ? favori.filter((id) => id !== s.urun)
                            : [...favori, s.urun ?? ''],
                        })
                      }
                    >
                      Favori
                    </button>
                  )}
                </div>
              )}
              {s.adaylar.length > 0 && (
                <div class="cipler">
                  {s.adaylar.map((id) => (
                    <button key={id} type="button" class="cip" onClick={() => sec(s, id)}>
                      {urunler[id]?.ad}
                    </button>
                  ))}
                  <button type="button" class="cip" onClick={() => sec(s, null)}>
                    Yeni: {s.ad}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {onerilen.length > 0 && (
        <>
          <h2>Favoriler</h2>
          <div class="cipler">
            {onerilen.map((id) => {
              const u = urunler[id];
              return (
                u && (
                  <button
                    key={id}
                    type="button"
                    class="cip"
                    onClick={() => {
                      // Hemen eklenmez; miktarı seçilsin diye listeye yazılır.
                      const onceki = metin.replace(/[,\s]+$/, '');
                      setMetin(onceki ? `${onceki}, ${u.ad}` : u.ad);
                    }}
                  >
                    <Cizim urun={id} />
                    {u.ad}
                  </button>
                )
              );
            })}
          </div>
        </>
      )}
      {satirlar.length > 0 && (
        <div class="alt-cubuk">
          <button
            type="button"
            class="dugme"
            disabled={hazir.length === 0}
            onClick={() => ekle(hazir)}
          >
            {hazir.length > 0 ? `${hazir.length} ürünü ekle` : 'Önce ürünü seç'}
          </button>
        </div>
      )}
    </Pencere>
  );
}
