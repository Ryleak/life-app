import { useState } from 'preact/hooks';
import { disaAktar, iceAktar } from '../lib/depo';
import {
  bulutaYaz,
  buluttanOku,
  BulutYeniHatasi,
  GIST_ANAHTARI,
  gistAyariOku,
  type GistAyari,
} from '../lib/gist';
import { sifreCoz, sifrele } from '../lib/sifrele';
import { yedekAlindi } from '../lib/yedekHatirlat';
import type { EkranOzellik } from './ortak';

const EN_KISA_PAROLA = 10;
// Parola hiçbir yere yazılmaz; sayfa kapanana kadar bellekte kalır.
let sonParola = '';

export default function Bulut({ durum, bugun, degistir }: EkranOzellik) {
  const [ayar, setAyar] = useState(() => gistAyariOku(localStorage));
  const [anahtar, setAnahtar] = useState('');
  const [parola, setParola] = useState(sonParola);
  const [calisiyor, setCalisiyor] = useState(false);
  const [mesaj, setMesaj] = useState<{ metin: string; hata: boolean } | null>(null);

  const ayarYaz = (yeni: GistAyari | null) => {
    if (yeni) localStorage.setItem(GIST_ANAHTARI, JSON.stringify(yeni));
    else localStorage.removeItem(GIST_ANAHTARI);
    setAyar(yeni);
  };
  const calistir = async (is: (a: GistAyari) => Promise<string | null>) => {
    if (!ayar) return;
    setCalisiyor(true);
    setMesaj(null);
    try {
      const metin = await is(ayar);
      sonParola = parola;
      if (metin) setMesaj({ metin, hata: false });
    } catch (e) {
      setMesaj({ metin: e instanceof Error ? e.message : 'İşlem tamamlanamadı.', hata: true });
    }
    setCalisiyor(false);
  };

  const kaydet = () =>
    calistir(async (a) => {
      const sifreli = await sifrele(disaAktar(durum), parola);
      try {
        ayarYaz(await bulutaYaz(a, sifreli));
      } catch (e) {
        if (!(e instanceof BulutYeniHatasi)) throw e;
        if (!confirm(`${e.message} Üzerine yazılırsa o yedek kaybolur. Yazılsın mı?`)) return null;
        ayarYaz(await bulutaYaz(a, sifreli, true));
      }
      yedekAlindi(bugun);
      return 'Şifrelenip buluta kaydedildi.';
    });
  const al = () =>
    calistir(async (a) => {
      const s = await buluttanOku(a);
      const yeni = iceAktar(await sifreCoz(s.sifreli, parola));
      if (!confirm('Bu cihazdaki veriler buluttakiyle değiştirilecek. Devam edilsin mi?'))
        return null;
      if (!degistir(yeni)) return null;
      ayarYaz(s.ayar);
      return 'Buluttaki yedek yüklendi.';
    });

  return (
    <section class="kutu">
      <h2>Cihazlar arası yedek</h2>
      {ayar === null ? (
        <>
          <p class="soluk">
            Verin parolanla şifrelenip kendi GitHub hesabında gizli bir Gist olarak saklanır. Bunun
            için yalnız Gist yetkisi olan bir anahtar gerekir.
          </p>
          <a
            href="https://github.com/settings/personal-access-tokens/new"
            target="_blank"
            rel="noopener noreferrer"
            class="baglanti"
          >
            GitHub’da anahtar oluştur
          </a>
          <p class="soluk">
            Account permissions altında Gists için “Read and write” seç, başka yetki verme. Anahtar
            bu tarayıcıda saklanır; ortak bilgisayarda kullanma.
          </p>
          <label class="alan">
            GitHub anahtarı
            <input
              type="password"
              autocomplete="off"
              value={anahtar}
              onInput={(e) => setAnahtar(e.currentTarget.value)}
            />
          </label>
          <button
            type="button"
            class="dugme"
            disabled={anahtar.trim() === ''}
            onClick={() => {
              ayarYaz({ anahtar: anahtar.trim() });
              setAnahtar('');
            }}
          >
            Bağlan
          </button>
        </>
      ) : (
        <>
          <label class="alan">
            Yedek parolası (en az {EN_KISA_PAROLA} karakter)
            <input
              type="password"
              autocomplete="off"
              value={parola}
              onInput={(e) => setParola(e.currentTarget.value)}
            />
          </label>
          <p class="soluk">Parolayı unutursan buluttaki yedek açılamaz; saklanmaz.</p>
          <div class="ikili">
            <button
              type="button"
              class="dugme"
              disabled={calisiyor || parola.length < EN_KISA_PAROLA}
              onClick={() => void kaydet()}
            >
              Buluta kaydet
            </button>
            <button
              type="button"
              class="dugme ikincil"
              disabled={calisiyor || parola.length < EN_KISA_PAROLA}
              onClick={() => void al()}
            >
              Buluttan al
            </button>
          </div>
          <button type="button" class="kucuk-dugme" onClick={() => ayarYaz(null)}>
            Bağlantıyı kaldır
          </button>
        </>
      )}
      {calisiyor && <p role="status">Çalışıyor…</p>}
      {mesaj && (
        <p role="status" class={mesaj.hata ? 'kotu' : ''}>
          {mesaj.metin}
        </p>
      )}
    </section>
  );
}
