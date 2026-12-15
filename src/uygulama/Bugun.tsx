import { useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import { bugununIsleri, type Is } from '../lib/bugunListe';
import { antrenmanYaz, hepsiniYaz, idmanGunu } from '../lib/antrenman';
import { gunKaydi, gununOgunleri, seciliKalemler, takviyeIsaretle } from '../lib/gunluk';
import { modulAcikMi } from '../lib/modul';
import { ogunBesini } from '../lib/ogunYemek';
import { bosMu } from '../lib/ornek';
import { haftaninGunu, idmanGunuMu, takviyeOku, type Ogun } from '../lib/program';
import {
  gecenGunMetni,
  kalanGun,
  kalanGunMetni,
  rutinDurumu,
  rutinSirala,
  rutinYaptim,
  type Rutin,
} from '../lib/rutin';
import {
  bardak,
  gunlukMakroHedefi,
  icilenSu,
  suEkle,
  suHedefi,
  suYaz,
  yenenToplam,
} from '../lib/takip';
import type { UygulamaTarifi } from '../lib/oneri';
import { sonYedek, yedekSorulsun } from '../lib/yedekHatirlat';
import Karsilama, { OrnekUyarisi } from './Karsilama';
import Kart, { Ok } from './Kart';
import { DisaridaPencere, isaretiKaldir, tarifListesi, yedim } from './Ogunler';
import type { EkranOzellik } from './ortak';
import { antrenmanDurumu, useIdmanBaslat } from './Spor';
import Tabak from './Tabak';
import { Hap } from './Takviye';

function Tik({ bitti }: { bitti: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" />
      {bitti && <path d="M7 12.5l3.2 3.2L17 9" />}
    </svg>
  );
}

export default function Bugun(p: EkranOzellik & { site: UygulamaTarifi[] | null }) {
  const { durum, bugun, degistir } = p;
  const [disari, setDisari] = useState<Ogun | null>(null);
  const kayit = gunKaydi(durum, bugun);
  const ogunler = modulAcikMi(durum.moduller, 'ogunler')
    ? gununOgunleri(durum, haftaninGunu(bugun))
    : [];
  const zamanlar = modulAcikMi(durum.moduller, 'takviye')
    ? takviyeOku(durum.program?.takviye ?? '')
    : [];
  const spor = modulAcikMi(durum.moduller, 'spor')
    ? antrenmanDurumu(durum, bugun)
    : { a: { ad: '', hareketler: [] }, biten: 0, toplam: 0, bitti: false };
  const idmanBaslat = useIdmanBaslat(p);
  const isler = bugununIsleri(
    ogunler,
    zamanlar,
    spor.toplam > 0,
    durum.hatirlatici?.saat,
    idmanGunuMu(durum.program, idmanGunu(durum, bugun)),
  );
  const rutinler = durum.rutinler ?? [];
  const vaktiGelenRutinler = modulAcikMi(durum.moduller, 'rutin')
    ? rutinSirala(
        rutinler.filter((r) => kalanGun(r, bugun) <= 0),
        bugun,
      )
    : [];
  const tarifler = tarifListesi(durum, p.site);

  const rutinTamamla = (r: Rutin) => {
    degistir({ ...durum, rutinler: rutinYaptim(rutinler, r.id, bugun) }, `${r.ad}: bugün yapıldı.`);
  };

  const bittiMi = (x: Is): boolean =>
    x.tur === 'ogun'
      ? (kayit.yenen?.includes(x.ogun.ad) ?? false)
      : x.tur === 'takviye'
        ? (kayit.takviye?.includes(x.zaman.ad) ?? false)
        : spor.bitti;
  const biten = isler.filter(bittiMi).length;
  const yenen = yenenToplam(durum, bugun);
  const hedef = gunlukMakroHedefi(durum);
  const su = icilenSu(durum, bugun);
  const suHedef = suHedefi(durum);

  const tikla = (x: Is) => {
    const bitti = bittiMi(x);
    if (x.tur === 'ogun') {
      if (bitti) isaretiKaldir(p, x.ogun);
      else yedim(p, x.ogun);
    } else if (x.tur === 'takviye') {
      degistir(
        takviyeIsaretle(durum, bugun, x.zaman.ad, x.zaman.icerik),
        bitti ? `${x.zaman.ad}: işaret kalktı.` : `${x.zaman.ad}: alındı.`,
      );
    } else {
      degistir(
        // Set set işaretlenen antrenmanda yalnız bitti bilgisi değişir; setler olduğu gibi kalır.
        spor.biten > 0 && spor.biten < spor.toplam
          ? antrenmanYaz(durum, bugun, { ad: spor.a.ad, bitti: !bitti })
          : hepsiniYaz(durum, bugun, spor.a.hareketler, !bitti),
        bitti ? 'Antrenman işareti kalktı.' : 'Antrenman bitti.',
      );
    }
  };

  const bilgi = (x: Is): { ad: string; alt: string } => {
    if (x.tur === 'ogun') {
      const m = ogunBesini(x.ogun, durum, bugun);
      const yemek = tarifler.find((t) => t.id === kayit.yemek?.[x.ogun.ad]);
      return {
        ad: x.ogun.ad,
        alt: kayit.disarida?.includes(x.ogun.ad)
          ? 'Dışarıda yendi'
          : [m.kcal > 0 ? `${m.kcal} kcal` : '', yemek?.ad ?? ''].filter(Boolean).join(' · '),
      };
    }
    if (x.tur === 'takviye')
      return {
        // Öğünle aynı adı taşıyan takviye zamanı listede karışmasın.
        ad: ogunler.some((o) => o.ad === x.zaman.ad) ? `${x.zaman.ad} takviyesi` : x.zaman.ad,
        alt: x.zaman.icerik.join(', '),
      };
    return {
      ad: spor.a.ad || 'Antrenman',
      alt: `${spor.biten} / ${spor.toplam} set`,
    };
  };

  const rutinBolumu = vaktiGelenRutinler.length > 0 && (
    <section class="modul-grup" aria-label="Ev ve bakım rutinleri">
      <h2 class="modul-grup-baslik">Ev ve bakım ({vaktiGelenRutinler.length})</h2>
      <ul class="rutin-liste">
        {vaktiGelenRutinler.map((r) => {
          const d = rutinDurumu(r, bugun);
          return (
            <li key={r.id} class={`rutin-kart ${d}`}>
              <button
                type="button"
                class="rutin-tik"
                aria-label={`${r.ad}: bugün yaptım`}
                onClick={() => rutinTamamla(r)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                </svg>
              </button>
              <a class="rutin-bag" href={adresYap('rutin-detay', r.id)}>
                <span>
                  <b>{r.ad}</b>
                  <small>{gecenGunMetni(r, bugun)}</small>
                </span>
                <span class={`rutin-etiket ${d}`}>{kalanGunMetni(r, bugun)}</span>
                <Ok />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );

  // Dinlenme gününde de istenen idman başlatılabilir.
  const idmanKarti = spor.toplam === 0 &&
    modulAcikMi(durum.moduller, 'spor') &&
    Object.values(durum.program?.spor ?? {}).some(Boolean) && (
      <Kart href="#spor" ad="İdman başlat" ozet="Programdan istediğin günü seç" />
    );

  // Veri yalnız cihazda durur; kaydı biriken kişiye haftada bir hatırlatılır.
  const yedekKarti = !durum.ornek &&
    yedekSorulsun(Object.keys(durum.gunluk ?? {}), sonYedek(), bugun) && (
      <Kart href="#ayarlar" ad="Yedeğini al" ozet="Verin yalnız bu cihazda duruyor" />
    );

  if (bosMu(durum)) return <Karsilama {...p} />;
  if (isler.length === 0)
    return (
      <>
        <OrnekUyarisi {...p} />
        {rutinBolumu}
        {idmanKarti}
        <section class="kutu">
          <h2>{vaktiGelenRutinler.length > 0 ? 'Günlük programın' : 'Bugün için iş yok'}</h2>
          <p class="soluk">
            Ev rutinlerini ekleyebilir ya da öğün, antrenman ve takviye programını
            yapıştırabilirsin.
          </p>
          <div class="ikili">
            <a class="dugme" href="#rutin">
              Ev rutinleri
            </a>
            <a class="dugme ikincil" href="#ayarlar">
              Program ekle
            </a>
          </div>
        </section>
        {yedekKarti}
      </>
    );

  return (
    <>
      <OrnekUyarisi {...p} />
      <section class="ilerleme" aria-label="Bugünün ilerlemesi">
        <p>
          <b>
            {biten} / {isler.length}
          </b>{' '}
          tamam
        </p>
        <svg class="cubuk" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true">
          <rect width="100" height="6" rx="3" />
          <rect width={(100 * biten) / isler.length} height="6" rx="3" />
        </svg>
      </section>
      <section class="takip" aria-label="Bugün yenen ve içilen">
        {ogunler.length > 0 && (
          <dl class="takip-kutu">
            <dt>
              Kalori{yenen.yaklasik && <span title="Dışarıda yenen tahminle sayıldı"> ~</span>}
            </dt>
            <dd>
              {yenen.kcal}
              {hedef && <small>/ {hedef.kcal}</small>}
            </dd>
          </dl>
        )}
        {ogunler.length > 0 && (
          <dl class="takip-kutu">
            <dt>Protein, g</dt>
            <dd>
              {yenen.protein}
              {hedef && <small>/ {hedef.protein}</small>}
            </dd>
          </dl>
        )}
        <button
          type="button"
          class={`takip-kutu su ${su >= suHedef ? 'tamam' : ''}`}
          aria-label={`Su: ${suYaz(su)} / ${suYaz(suHedef)}. Bir bardak ekle.`}
          onClick={() => {
            const yeni = suEkle(durum, bugun, bardak(durum));
            degistir(yeni, `Su: ${suYaz(icilenSu(yeni, bugun))}`);
          }}
        >
          <span>Su +</span>
          <b>
            {suYaz(su)}
            <small>/ {suYaz(suHedef)}</small>
          </b>
        </button>
      </section>
      <ol class="isler">
        {isler.map((x) => {
          const bitti = bittiMi(x);
          const { ad, alt: altYazi } = bilgi(x);
          const alt = [x.saat, altYazi].filter(Boolean).join(' · ');
          return (
            <li key={x.anahtar} class={`is ${bitti ? 'bitti' : ''} ${x.tur}`}>
              <div class="is-satir">
                <button
                  type="button"
                  class="tik"
                  aria-pressed={bitti}
                  aria-label={`${ad}: ${bitti ? 'işareti kaldır' : 'yaptım'}`}
                  onClick={() => tikla(x)}
                >
                  <Tik bitti={bitti} />
                </button>
                <a class="is-ac" href={x.tur === 'spor' ? '#spor' : adresYap('is', x.anahtar)}>
                  {x.tur === 'ogun' && (
                    <Tabak urunler={seciliKalemler(x.ogun, kayit).map((k) => k.urun)} />
                  )}
                  {x.tur === 'takviye' && <Hap yazi={x.zaman.icerik[0] ?? ''} />}
                  {x.tur === 'spor' && (
                    <svg class="is-halter" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 12h10M4 9v6M7 7v10M17 7v10M20 9v6" />
                    </svg>
                  )}
                  <span>
                    <b>{ad}</b>
                    {alt && <small>{alt}</small>}
                  </span>
                  <Ok />
                </a>
                {x.tur === 'spor' && !bitti && (
                  <button
                    type="button"
                    class="disarida"
                    onClick={() => {
                      idmanBaslat(idmanGunu(durum, bugun));
                      location.hash = '#spor';
                    }}
                  >
                    {spor.biten > 0 ? 'Devam et' : 'Başlat'}
                  </button>
                )}
                {x.tur === 'ogun' && !bitti && (
                  <button
                    type="button"
                    class="disarida"
                    aria-label={`${ad}: dışarıda yedim`}
                    onClick={() => setDisari(x.ogun)}
                  >
                    Dışarıda
                    <br />
                    yedim
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {idmanKarti}
      {rutinBolumu}
      {yedekKarti}
      {disari && <DisaridaPencere p={p} o={disari} kapat={() => setDisari(null)} />}
    </>
  );
}

/** Bir takviye zamanı; kendi sayfasında açılır. */
export function TakviyeSayfasi({ durum, bugun, degistir, ad }: EkranOzellik & { ad: string }) {
  const z = takviyeOku(durum.program?.takviye ?? '').find((x) => x.ad === ad);
  if (!z) return <Kart href="#bugun" ad="Bu iş programda yok" ozet="Bugüne dön" />;
  const alindi = gunKaydi(durum, bugun).takviye?.includes(z.ad) ?? false;
  return (
    <>
      <section class="kutu">
        <button
          type="button"
          class={`dugme ${alindi ? 'ikincil' : ''}`}
          onClick={() => {
            degistir(
              takviyeIsaretle(durum, bugun, z.ad, z.icerik),
              alindi ? `${z.ad}: işaret kalktı.` : `${z.ad}: alındı.`,
            );
            if (!alindi) location.hash = '#bugun';
          }}
        >
          {alindi ? 'İşareti kaldır' : 'Aldım'}
        </button>
        <ul class="liste">
          {z.icerik.map((x) => (
            <li key={x} class="satir">
              <Hap yazi={x} />
              <span>
                <b>{x}</b>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <Kart href="#takviye" ad="Takviye rafı" ozet="Kalanlar ve kutular" />
    </>
  );
}
