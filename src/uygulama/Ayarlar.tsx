import { useState } from 'preact/hooks';
import { bosDurum, disaAktar, iceAktar } from '../lib/depo';
import { gistAyariOku } from '../lib/gist';
import { sifirla } from '../lib/kronometre';

import { bardak, suHedefi, suYaz } from '../lib/takip';
import { sktTakvimi } from '../lib/takvim';
import { safariSekmesi, yedekAlindi } from '../lib/yedekHatirlat';
import type { UygulamaTarifi } from '../lib/oneri';
import Yemediklerim from './Yemediklerim';
import Bulut from './Bulut';
import type { EkranOzellik } from './ortak';
import { ProgramYapistir } from './ProgramDuzenle';
import Hatirlaticilar from './Hatirlaticilar';
import { indir } from './indir';
import { useOnay } from './Onay';
import { ayarKaydet, bulut } from './otoKayit';
import { useKronometre } from './Sayac';

type Tema = 'acik' | 'koyu';

/** Telefonda paylaşım penceresi ("Dosyalara Kaydet"), bilgisayarda indirme. */
async function yedekVer(icerik: string, ad: string) {
  const dosya = new File([icerik], ad, { type: 'application/json' });
  if (
    matchMedia('(pointer: coarse)').matches &&
    'canShare' in navigator &&
    navigator.canShare({ files: [dosya] })
  ) {
    try {
      await navigator.share({ files: [dosya] });
      return true;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return false;
    }
  }
  indir(icerik, ad, 'application/json');
  return true;
}

export default function Ayarlar(p: EkranOzellik & { site: UygulamaTarifi[] | null }) {
  const [istemem, setIstemem] = useState(false);
  const { durum, bugun, degistir } = p;
  const takvim = sktTakvimi(durum.stok ?? [], bugun);
  const [sor, onay] = useOnay();
  const [, saatYaz] = useKronometre(bugun);
  const [yapistir, setYapistir] = useState(false);
  const [tema, setTema] = useState(document.documentElement.dataset['tema'] as Tema);
  const [mesaj, setMesaj] = useState<{ metin: string; hata: boolean } | null>(null);

  function temaSec(yeni: Tema) {
    document.documentElement.dataset['tema'] = yeni;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', getComputedStyle(document.body).getPropertyValue('--bg').trim());
    localStorage.setItem('life-app:tema', yeni);
    setTema(yeni);
  }

  async function yedektenAl(girdi: HTMLInputElement) {
    const dosya = girdi.files?.[0];
    if (!dosya) return;
    try {
      const yeni = iceAktar(await dosya.text());
      if (
        await sor(
          'Yedekten yüklensin mi?',
          'Bu cihazdaki veriler yedektekiyle değiştirilecek.',
          'Yükle',
        )
      ) {
        if (degistir(yeni)) setMesaj({ metin: 'Yedek geri yüklendi.', hata: false });
      }
    } catch (e) {
      setMesaj({ metin: e instanceof Error ? e.message : 'Dosya okunamadı.', hata: true });
    }
    girdi.value = '';
  }

  async function hepsiniSil() {
    const bagli = gistAyariOku(localStorage) !== null;
    const tamam = await sor(
      'Bütün veriler silinsin mi?',
      `Programın, mutfağın, kayıtların, ölçülerin ve tahlillerin bu cihazdan silinir. Saklamak istersen önce yedek al.${
        bagli ? ' Buluttaki kayıt kalır, bağlantısı kesilir.' : ''
      }`,
      'Sil',
    );
    if (!tamam) return;
    // Boş veri buluttaki kaydın üzerine yazılmasın; süren kayıt bitmeden bağlantı kesilmez.
    if (bagli) {
      await bulut.simdiGonder();
      ayarKaydet(null);
      bulut.sifirla();
    }
    saatYaz(() => sifirla(bugun));
    if (degistir(bosDurum(), 'Bütün veriler silindi.')) location.hash = '#bugun';
  }

  return (
    <>
      {onay}
      <section class="kutu">
        <h2>Program</h2>
        <p class="soluk">Öğün, antrenman ve takviyeni tek seferde yapıştır.</p>
        {!yapistir && (
          <button type="button" class="dugme" onClick={() => setYapistir(true)}>
            Programı yapıştır
          </button>
        )}
      </section>
      {yapistir && <ProgramYapistir {...p} kapat={() => setYapistir(false)} />}
      <section class="kutu">
        <h2>Tema</h2>
        <div class="ikili">
          {(['acik', 'koyu'] as const).map((t) => (
            <button
              key={t}
              type="button"
              class={`dugme ${t === tema ? '' : 'ikincil'}`}
              aria-pressed={t === tema}
              onClick={() => temaSec(t)}
            >
              {t === 'acik' ? 'Açık' : 'Koyu'}
            </button>
          ))}
        </div>
      </section>
      <SuAyari {...p} />
      <section class="kutu">
        <h2>Yedek</h2>
        <p class="soluk">Verilerin yalnız bu cihazda durur. Yedeği dosya olarak sakla.</p>
        <div class="ikili">
          <button
            type="button"
            class="dugme"
            onClick={() =>
              void yedekVer(disaAktar(durum), `mivida-yedek-${bugun}.json`).then((t) => {
                if (!t) return;
                yedekAlindi(bugun);
                setMesaj({ metin: 'Yedek hazırlandı.', hata: false });
              })
            }
          >
            Yedek al
          </button>
          <label class="dugme ikincil">
            Yedekten yükle
            <input
              class="gizli"
              type="file"
              accept="application/json"
              onChange={(e) => void yedektenAl(e.currentTarget)}
            />
          </label>
        </div>
        {safariSekmesi() && (
          <p class="soluk">
            iPhone’da Safari, uzun süre girmezsen verini silebilir. Önlemek için yedek al, Safari’de
            Paylaş’a dokunup “Ana Ekrana Ekle”yi seç. Ana ekrandaki uygulama boş açılır; orada
            “Yedekten yükle” ile verini geri getir.
          </p>
        )}
        {mesaj && (
          <p role="status" class={mesaj.hata ? 'kotu' : ''}>
            {mesaj.metin}
          </p>
        )}
      </section>
      <section class="kutu">
        <h2>Yemediklerim</h2>
        <p class="soluk">Gluten, süt ya da sevmediğin yiyecekler yemek önerilerinde çıkmasın.</p>
        <button type="button" class="dugme ikincil" onClick={() => setIstemem(true)}>
          Seç
        </button>
        {istemem && <Yemediklerim {...p} kapat={() => setIstemem(false)} />}
      </section>
      <Bulut {...p} />
      <section class="kutu">
        <h2>Son kullanma takvimi</h2>
        <p class="soluk">
          {takvim
            ? 'Son kullanma tarihlerini telefonunun takvimine ekle; bir gün önce hatırlatır.'
            : 'Mutfağında tarihi olan ürün yok.'}
        </p>
        <button
          type="button"
          class="dugme ikincil"
          disabled={!takvim}
          onClick={() => takvim && indir(takvim, 'mivida-son-kullanma.ics', 'text/calendar')}
        >
          Takvime ekle
        </button>
      </section>
      <Hatirlaticilar {...p} />
      <section class="kutu">
        <h2>Verileri sil</h2>
        <p class="soluk">Baştan başlamak ya da bu cihazı bırakmak için.</p>
        <button type="button" class="dugme ikincil" onClick={() => void hepsiniSil()}>
          Bütün verileri sil
        </button>
      </section>
    </>
  );
}

