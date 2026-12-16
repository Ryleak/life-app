import { ayarKaydet, bulut, bulutaBildir } from './otoKayit';
import { gistAyariOku, surumuUnut } from '../lib/gist';
import KurtarmaUyarisi from './KurtarmaUyarisi';
import { BulutUyarisi } from './Bulut';
import DinlenmeSayaci from './Sayac';
import { useEffect, useState } from 'preact/hooks';
import { yenebilir } from '../lib/istemem';
import { adresCoz, adresYap } from '../lib/adres';
import { GUNLER, haftaninGunu } from '../lib/program';
import { yol } from '../lib/yol';
import { bosDurum, disaAktar, kaydet, oku, type Durum } from '../lib/depo';
import type { Parti } from '../lib/stok';
import { siteTarifi, type UygulamaTarifi } from '../lib/oneri';
import type { Tarif } from '../lib/tarif';
import { surumBul, yeniSurumVar } from '../lib/surum';
import { bugunIso } from '../lib/tarih';
import { urunler } from '../lib/katalog';
import { altCubukModulleri, modulBilgisi, type ModulKimligi } from '../lib/modul';
import '../stil/mutfak.css';
import '../stil/program.css';
import '../stil/modul.css';
import '../stil/studyo.css';
import '../stil/bilgi.css';
import Alisveris from './Alisveris';
import Ayarlar from './Ayarlar';
import Bugun, { TakviyeSayfasi } from './Bugun';
import Diyet from './Diyet';
import Ekle from './Ekle';
import Gelisim from './Gelisim';
import BunuYap from './BunuYap';
import Menu from './Menu';
import Mutfak, { MUTFAK_YERLERI, MutfakYeri } from './Mutfak';
import Nefes from './Nefes';
import Ogunler, { OgunSayfasi, tarifListesi } from './Ogunler';
import Pisir, { Yemek } from './Pisir';
import Rutinler, { RutinSayfasi } from './Rutinler';
import Spor from './Spor';
import { hareketAdlari } from '../lib/gelisim';
import { AntrenmanGecmisi, AntrenmanGunu, HareketGecmisi } from './Antrenmanlar';
import HareketStudyosu from './HareketStudyosu';
import Tahliller, { TahlilGunu, TahlilSeyri, tahlilBasligi } from './Tahliller';
import Besinler, { BesinSayfasi } from './Besinler';
import Bilgi, { BilgiKonu, bilgiBasligi } from './Bilgi';
import Takviye from './Takviye';
import Takvim from './Takvim';
import Tarifler from './Tarifler';
import UrunPenceresi from './UrunPenceresi';

interface Bildirim {
  metin: string;
  /** Geri al bu duruma döner. */
  onceki?: Durum;
}

const YENILENDI = 'life-app:yenilendi';

function ilkDurum(): Durum {
  try {
    const { durum, sorun } = oku(localStorage);
    const ayar = sorun ? gistAyariOku(localStorage) : null;
    if (ayar) ayarKaydet(surumuUnut(ayar));
    return durum;
  } catch {
    return bosDurum();
  }
}

const SABIT_EKRANLAR = {
  bugun: {
    ad: 'Bugün',
    ozet: 'Yaptıkça tik at',
    ikon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
  },
  menu: {
    ad: 'Menü',
    ozet: 'Tüm modüller ve düzen',
    ikon: 'M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm7 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm7 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0z',
  },
} as const;

const MODUL_EKRANLARI: Record<ModulKimligi, { ad: string; ozet: string }> = {
  takvim: { ad: 'Takvim', ozet: 'Aylık ve haftalık akış' },
  rutin: { ad: 'Rutinler', ozet: 'Ev ve kişisel bakım takibi' },
  ogunler: { ad: 'Öğün', ozet: 'Günün öğünleri' },
  spor: { ad: 'Spor', ozet: 'Yaptığın sete dokun, dinlenme saysın' },
  takviye: { ad: 'Takviye', ozet: 'Aldığın göze dokun' },
  mutfak: { ad: 'Mutfak', ozet: 'Ürüne dokun: miktarını ve tarihini değiştir' },
  alisveris: { ad: 'Alışveriş', ozet: 'Programından ve tariflerden çıkan eksikler' },
  tarifler: { ad: 'Tarifler', ozet: 'Önce evdekilerle yapılanlar' },
  gelisim: { ad: 'Gelişim', ozet: 'Haftan, ölçülerin ve ağırlıkların' },
  diyet: { ad: 'Diyet', ozet: 'Hedefin ve yiyeceklerine göre öneriler' },
  tahliller: { ad: 'Tahliller', ozet: 'Sonuçların ve doktora sorulacaklar' },
  bilgi: { ad: 'Bilgi', ozet: 'Makalelere dayanan rehber' },
};

