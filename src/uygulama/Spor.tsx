import { createPortal } from 'preact/compat';
import { useEffect, useState } from 'preact/hooks';
import type { Durum } from '../lib/depo';
import { gunKaydi, gunYaz, sonKg } from '../lib/gunluk';
import { bolgeBul, GUNLER, haftaninGunu, sporOku, type Hareket } from '../lib/program';
import { oncekiKayit } from '../lib/takip';
import { gunFarki } from '../lib/tarih';
import Beden from './Beden';
import { GunSec } from './Ogunler';
import type { EkranOzellik } from './ortak';
import Kart from './Kart';
import ProgramDuzenle from './ProgramDuzenle';

const PLAKALAR: [number, string][] = [
  [70, '#d9482f'],
  [62, '#f2b632'],
  [54, '#2f9aa8'],
  [44, '#8fc9b8'],
  [34, '#e8f4f6'],
];

/** Set tamamlandıkça plaka takılan halter. */
export function Halter({ oran }: { oran: number }) {
  return (
    <svg
      class="halter"
      viewBox="0 0 360 90"
      role="img"
      aria-label={`Antrenmanın yüzde ${Math.round(oran * 100)} kadarı tamam`}
    >
      <rect x="14" y="41" width="332" height="8" rx="4" fill="#b7cbd2" />
      <rect x="116" y="32" width="9" height="26" rx="3" fill="#e8f4f6" />
      <rect x="235" y="32" width="9" height="26" rx="3" fill="#e8f4f6" />
      <path d="M140 45h26M194 45h26" stroke="#6b8b97" stroke-width="8" stroke-dasharray="2 2" />
      {PLAKALAR.slice(0, Math.round(oran * 5)).flatMap(([h, renk], i) =>
        [246 + i * 15, 101 - i * 15].map((x) => (
          <rect key={x} x={x} y={45 - h / 2} width="13" height={h} rx="4" fill={renk} />
        )),
      )}
    </svg>
  );
}

export function antrenmanDurumu(durum: Durum, bugun: string) {
  const a = sporOku(durum.program?.spor?.[haftaninGunu(bugun)] ?? '');
  const yapilan = gunKaydi(durum, bugun).setler ?? {};
  return {
    a,
    toplam: a.hareketler.reduce((t, h) => t + h.set, 0),
    biten: a.hareketler.reduce((t, h) => t + Math.min(h.set, yapilan[h.anahtar] ?? 0), 0),
  };
}

function Sayac({ bitis, kapat, uzat }: { bitis: number; kapat: () => void; uzat: () => void }) {
  const [kalan, setKalan] = useState(() => Math.ceil((bitis - Date.now()) / 1000));
  useEffect(() => {
    const say = () => {
      const n = Math.ceil((bitis - Date.now()) / 1000);
      setKalan(n);
      if (n <= 0) {
        navigator.vibrate?.([200, 100, 200]);
        kapat();
      }
    };
    say();
    const z = setInterval(say, 250);
    return () => clearInterval(z);
    // kapat her çizimde yenilenir; sayaç yalnız bitiş değişince baştan kurulur.
  }, [bitis]);
  // Alt çubuğun içinde durur; içeriğin üstüne binmez.
  const yer = document.getElementById('alt-sayac');
  if (!yer) return null;
  return createPortal(
    <div class="sayac" role="timer">
      <span>Dinlen</span>
      <b>
        {Math.floor(Math.max(0, kalan) / 60)}:{String(Math.max(0, kalan) % 60).padStart(2, '0')}
      </b>
      <button type="button" onClick={uzat}>
        +15 sn
      </button>
      <button type="button" onClick={kapat}>
        Geç
      </button>
    </div>,
    yer,
  );
}

/** "dün", "3 gün önce", "2 hafta önce". */
const neZaman = (gun: number): string =>
  gun <= 1 ? 'dün' : gun < 14 ? `${gun} gün önce` : `${Math.round(gun / 7)} hafta önce`;