const BARDAKLAR = [200, 250, 330, 500];
const SU_HEDEFLERI = Array.from({ length: 15 }, (_, i) => 1500 + i * 250);

/** Bugün ekranındaki su kutusunun bardak boyu ve günlük hedefi. */
function SuAyari({ durum, degistir }: EkranOzellik) {
  const kendiliginden = suHedefi({ ...durum, su: { ...durum.su, hedef: undefined } });
  const yaz = (su: { bardak?: number; hedef?: number | undefined }) =>
    degistir({ ...durum, su: { ...durum.su, ...su } }, 'Su ayarı kaydedildi.');
  return (
    <section class="kutu">
      <h2>Su</h2>
      <p class="soluk">
        Bugün ekranındaki su kutusuna her dokunuş bir bardak ekler. Hedef, kilon girilmişse ona göre
        (kilo başına 35 ml) hesaplanır; genel bir başlangıç değeridir, istersen değiştir.
      </p>
      <label class="alan">
        Bir bardak
        <select
          value={bardak(durum)}
          onChange={(e) => yaz({ bardak: Number(e.currentTarget.value) })}
        >
          {BARDAKLAR.map((n) => (
            <option key={n} value={n}>
              {n} ml
            </option>
          ))}
        </select>
      </label>
      <label class="alan">
        Günlük hedef
        <select
          value={durum.su?.hedef ?? 0}
          onChange={(e) => {
            const n = Number(e.currentTarget.value);
            yaz({ hedef: n > 0 ? n : undefined });
          }}
        >
          <option value={0}>Kendiliğinden ({suYaz(kendiliginden)})</option>
          {SU_HEDEFLERI.map((n) => (
            <option key={n} value={n}>
              {suYaz(n)}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}
