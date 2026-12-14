import { useState } from 'preact/hooks';
import { modulAcikMi } from '../lib/modul';
import { GUN_KISA, HAFTA, haftaninGunu } from '../lib/program';
import { rutinTakvimi, rutinYaptim } from '../lib/rutin';
import {
  ayBasligi,
  ayIzgarasi,
  gunBasligi,
  guneGoreGrupla,
  haftaSeridi,
  takvimOlaylari,
  type OlayTuru,
  type TakvimOlayi,
} from '../lib/takvimGorunum';
import { gunEkle } from '../lib/tarih';
import { indir } from './indir';
import { Ok } from './Kart';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';

const FILTRELER: {
  id: OlayTuru | 'hepsi';
  ad: string;
  modul?: 'rutin' | 'spor' | 'mutfak' | 'gelisim';
}[] = [
  { id: 'hepsi', ad: 'Tümü' },
  { id: 'rutin', ad: 'Rutin', modul: 'rutin' },
  { id: 'spor', ad: 'Spor', modul: 'spor' },
  { id: 'mutfak', ad: 'SKT', modul: 'mutfak' },
  { id: 'olcum', ad: 'Ölçüm', modul: 'gelisim' },
];

function GunNoktalari({ olaylar }: { olaylar: TakvimOlayi[] | undefined }) {
  if (!olaylar || olaylar.length === 0) return <span class="takvim-noktalar" aria-hidden="true" />;
  const durumlar = [...new Set(olaylar.map((o) => o.durum))].slice(0, 3);
  return (
    <span class="takvim-noktalar" aria-hidden="true">
      {durumlar.map((d) => (
        <i key={d} class={`takvim-nokta ${d}`} />
      ))}
    </span>
  );
}