export default function Spor(p: EkranOzellik) {
  const { durum, bugun, degistir } = p;
  const bugunku = haftaninGunu(bugun);
  const [gun, setGun] = useState(bugunku);
  const [duzenle, setDuzenle] = useState(false);
  const [bitis, setBitis] = useState<number | null>(null);
  const a = sporOku(durum.program?.spor?.[gun] ?? '');
  const buGun = gun === bugunku;
  const kayit = gunKaydi(durum, bugun);
  const yapilan = (h: Hareket) => (buGun ? Math.min(h.set, kayit.setler?.[h.anahtar] ?? 0) : 0);
  const toplam = a.hareketler.reduce((t, h) => t + h.set, 0);
  const biten = a.hareketler.reduce((t, h) => t + yapilan(h), 0);

  const setIsaretle = (h: Hareket, i: number) => {
    const onceki = yapilan(h);
    // Dolu sete dokunmak onu ve sonrasını geri alır.
    const n = i < onceki ? i : i + 1;
    degistir(gunYaz(durum, bugun, { setler: { ...kayit.setler, [h.anahtar]: n } }));
    const sonSet = biten - onceki + n >= toplam;
    setBitis(n > onceki && h.dinlenme > 0 && !sonSet ? Date.now() + h.dinlenme * 1000 : null);
  };
  const kgYaz = (h: Hareket, kg: number) => {
    if (Number.isFinite(kg) && kg >= 0)
      degistir(gunYaz(durum, bugun, { kg: { ...kayit.kg, [h.anahtar]: kg } }));
  };

  return (
    <>
      <GunSec
        secili={gun}
        bugunku={bugunku}
        sec={setGun}
        etiket={(g) => {
          const x = sporOku(durum.program?.spor?.[g] ?? '');
          return x.ad || (x.hareketler.length > 0 ? `${x.hareketler.length} hareket` : 'Dinlenme');
        }}
      />
      <section class="spor-ust">
        <div>
          <p>{buGun ? 'Bugün' : GUNLER[gun]}</p>
          <h2>{a.ad || (a.hareketler.length > 0 ? 'Antrenman' : 'Dinlenme')}</h2>
          {toplam > 0 && (
            <p class="buyuk">
              {biten} <small>/ {toplam} set</small>
            </p>
          )}
        </div>
        <Beden bolgeler={bolgeBul(a)} />
        {toplam > 0 && <Halter oran={biten / toplam} />}
      </section>
      {a.hareketler.map((h, sira) => {
        const n = yapilan(h);
        const kg = kayit.kg?.[h.anahtar] ?? sonKg(durum, h.anahtar, bugun) ?? h.kg ?? 0;
        const agirlikli = h.adlar.length === 1 && /tekrar|kadar/.test(h.adlar[0]?.hedef ?? '');
        const onceki = agirlikli ? oncekiKayit(durum, h.anahtar, bugun) : null;
        return (
          <section key={h.anahtar} class={`kutu hareket ${n === h.set ? 'bitti' : ''}`}>
            <p class="soluk">
              {sira + 1}. hareket{h.adlar.length > 1 && ', süperset'}
            </p>
            {h.adlar.map((x) => (
              <div key={x.ad}>
                <h2>{x.ad}</h2>
                {x.hedef && h.adlar.length > 1 && <p class="soluk">{x.hedef}</p>}
              </div>
            ))}
            <p class="soluk">
              {[
                `${h.set} set`,
                h.adlar.length === 1 && h.adlar[0]?.hedef,
                h.dinlenme > 0 && `${h.dinlenme} sn dinlenme`,
              ]
                .filter(Boolean)
                .join(', ')}
            </p>
            {onceki && (
              <p class="onceki">
                Geçen sefer: <b>{onceki.kg.toLocaleString('tr-TR')} kg</b>
                {onceki.set > 0 && `, ${onceki.set} set`} · {neZaman(gunFarki(onceki.tarih, bugun))}
              </p>
            )}
            {buGun && (
              <div class="setler">
                {Array.from({ length: h.set }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    class="set"
                    aria-pressed={i < n}
                    aria-label={`${i + 1}. set`}
                    onClick={() => setIsaretle(h, i)}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
            {buGun && agirlikli && (
              <div class="kg">
                <button
                  type="button"
                  aria-label="Ağırlığı azalt"
                  onClick={() => kgYaz(h, Math.max(0, kg - 2.5))}
                >
                  −
                </button>
                <label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={kg}
                    aria-label={`${h.adlar[0]?.ad ?? ''} ağırlığı, kg`}
                    onChange={(e) => kgYaz(h, e.currentTarget.valueAsNumber)}
                  />
                  kg
                </label>
                <button
                  type="button"
                  aria-label="Ağırlığı artır"
                  onClick={() => kgYaz(h, kg + 2.5)}
                >
                  +
                </button>
              </div>
            )}
          </section>
        );
      })}
      {duzenle ? (
        <ProgramDuzenle {...p} tur="spor" gun={gun} kapat={() => setDuzenle(false)} />
      ) : (
        <button
          type="button"
          class={`dugme ${a.hareketler.length > 0 ? 'ikincil' : ''}`}
          onClick={() => setDuzenle(true)}
        >
          {a.hareketler.length > 0 ? 'Bu günü düzenle ya da kopyala' : 'Antrenman yaz'}
        </button>
      )}
      <Kart href="#gelisim" ad="Gelişim" ozet="Haftan, ölçülerin ve ağırlıkların" />
      {bitis !== null && (
        <Sayac bitis={bitis} kapat={() => setBitis(null)} uzat={() => setBitis(bitis + 15_000)} />
      )}
    </>
  );
}
