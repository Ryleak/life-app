import { useEffect, useRef, useState } from 'preact/hooks';
import { elleEkle } from '../lib/alisveris';
import { ayristir, secimUygula, type Satir } from '../lib/ayristir';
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
  const alan = useRef<HTMLTextAreaElement>(null);
  useEffect(() => alan.current?.focus(), []);

  const satirlar = ayristir(metin, bugun).map((s) => {
    const secim = secimler.get(s.ham);
    return secim === undefined ? s : secimUygula(s, secim, bugun);
  });
  const hazir = satirlar.filter((s) => s.sorun === null);
  const sec = (s: Satir, secim: string | null) => setSecimler(new Map(secimler).set(s.ham, secim));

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
      {satirlar.length === 0 ? (
        <>
          <p class="soluk">Ya da sık alınanlara dokun, hemen eklensin:</p>
          <div class="cipler">
            {sikAlinanlar(durum.sayac ?? {}).map((id) => {
              const u = urunler[id];
              return (
                u && (
                  <button
                    key={id}
                    type="button"
                    class="cip"
                    onClick={() => ekle(ayristir(u.ad, bugun))}
                  >
                    <Cizim urun={id} />
                    {u.ad}
                  </button>
                )
              );
            })}
          </div>
        </>
      ) : (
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
      {satirlar.length > 0 && (
        <button
          type="button"
          class="dugme yapiskan"
          disabled={hazir.length === 0}
          onClick={() => ekle(hazir)}
        >
          {hazir.length > 0 ? `${hazir.length} ürünü ekle` : 'Önce ürünü seç'}
        </button>
      )}
    </Pencere>
  );
}