type Ekran = keyof typeof SABIT_EKRANLAR | ModulKimligi;
const ALT_EKRANLAR = {
  ayarlar: { ad: 'Ayarlar', ozet: 'Program, tema ve yedek', menu: 'menu' as Ekran },
  /** Bugünün tek işi; detay: "ogun:Öğle" ya da "takviye:Sabah". */
  is: { ad: 'Bugün', ozet: 'Yaptığını işaretle', menu: 'bugun' as Ekran },
  /** Bir günün tek öğünü; detay: "5/Öğle". */
  ogun: { ad: 'Öğün', ozet: '', menu: 'ogunler' as Ekran },
  /** Öğüne yemek seçimi; detay: "Öğle". */
  pisir: { ad: 'Yemek seç', ozet: '', menu: 'bugun' as Ekran },
  /** Öğüne seçilecek tek yemek; detay: "tarif-kimliği/Öğle". */
  yemek: { ad: 'Yemek', ozet: '', menu: 'bugun' as Ekran },
  yer: {
    ad: 'Mutfak',
    ozet: 'Ürüne dokun: miktarını ve tarihini değiştir',
    menu: 'mutfak' as Ekran,
  },
  oneri: { ad: 'Ne yesem?', ozet: 'Sana uygun tek yemek', menu: 'mutfak' as Ekran },
  'rutin-detay': { ad: 'Rutin', ozet: '', menu: 'rutin' as Ekran },
  studyo: { ad: 'Hareket stüdyosu', ozet: 'Form, tempo ve nefes', menu: 'spor' as Ekran },
  nefes: { ad: 'Nefes & Diyafram', ozet: '360° nefes ve kaldırış tekniği', menu: 'spor' as Ekran },
  antrenmanlar: { ad: 'Geçmiş antrenmanlar', ozet: '', menu: 'spor' as Ekran },
  /** Bir günün antrenmanı; detay: "2026-12-15". */
  'antrenman-gun': { ad: 'Antrenman', ozet: '', menu: 'spor' as Ekran },
  /** Tek hareketin geçmişi; detay: hareket anahtarı. */
  'hareket-gecmis': { ad: 'Hareket geçmişi', ozet: '', menu: 'spor' as Ekran },
  /** Bir tarihin tahlil sonuçları; detay: "2026-05-13". */
  'tahlil-gun': { ad: 'Tahlil', ozet: '', menu: 'tahliller' as Ekran },
  /** Tek tahlilin geçmişi; detay: tahlil kimliği. */
  'tahlil-seyir': { ad: 'Tahlil', ozet: '', menu: 'tahliller' as Ekran },
  /** Bilgi konusu; detay: konu kimliği. */
  'bilgi-konu': { ad: 'Bilgi', ozet: '', menu: 'bilgi' as Ekran },
  besinler: { ad: 'Besin rehberi', ozet: '', menu: 'bilgi' as Ekran },
  /** Tek besin; detay: katalog kimliği. */
  besin: { ad: 'Besin', ozet: '', menu: 'bilgi' as Ekran },
} as const;
type AltEkran = keyof typeof ALT_EKRANLAR;

const TUM_EKRANLAR: Record<Ekran, { ad: string; ozet: string }> = {
  ...SABIT_EKRANLAR,
  ...MODUL_EKRANLARI,
};

