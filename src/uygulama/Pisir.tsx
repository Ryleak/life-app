import { useRef, useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import { tarifMakro } from '../lib/diyet';
import { eksikler, gunKaydi, gununOgunleri } from '../lib/gunluk';
import { miktarYaz } from '../lib/katalog';
import { pisirilecekler, yemegiBirak, yemegiSec } from '../lib/ogunYemek';
import { haftaninGunu } from '../lib/program';
import type { UygulamaTarifi } from '../lib/oneri';
import { tarifBilgisi } from './BunuYap';
import Kart from './Kart';
import { MakroSatiri, tarifListesi } from './Ogunler';
import type { EkranOzellik } from './ortak';
import Tabak from './Tabak';

const KAYDIRMA = 60;
const SONUC = 20;

/** Öğün için yemekler tek tek gezilir; arama bütün tariflerde yapılır. */
export default function Pisir(p: EkranOzellik & { site: UygulamaTarifi[] | null; ad: string }) {
  const { durum, bugun, degistir, site } = p;
  const geri = adresYap('is', `ogun:${p.ad}`);
  const kayit = gunKaydi(durum, bugun);
  const [arama, setArama] = useState('');
  /** Gösterilen tarif; boşsa ilk öneri ya da arama sonuçları. */
  const [id, setId] = useState<string | null>(kayit.yemek?.[p.ad] ?? null);
  const bas = useRef<number | null>(null);
  const ust = useRef<HTMLElement>(null);

  const o = gununOgunleri(durum, haftaninGunu(bugun)).find((x) => x.ad === p.ad);
  if (!o) return <Kart href="#bugun" ad="Bu öğün programda yok" ozet="Bugüne dön" />;
  if (site === null) return <p class="soluk">Tarifler yükleniyor…</p>;

  const araniyor = arama.trim() !== '';
  const liste = pisirilecekler(
    o,
    tarifListesi(durum, site),
    durum.stok ?? [],
    bugun,
    arama,
    kayit.yemek?.[p.ad],
  );
  const yer = Math.max(
    0,
    liste.findIndex((x) => x.tarif.id === id),
  );
  const acik = araniyor && id === null ? undefined : liste[yer];
  const git = (adim: number) => {
    setId(liste[(yer + adim + liste.length) % liste.length]?.tarif.id ?? null);
    ust.current?.scrollIntoView({ block: 'nearest' });
  };
  const yok = acik ? eksikler(durum.stok ?? [], acik.malzemeler, bugun) : [];
  const secili = kayit.yemek?.[p.ad];

  return (
    <>
      <label class="alan">
        Yemek ya da malzeme ara
        <input
          type="search"
          value={arama}
          placeholder="tavuk, omlet, makarna"
          onInput={(e) => {
            setArama(e.currentTarget.value);
            setId(null);
          }}
        />
      </label>
      {liste.length === 0 && (
        <section class="kutu">
          <h2>{araniyor ? 'Uyan yemek yok' : 'Bu öğüne hazır öneri yok'}</h2>
          <p class="soluk">
            {araniyor
              ? 'Başka bir yemek ya da malzeme yaz.'
              : 'Bu malzemelerle yapılan tarif bulunamadı. Yukarıdan bütün tariflerde arayabilirsin.'}
          </p>
        </section>
      )}
      {araniyor && id === null && liste.length > 0 && (
        <>
          <p class="soluk">{liste.length} yemek bulundu.</p>
          <ul class="liste sonuclar">
            {liste.slice(0, SONUC).map(({ tarif: t }) => (
              <li key={t.id}>
                <button type="button" class="kart" onClick={() => setId(t.id)}>
                  <Tabak urunler={t.malzemeler.map((m) => m.urun)} />
                  <span>
                    <b>{t.ad}</b>
                    <small>
                      {t.sure} dk · {tarifMakro(t, durum.besin).protein} g protein
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {acik && (
        <section
          ref={ust}
          class="kutu pisirme"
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
          <div class="hafta-bas">
            <button
              type="button"
              aria-label="Önceki yemek"
              disabled={liste.length < 2}
              onClick={() => git(-1)}
            >
              ‹
            </button>
            <p class="soluk" aria-live="polite">
              {yer + 1} / {liste.length}
              {acik.tarif.id === secili && ', seçtiğin'}
            </p>
            <button
              type="button"
              aria-label="Sonraki yemek"
              disabled={liste.length < 2}
              onClick={() => git(1)}
            >
              ›
            </button>
          </div>
          <div class="ogun-bas">
            <Tabak urunler={acik.malzemeler.map((m) => m.urun)} />
            <div>
              <h2>{acik.tarif.ad}</h2>
              <p class="soluk">{tarifBilgisi(acik.tarif)}</p>
            </div>
          </div>
          <MakroSatiri makro={acik.makro(durum.besin)} />
          <div class="ikili">
            <button
              type="button"
              class="dugme"
              onClick={() => {
                if (degistir(yemegiSec(durum, bugun, o, acik), `${o.ad}: ${acik.tarif.ad}.`))
                  location.hash = geri;
              }}
            >
              Bunu yapacağım
            </button>
            <button
              type="button"
              class="dugme ikincil"
              disabled={liste.length < 2}
              onClick={() => git(1)}
            >
              Sonraki
            </button>
          </div>
          {araniyor && (
            <button type="button" class="dugme ikincil" onClick={() => setId(null)}>
              Arama sonuçlarına dön
            </button>
          )}
          <p class="soluk">{acik.tarif.ozet}</p>
          {acik.uyuyor ? (
            acik.yok.length > 0 && (
              <p class="uyari">Programında yok: {acik.yok.map((m) => m.ad).join(', ')}</p>
            )
          ) : (
            <p class="uyari">
              Programındaki öğünün yerine geçer: bugün bunun malzemesi düşer, eksiği alışverişe
              girer.
            </p>
          )}
          <h2>Malzemeler</h2>
          <ul class="malzeme">
            {acik.malzemeler.map((m, i) => (
              <li key={i}>
                <span>
                  {m.ad}
                  {yok.includes(m) ? (
                    <small class="kotu"> Mutfakta yetmiyor</small>
                  ) : (
                    <small class="iyi"> Var</small>
                  )}
                </span>
                {m.miktar !== null && <b>{miktarYaz(m.miktar, m.birim)}</b>}
              </li>
            ))}
          </ul>
          <h2>Yapılışı</h2>
          <ol class="adimlar">
            {acik.tarif.adimlar.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ol>
        </section>
      )}
      {secili && (
        <button
          type="button"
          class="dugme ikincil"
          onClick={() => {
            if (degistir(yemegiBirak(durum, bugun, o.ad), `${o.ad}: programdaki haline döndü.`))
              location.hash = geri;
          }}
        >
          Seçimi kaldır, programdaki gibi ye
        </button>
      )}
    </>
  );
}