/** Aylık çekmeceli + haftalık şeritli birleşik takvim ekranı. */
export default function Takvim({ durum, bugun, degistir }: EkranOzellik) {
  const [secili, setSecili] = useState(bugun);
  const [filtre, setFiltre] = useState<OlayTuru | 'hepsi'>('hepsi');
  const [ayAcik, setAyAcik] = useState(false);

  const seciliYil = Number(secili.slice(0, 4));
  const seciliAy = Number(secili.slice(5, 7));
  const [gorunenYil, setGorunenYil] = useState(seciliYil);
  const [gorunenAy, setGorunenAy] = useState(seciliAy);

  const hafta = haftaSeridi(secili);
  const haftaBas = hafta[0] ?? secili;
  const haftaSon = hafta[6] ?? secili;
  const haftaOlaylari = guneGoreGrupla(takvimOlaylari(durum, haftaBas, haftaSon, bugun, filtre));
  const gunOlaylari = haftaOlaylari[secili] ?? [];

  const ayHucreleri = ayAcik ? ayIzgarasi(gorunenYil, gorunenAy) : [];
  const ayBas = ayHucreleri[0]?.tarih;
  const aySon = ayHucreleri[ayHucreleri.length - 1]?.tarih;
  const ayOlaylari =
    ayAcik && ayBas && aySon
      ? guneGoreGrupla(takvimOlaylari(durum, ayBas, aySon, bugun, filtre))
      : {};

  const ayAc = () => {
    setGorunenYil(seciliYil);
    setGorunenAy(seciliAy);
    setAyAcik(true);
  };

  const ayDegistir = (fark: number) => {
    const yeniAy = gorunenAy + fark;
    if (yeniAy < 1) {
      setGorunenYil((y) => y - 1);
      setGorunenAy(12);
    } else if (yeniAy > 12) {
      setGorunenYil((y) => y + 1);
      setGorunenAy(1);
    } else {
      setGorunenAy(yeniAy);
    }
  };

  const ics = rutinTakvimi(durum.rutinler ?? [], bugun);

  const rutinTamamla = (o: TakvimOlayi) => {
    if (!o.rutinId) return;
    const yeni = rutinYaptim(durum.rutinler ?? [], o.rutinId, bugun);
    degistir({ ...durum, rutinler: yeni }, `${o.baslik}: yapıldı.`);
  };

  return (
    <>
      <div class="takvim-ust">
        <button type="button" class="takvim-ay-btn" aria-expanded={ayAcik} onClick={ayAc}>
          <span>{ayBasligi(seciliYil, seciliAy)}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        <div class="cipler">
          {secili !== bugun && (
            <button type="button" class="cip" onClick={() => setSecili(bugun)}>
              Bugün
            </button>
          )}
          {ics && (
            <button
              type="button"
              class="cip"
              onClick={() => indir(ics, 'life-app-rutinler.ics', 'text/calendar')}
            >
              Takvime aktar
            </button>
          )}
        </div>
      </div>

      <section class="takvim-hafta-bar" aria-label="Hafta seçimi">
        <button
          type="button"
          class="takvim-ok"
          aria-label="Önceki hafta"
          onClick={() => setSecili(gunEkle(secili, -7))}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <div class="takvim-hafta">
          {hafta.map((tarih) => {
            const g = haftaninGunu(tarih);
            return (
              <button
                key={tarih}
                type="button"
                class={`takvim-gun ${tarih === bugun ? 'bugun' : ''}`}
                aria-pressed={tarih === secili}
                onClick={() => setSecili(tarih)}
              >
                <b>{Number(tarih.slice(8, 10))}</b>
                <small>{GUN_KISA[g]}</small>
                <GunNoktalari olaylar={haftaOlaylari[tarih]} />
              </button>
            );
          })}
        </div>
        <button
          type="button"
          class="takvim-ok"
          aria-label="Sonraki hafta"
          onClick={() => setSecili(gunEkle(secili, 7))}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </section>

      <div class="cipler" role="group" aria-label="Takvim filtresi">
        {FILTRELER.filter((f) => !f.modul || modulAcikMi(durum.moduller, f.modul)).map((f) => (
          <button
            key={f.id}
            type="button"
            class="cip"
            aria-pressed={filtre === f.id}
            onClick={() => setFiltre(f.id)}
          >
            {f.ad}
          </button>
        ))}
      </div>

      <div class="takvim-gun-baslik">
        <h2>{gunBasligi(secili, bugun)}</h2>
        <small>{gunOlaylari.length > 0 ? `${gunOlaylari.length} kayıt` : 'Kayıt yok'}</small>
      </div>

      {gunOlaylari.length === 0 ? (
        <section class="kutu">
          <p class="soluk">Bu gün için kayıt ya da planlanmış iş görünmüyor.</p>
          {modulAcikMi(durum.moduller, 'rutin') && (
            <a class="dugme ikincil" href="#rutin">
              Ev rutinlerine git
            </a>
          )}
        </section>
      ) : (
        <ul class="akis-liste">
          {gunOlaylari.map((o) => (
            <li key={o.id} class={`akis-oge ${o.durum}`}>
              <a class="akis-bag" href={o.href}>
                <i class={`akis-durum-nokta ${o.durum}`} aria-hidden="true" />
                <span>
                  <b>{o.baslik}</b>
                  <small>{o.alt}</small>
                </span>
                <Ok />
              </a>
              {o.tur === 'rutin' && o.durum !== 'yapildi' && (
                <button type="button" class="rutin-yaptim-kucuk" onClick={() => rutinTamamla(o)}>
                  Yaptım
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {ayAcik && (
        <Pencere baslik="Ay seç" kapat={() => setAyAcik(false)}>
          <div class="ay-nav">
            <button
              type="button"
              class="takvim-ok"
              aria-label="Önceki ay"
              onClick={() => ayDegistir(-1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </button>
            <b>{ayBasligi(gorunenYil, gorunenAy)}</b>
            <button
              type="button"
              class="takvim-ok"
              aria-label="Sonraki ay"
              onClick={() => ayDegistir(1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </div>
          <div class="ay-gun-adlari" aria-hidden="true">
            {HAFTA.map((g) => (
              <span key={g}>{GUN_KISA[g]}</span>
            ))}
          </div>
          <div class="ay-izgara">
            {ayHucreleri.map((h) => (
              <button
                key={h.tarih}
                type="button"
                class={`ay-hucre ${h.ayIci ? '' : 'dis'} ${h.tarih === bugun ? 'bugun' : ''}`}
                aria-pressed={h.tarih === secili}
                onClick={() => {
                  setSecili(h.tarih);
                  setAyAcik(false);
                }}
              >
                <b>{h.gun}</b>
                <GunNoktalari olaylar={ayOlaylari[h.tarih]} />
              </button>
            ))}
          </div>
        </Pencere>
      )}
    </>
  );
}