const gunAdi = (tarih: string) =>
  new Date(`${tarih}T00:00:00`).toLocaleDateString('tr', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

function adresten(): { ekran: Ekran | AltEkran; detay: string } {
  const { ekran, detay } = adresCoz(location.hash);
  if (ekran.startsWith('tarif-')) return { ekran: 'tarifler', detay: '' };
  if (Object.hasOwn(ALT_EKRANLAR, ekran)) return { ekran: ekran as AltEkran, detay };
  return { ekran: Object.hasOwn(TUM_EKRANLAR, ekran) ? (ekran as Ekran) : 'bugun', detay };
}
const acikTarif = () =>
  location.hash.startsWith('#tarif-') ? location.hash.slice('#tarif-'.length) : null;

export default function Uygulama() {
  const [{ ekran, detay }, setAdres] = useState(adresten);
  const [tarifGeri, setTarifGeri] = useState('#tarifler');
  const [tarif, setTarif] = useState(acikTarif);
  const [site, setSite] = useState<UygulamaTarifi[] | null>(null);
  const [durum, setDurum] = useState(ilkDurum);
  const [bildirim, setBildirim] = useState<Bildirim | null>(null);
  const [ekleAcik, setEkleAcik] = useState(false);
  const [secili, setSecili] = useState<string[] | null>(null);
  const [bugun, setBugun] = useState(() => bugunIso());

  useEffect(() => {
    // Başka sekmede yapılan değişiklik ezilmesin.
    const tazele = () => setDurum(ilkDurum());
    let sonBakis = 0;
    // Telefonda açık kalan sekme eski sürümle çalışmasın: uygulamaya dönünce yayındakine bakılır.
    const surumBak = async () => {
      if (document.visibilityState !== 'visible' || Date.now() - sonBakis < 60_000) return;
      sonBakis = Date.now();
      try {
        const html = await (await fetch(yol(), { cache: 'no-store' })).text();
        const acik = document.querySelector('astro-island')?.getAttribute('component-url') ?? null;
        const yayinda = surumBul(html);
        // Tarayıcı önbelleği eski sayfayı verse de aynı sürüm için bir kez yenilenir, döngüye girmez.
        if (yeniSurumVar(acik, yayinda) && sessionStorage.getItem(YENILENDI) !== yayinda) {
          sessionStorage.setItem(YENILENDI, yayinda ?? '');
          location.reload();
        }
      } catch {
        // İnternet yoksa açık sürümle devam edilir.
      }
    };
    let sonBulut = 0;
    const bulutBak = () => {
      if (document.visibilityState !== 'visible' || Date.now() - sonBulut < 60_000) return;
      sonBulut = Date.now();
      void bulut.denetle();
    };
    const internetGeldi = () => void bulut.denetle();
    void bulut.basla(disaAktar(durum)).then(bulutBak);
    const gunTazele = () => setBugun(bugunIso());
    // Kullanırken yenilenmez; yalnız uygulamaya geri dönülünce.
    const donus = () => {
      gunTazele();
      void surumBak();
      bulutBak();
    };
    // Uygulamadan çıkarken bekleyen bulut kaydı hemen gönderilir.
    const cikis = () => {
      if (document.visibilityState === 'hidden') void bulut.simdiGonder();
    };
    window.addEventListener('storage', tazele);
    document.addEventListener('visibilitychange', donus);
    document.addEventListener('visibilitychange', cikis);
    window.addEventListener('pageshow', donus);
    window.addEventListener('online', internetGeldi);
    // Açık duran ekran da gece yarısı yeni güne geçsin.
    const saat = setInterval(gunTazele, 60_000);
    return () => {
      clearInterval(saat);
      window.removeEventListener('storage', tazele);
      window.removeEventListener('pageshow', donus);
      window.removeEventListener('online', internetGeldi);
      document.removeEventListener('visibilitychange', donus);
      document.removeEventListener('visibilitychange', cikis);
    };
  }, []);

  useEffect(() => {
    if (!bildirim) return;
    const z = setTimeout(() => setBildirim(null), 7000);
    return () => clearTimeout(z);
  }, [bildirim]);

  useEffect(() => {
    // Tarayıcıdan veriyi yer açmak için silmemesi istenir; reddederse uygulama yine çalışır.
    void navigator.storage?.persist?.().catch(() => false);
  }, []);

  function degistir(yeni: Durum, metin?: string): boolean {
    try {
      kaydet(yeni, localStorage);
    } catch {
      setBildirim({ metin: 'Kaydedilemedi. Cihazında yer kalmamış olabilir.' });
      return false;
    }
    setBildirim(metin ? { metin, onceki: durum } : null);
    setDurum(yeni);
    bulutaBildir(yeni);
    return true;
  }

  // Yenmeyen malzemesi olan tarif hiçbir ekranda önerilmez.
  const oneri = site && yenebilir(site, durum.istemem);
  const ortak = { durum, bugun, degistir };
  const stok = durum.stok ?? [];
  const stokYaz = (yeni: Parti[], metin?: string) => degistir({ ...durum, stok: yeni }, metin);

  useEffect(() => {
    const degisti = (e: HashChangeEvent) => {
      const yeni = adresten();
      const once = new URL(e.oldURL).hash;
      if (acikTarif() !== null && !once.startsWith('#tarif-')) setTarifGeri(once || '#tarifler');
      setTarif(acikTarif());
      // Tarif penceresi açılıp kapanınca liste yerinde kalsın.
      setAdres((eski) => {
        if (eski.ekran !== yeni.ekran) window.scrollTo(0, 0);
        return yeni;
      });
    };
    window.addEventListener('hashchange', degisti);
    return () => window.removeEventListener('hashchange', degisti);
  }, []);

  useEffect(() => {
    const yukleTarif = async () => {
      try {
        const l = (await (await fetch(yol('tarifler.json'))).json()) as (Tarif & { id: string })[];
        setSite(l.map((t) => siteTarifi(t.id, t)));
      } catch {
        setSite([]);
      }
    };
    void yukleTarif();
  }, []);

  const altCubuk: Ekran[] = ['bugun', ...altCubukModulleri(durum.moduller), 'menu'];
  const bilgi: { ad: string; ozet: string; menu?: Ekran } = { ...TUM_EKRANLAR, ...ALT_EKRANLAR }[
    ekran
  ];
  const ustEkran = (bilgi.menu ?? ekran) as Ekran;
  const altSayfaMi = !altCubuk.includes(ekran as Ekran);
  const aktifSekme: Ekran = altCubuk.includes(ustEkran) ? ustEkran : 'menu';
  const [tur = '', ...kalan] = detay.split(ekran === 'is' ? ':' : '/');
  // "is" ve "ogun" sayfasında açılan öğünün ya da takviye zamanının adı.
  const detayAdi = kalan.join(ekran === 'is' ? ':' : '/');
  const gun = ekran === 'is' ? haftaninGunu(bugun) : Number(tur);
  const baslik =
    (ekran === 'is' || ekran === 'ogun'
      ? detayAdi
      : ekran === 'yer'
        ? MUTFAK_YERLERI[detay]
        : ekran === 'rutin-detay'
          ? (durum.rutinler ?? []).find((r) => r.id === detay)?.ad
          : ekran === 'yemek'
            ? tarifListesi(durum, site ?? []).find((t) => t.id === tur)?.ad
            : ekran === 'tahlil-gun' || ekran === 'tahlil-seyir'
              ? tahlilBasligi(ekran, detay)
              : ekran === 'bilgi-konu'
                ? bilgiBasligi(detay)
                : ekran === 'besin'
                  ? urunler[detay]?.ad
                  : ekran === 'antrenman-gun'
                    ? durum.gunluk?.[detay] && gunAdi(detay)
                    : ekran === 'hareket-gecmis'
                      ? hareketAdlari(durum).get(detay)
                      : '') || bilgi.ad;
  // Üstte yalnız gerektiğinde küçük bir satır: bugünün tarihi ya da öğünün günü.
  const ozet =
    ekran === 'bugun' || ekran === 'is'
      ? gunAdi(bugun)
      : ekran === 'ogun'
        ? (GUNLER[gun] ?? '')
        : '';
  const geri =
    ekran === 'ogun'
      ? adresYap('ogunler', tur)
      : ekran === 'pisir'
        ? adresYap('is', `ogun:${detay}`)
        : ekran === 'yemek'
          ? adresYap('pisir', detayAdi)
          : ekran === 'besin'
            ? '#besinler'
            : ekran === 'antrenman-gun'
              ? '#antrenmanlar'
              : bilgi.menu
                ? `#${bilgi.menu}`
                : '#menu';
  useEffect(() => {
    document.title = `${baslik} | Mivida`;
  }, [baslik]);

  return (
    <div class="sayfa">
      <header class="ust">
        <div class={`ust-satir ${altSayfaMi ? 'alt-sayfa' : ''}`}>
          {altSayfaMi && (
            <a
              class="geri"
              href={geri}
              aria-label={`Geri: ${ekran === 'pisir' ? detay : ekran === 'yemek' ? 'Yemek seç' : ekran === 'besin' ? 'Besin rehberi' : ekran === 'antrenman-gun' ? 'Geçmiş antrenmanlar' : TUM_EKRANLAR[bilgi.menu ?? 'menu'].ad}`}
            >
              <svg class="ok" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </a>
          )}
          {!altSayfaMi && (
            <img class="ust-logo" src={yol('ikon.svg')} alt="" width="34" height="34" />
          )}
          <h1>{baslik}</h1>
          {ekran === 'bugun' && (
            <a class="ust-dugme" href="#ayarlar">
              Ayarlar
            </a>
          )}
        </div>
        {ozet && <p class="soluk">{ozet}</p>}
      </header>
      <main class="icerik">
        {ekran === 'menu' && <Menu {...ortak} />}
        {ekran === 'takvim' && <Takvim {...ortak} />}
        {ekran === 'rutin' && <Rutinler {...ortak} />}
        {ekran === 'rutin-detay' && <RutinSayfasi {...ortak} id={detay} />}
        {ekran === 'gelisim' && <Gelisim {...ortak} />}
        {ekran === 'diyet' && <Diyet {...ortak} site={oneri} />}
        {ekran === 'ayarlar' && <Ayarlar {...ortak} site={site} />}
        {ekran === 'bugun' && <KurtarmaUyarisi bugun={bugun} />}
        {ekran === 'bugun' && <BulutUyarisi {...ortak} />}
        {ekran === 'bugun' && <Bugun {...ortak} site={oneri} />}
        {ekran === 'ogunler' && <Ogunler {...ortak} site={oneri} detay={detay} />}
        {ekran === 'spor' && <Spor {...ortak} />}
        {ekran === 'studyo' && <HareketStudyosu key={detay} ilkId={detay} />}
        {ekran === 'nefes' && <Nefes />}
        {ekran === 'antrenmanlar' && <AntrenmanGecmisi durum={durum} />}
        {ekran === 'antrenman-gun' && <AntrenmanGunu durum={durum} tarih={detay} />}
        {ekran === 'hareket-gecmis' && (
          <HareketGecmisi durum={durum} anahtar={detay} ad={baslik} bugun={bugun} />
        )}
        {ekran === 'tahliller' && <Tahliller {...ortak} />}
        {ekran === 'tahlil-gun' && <TahlilGunu key={detay} {...ortak} tarih={detay} />}
        {ekran === 'tahlil-seyir' && <TahlilSeyri key={detay} {...ortak} id={detay} />}
        {ekran === 'bilgi' && <Bilgi />}
        {ekran === 'besinler' && <Besinler durum={durum} />}
        {ekran === 'besin' && <BesinSayfasi durum={durum} id={detay} />}
        {ekran === 'bilgi-konu' && <BilgiKonu id={detay} />}
        {ekran === 'takviye' && <Takviye {...ortak} />}
        {((ekran === 'is' && tur === 'ogun') || ekran === 'ogun') && (
          <OgunSayfasi {...ortak} site={oneri} gun={gun} ad={detayAdi} geri={geri} />
        )}
        {ekran === 'is' && tur !== 'ogun' && <TakviyeSayfasi {...ortak} ad={detayAdi} />}
        {ekran === 'mutfak' && <Mutfak {...ortak} ekle={() => setEkleAcik(true)} />}
        {ekran === 'yer' && (
          <MutfakYeri {...ortak} yer={detay} sec={setSecili} ekle={() => setEkleAcik(true)} />
        )}
        {ekran === 'pisir' && <Pisir key={detay} {...ortak} site={oneri} ad={detay} />}
        {ekran === 'yemek' && <Yemek {...ortak} site={oneri} id={tur} ad={detayAdi} />}
        {ekran === 'oneri' && <BunuYap {...ortak} site={oneri} hepsi={site} />}
        {ekran === 'tarifler' && <Tarifler {...ortak} site={oneri} acik={tarif} geri={tarifGeri} />}
        {ekran === 'alisveris' && <Alisveris {...ortak} />}
      </main>
      {ekleAcik && <Ekle {...ortak} kapat={() => setEkleAcik(false)} />}
      {secili && (
        <UrunPenceresi
          partiler={stok.filter((p) => secili.includes(p.id))}
          stok={stok}
          bugun={bugun}
          yaz={stokYaz}
          kapat={() => setSecili(null)}
        />
      )}
      <div class="alt">
        <div class="bildirim" role="status">
          {bildirim && (
            <p>
              {bildirim.metin}
              {bildirim.onceki && (
                <button type="button" onClick={() => bildirim.onceki && degistir(bildirim.onceki)}>
                  Geri al
                </button>
              )}
            </p>
          )}
        </div>
        <DinlenmeSayaci bugun={bugun} />
        <nav class="menu" aria-label="Ana menü">
          {altCubuk.map((k) => {
            const oge = k === 'bugun' || k === 'menu' ? SABIT_EKRANLAR[k] : modulBilgisi(k);
            return (
              <a key={k} href={`#${k}`} aria-current={k === aktifSekme ? 'page' : undefined}>
                <span>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={oge.ikon} />
                  </svg>
                </span>
                {oge.ad}
              </a>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
