import { bulut, bulutaBildir } from './otoKayit';
import { useEffect, useState } from 'preact/hooks';
import { yenebilir } from '../lib/istemem';
import { adresCoz, adresYap } from '../lib/adres';
import { GUNLER, haftaninGunu } from '../lib/program';
import { yol } from '../lib/yol';
import { bosDurum, kaydet, yukle, type Durum } from '../lib/depo';
import type { Parti } from '../lib/stok';
import { siteTarifi, type UygulamaTarifi } from '../lib/oneri';
import type { Tarif } from '../lib/tarif';
import { surumBul, yeniSurumVar } from '../lib/surum';
import { bugunIso } from '../lib/tarih';
import '../stil/mutfak.css';
import '../stil/program.css';
import Alisveris from './Alisveris';
import Ayarlar from './Ayarlar';
import Bugun, { TakviyeSayfasi } from './Bugun';
import Diyet from './Diyet';
import Ekle from './Ekle';
import Gelisim from './Gelisim';
import BunuYap from './BunuYap';
import Mutfak, { MUTFAK_YERLERI, MutfakYeri } from './Mutfak';
import Ogunler, { OgunSayfasi, tarifListesi } from './Ogunler';
import Pisir, { Yemek } from './Pisir';
import Spor from './Spor';
import Takviye from './Takviye';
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
    return yukle(localStorage);
  } catch {
    return bosDurum();
  }
}

