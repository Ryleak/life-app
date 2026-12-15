import { bosDurum } from '../lib/depo';
import { sifirla } from '../lib/kronometre';
import { modulAcikMi, type ModulKimligi } from '../lib/modul';
import { ornekDurum, ornekOnerilir } from '../lib/ornek';
import { safariSekmesi, uygulamaIciTarayici } from '../lib/yedekHatirlat';
import { yol } from '../lib/yol';
import Kart from './Kart';
import type { EkranOzellik } from './ortak';
import { useKronometre } from './Sayac';

const BASLANGIC: readonly { modul: ModulKimligi; ad: string; ozet: string }[] = [
  { modul: 'ogunler', ad: 'Öğünlerini yaz', ozet: 'Eksikler alışveriş listene düşer' },
  { modul: 'spor', ad: 'Spor programını seç', ozet: 'Hazır program al ya da kendin yaz' },
  { modul: 'mutfak', ad: 'Mutfağındakileri ekle', ozet: 'Evdekilerle yemek önerilir' },
  { modul: 'rutin', ad: 'Ev işlerini ekle', ozet: 'Vakti gelince önüne çıkar' },
];

/** İlk açılış: uygulama ne yapar, nereden başlanır. */
export default function Karsilama({ durum, bugun, degistir }: EkranOzellik) {
  return (
    <>
      <section class="kutu">
        <div class="karsilama">
          <img src={yol('ikon.svg')} alt="" width="52" height="52" />
          <h2>Mivida’ya hoş geldin</h2>
        </div>
        <p class="soluk">
          Ne yiyeceğin, ne alacağın ve ne çalışacağın tek yerde. Üyelik yok; yazdıkların bu cihazda
          kalır.
        </p>
        {uygulamaIciTarayici(navigator.userAgent) ? (
          <p>
            Şu an başka bir uygulamanın içindesin. Verin kaybolmasın diye sağ üstteki menüden
            sayfayı Safari ya da Chrome’da aç.
          </p>
        ) : (
          safariSekmesi() && (
            <p>
              iPhone’da önce Paylaş’a dokunup “Ana Ekrana Ekle”yi seç, sonra oradan aç. Safari’de
              yazdıkların ana ekrandaki uygulamaya geçmez.
            </p>
          )
        )}
        {ornekOnerilir(durum) && (
          <button
            type="button"
            class="dugme"
            onClick={() => degistir({ ...durum, ...ornekDurum(bugun) }, 'Örnek veri yüklendi.')}
          >
            Önce örnekle dene
          </button>
        )}
      </section>
      <section class="modul-grup" aria-label="Kendi bilgilerinle başla">
        <h2 class="modul-grup-baslik">Ya da kendi bilgilerinle başla</h2>
        {BASLANGIC.filter((b) => modulAcikMi(durum.moduller, b.modul)).map((b) => (
          <Kart key={b.modul} href={`#${b.modul}`} ad={b.ad} ozet={b.ozet} />
        ))}
      </section>
    </>
  );
}

/** Örnekle gezilirken: temizleyip kendi verisine geçme ya da örneği sahiplenme. */
export function OrnekUyarisi({ durum, bugun, degistir }: EkranOzellik) {
  const [, saatYaz] = useKronometre(bugun);
  if (!durum.ornek) return null;
  return (
    <section class="kutu" aria-label="Örnek veri">
      <p>
        <b>Örnek veriyle geziyorsun.</b> Hazır olunca temizle, kendininkini yaz.
      </p>
      <div class="ikili">
        <button
          type="button"
          class="dugme ikincil"
          onClick={() => {
            saatYaz(() => sifirla(bugun));
            degistir({ ...bosDurum(), moduller: durum.moduller }, 'Örnek veri temizlendi.');
          }}
        >
          Temizle
        </button>
        <button
          type="button"
          class="dugme ikincil"
          onClick={() => degistir({ ...durum, ornek: undefined }, 'Veriler artık senin.')}
        >
          Bununla sürdür
        </button>
      </div>
    </section>
  );
}