const EKRANLAR = {
  bugun: {
    ad: 'Bugün',
    ozet: 'Yaptıkça tik at',
    ikon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
  },
  ogunler: {
    ad: 'Öğün',
    ozet: 'Günün öğünleri',
    ikon: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7c-3 0-3-11 0-11z',
  },
  spor: {
    ad: 'Spor',
    ozet: 'Yaptığın sete dokun, dinlenme saysın',
    ikon: 'M7 12h10M4 9v6M7 7v10M17 7v10M20 9v6',
  },
  takviye: {
    ad: 'Takviye',
    ozet: 'Aldığın göze dokun',
    ikon: 'M4.5 19.5a5 5 0 0 1 0-7l8-8a5 5 0 0 1 7 7l-8 8a5 5 0 0 1-7 0zM8.5 8.5l7 7',
  },
  mutfak: {
    ad: 'Mutfak',
    ozet: 'Ürüne dokun: miktarını ve tarihini değiştir',
    ikon: 'M8.5 2h7A2.5 2.5 0 0 1 18 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 6 19.5v-15A2.5 2.5 0 0 1 8.5 2zM6 9.5h12M9 5.5V7M9 13v3',
  },
} as const;
type Ekran = keyof typeof EKRANLAR;
const ALT_EKRANLAR = {
  ayarlar: { ad: 'Ayarlar', ozet: 'Program, tema ve yedek', menu: 'bugun' },
  diyet: { ad: 'Diyet', ozet: 'Hedefin ve yiyeceklerine göre öneriler', menu: 'ogunler' },
  gelisim: { ad: 'Gelişim', ozet: 'Haftan, ölçülerin ve ağırlıkların', menu: 'spor' },
  /** Bugünün tek işi; detay: "ogun:Öğle" ya da "takviye:Sabah". */
  is: { ad: 'Bugün', ozet: 'Yaptığını işaretle', menu: 'bugun' },
  /** Bir günün tek öğünü; detay: "5/Öğle". */
  ogun: { ad: 'Öğün', ozet: '', menu: 'ogunler' },
  /** Öğüne yemek seçimi; detay: "Öğle". */
  pisir: { ad: 'Ne pişireyim?', ozet: '', menu: 'bugun' },
  /** Öğüne seçilecek tek yemek; detay: "tarif-kimliği/Öğle". */
  yemek: { ad: 'Yemek', ozet: '', menu: 'bugun' },
  yer: { ad: 'Mutfak', ozet: 'Ürüne dokun: miktarını ve tarihini değiştir', menu: 'mutfak' },
  oneri: { ad: 'Ne yesem?', ozet: 'Sana uygun tek yemek', menu: 'mutfak' },
  tarifler: { ad: 'Ne pişirsem?', ozet: 'Önce evdekilerle yapılanlar', menu: 'mutfak' },
  alisveris: {
    ad: 'Alışveriş',
    ozet: 'Programından ve tariflerden çıkan eksikler',
    menu: 'mutfak',
  },
} as const;
type AltEkran = keyof typeof ALT_EKRANLAR;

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
  return { ekran: Object.hasOwn(EKRANLAR, ekran) ? (ekran as Ekran) : 'bugun', detay };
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
    const gunTazele = () => setBugun(bugunIso());
    // Kullanırken yenilenmez; yalnız uygulamaya geri dönülünce.
    const donus = () => {
      gunTazele();
      void surumBak();
    };
    // Uygulamadan çıkarken bekleyen bulut kaydı hemen gönderilir.
    const cikis = () => {
      if (document.visibilityState === 'hidden') void bulut.simdiGonder();
    };
    window.addEventListener('storage', tazele);
    document.addEventListener('visibilitychange', donus);
    document.addEventListener('visibilitychange', cikis);
    window.addEventListener('pageshow', donus);
    // Açık duran ekran da gece yarısı yeni güne geçsin.
    const saat = setInterval(gunTazele, 60_000);
    return () => {
      clearInterval(saat);
      window.removeEventListener('storage', tazele);
      window.removeEventListener('pageshow', donus);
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

  const bilgi: { ad: string; ozet: string; menu?: Ekran } = { ...EKRANLAR, ...ALT_EKRANLAR }[ekran];
  const menu = (bilgi.menu ?? ekran) as Ekran;
  const [tur = '', ...kalan] = detay.split(ekran === 'is' ? ':' : '/');
  // "is" ve "ogun" sayfasında açılan öğünün ya da takviye zamanının adı.
  const detayAdi = kalan.join(ekran === 'is' ? ':' : '/');
  const gun = ekran === 'is' ? haftaninGunu(bugun) : Number(tur);
  const baslik =
    (ekran === 'is' || ekran === 'ogun'
      ? detayAdi
      : ekran === 'yer'
        ? MUTFAK_YERLERI[detay]
        : ekran === 'yemek'
          ? tarifListesi(durum, site ?? []).find((t) => t.id === tur)?.ad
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
          : `#${menu}`;
  useEffect(() => {
    document.title = `${baslik} | life-app`;
  }, [baslik]);

  return (
    <div class="sayfa">
      <header class="ust">
        <div class="ust-satir">
          {menu !== ekran && (
            <a class="geri" href={geri}>
              <span class="ok" aria-hidden="true">
                ‹
              </span>
              <span class="geri-ad">
                {ekran === 'pisir'
                  ? detay
                  : ekran === 'yemek'
                    ? 'Ne pişireyim?'
                    : EKRANLAR[menu].ad}
              </span>
            </a>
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
        {ekran === 'gelisim' && <Gelisim {...ortak} />}
        {ekran === 'diyet' && <Diyet {...ortak} site={oneri} />}
        {ekran === 'ayarlar' && <Ayarlar {...ortak} site={site} />}
        {ekran === 'bugun' && <Bugun {...ortak} site={oneri} />}
        {ekran === 'ogunler' && <Ogunler {...ortak} site={oneri} detay={detay} />}
        {ekran === 'spor' && <Spor {...ortak} />}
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
        <div id="alt-sayac" />
        <nav class="menu" aria-label="Ana menü">
          {(Object.keys(EKRANLAR) as Ekran[]).map((k) => (
            <a key={k} href={`#${k}`} aria-current={k === menu ? 'page' : undefined}>
              <span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={EKRANLAR[k].ikon} />
                </svg>
              </span>
              {EKRANLAR[k].ad}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
