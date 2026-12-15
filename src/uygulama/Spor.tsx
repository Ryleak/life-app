import { useEffect, useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import {
  agirlikliMi,
  artirabilirMi,
  gecerliKg,
  hepsiniYaz,
  setleriYaz,
  tekrarYaz,
} from '../lib/antrenman';
import type { Durum } from '../lib/depo';
import { gunKaydi, gunYaz } from '../lib/gunluk';
import { HAZIR_SPOR_SABLONLARI } from '../lib/hareketler';
import { animasyonluHareket } from '../lib/studyo';
import { baslat, duraklat, gecenSaniye } from '../lib/kronometre';
import { bolgeBul, GUNLER, haftaninGunu, sporOku, type Hareket } from '../lib/program';
import { oncekiKayit } from '../lib/takip';
import { gunFarki } from '../lib/tarih';
import Beden from './Beden';
import { GunSec } from './Ogunler';
import type { EkranOzellik } from './ortak';
import Kart from './Kart';
import Pencere from './Pencere';
import ProgramDuzenle from './ProgramDuzenle';
import { sesiHazirla, useKronometre } from './Sayac';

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

/** "dün", "3 gün önce", "2 hafta önce". */
const neZaman = (gun: number): string =>
  gun <= 1 ? 'dün' : gun < 14 ? `${gun} gün önce` : `${Math.round(gun / 7)} hafta önce`;

/** "00:00:13" biçiminde geçen süre. */
const sureYaz = (sn: number): string => {
  const s = Math.max(0, Math.floor(sn));
  const sa = Math.floor(s / 3600);
  const dk = Math.floor((s % 3600) / 60);
  const k = s % 60;
  return [sa, dk, k].map((x) => String(x).padStart(2, '0')).join(':');
};

/** Eksi, sayı, artı. */
function SayiAyari({
  ad,
  birim,
  deger,
  adim,
  yap,
}: {
  ad: string;
  birim: 'kg' | 'tekrar';
  deger: number;
  adim: number;
  yap: (n: number) => void;
}) {
  return (
    <div class="kg">
      <button
        type="button"
        aria-label={`${ad}: ${birim} azalt`}
        onClick={() => yap(Math.max(0, deger - adim))}
      >
        −
      </button>
      <label>
        <input
          type="number"
          inputMode={birim === 'kg' ? 'decimal' : 'numeric'}
          min="0"
          step="any"
          value={deger}
          aria-label={`${ad}, ${birim}`}
          onChange={(e) => {
            const n = e.currentTarget.valueAsNumber;
            if (Number.isFinite(n) && n >= 0) yap(n);
          }}
        />
        {birim}
      </label>
      <button type="button" aria-label={`${ad}: ${birim} artır`} onClick={() => yap(deger + adim)}>
        +
      </button>
    </div>
  );
}

export default function Spor(p: EkranOzellik) {
  const { durum, bugun, degistir } = p;
  const bugunku = haftaninGunu(bugun);
  const [gun, setGun] = useState(bugunku);
  const [duzenle, setDuzenle] = useState(false);
  const [sablonAcik, setSablonAcik] = useState(false);
  const [saat, saatYaz] = useKronometre(bugun);
  const [, ciz] = useState(0);
  const calisiyor = saat.baslangic !== null;
  const sure = gecenSaniye(saat, Date.now());
  const a = sporOku(durum.program?.spor?.[gun] ?? '');
  const buGun = gun === bugunku;
  const kayit = gunKaydi(durum, bugun);
  const yapilan = (h: Hareket) => (buGun ? Math.min(h.set, kayit.setler?.[h.anahtar] ?? 0) : 0);
  const toplam = a.hareketler.reduce((t, h) => t + h.set, 0);
  const biten = a.hareketler.reduce((t, h) => t + yapilan(h), 0);
  const bitenHareket = a.hareketler.filter((h) => yapilan(h) >= h.set).length;
  const hepsiBitti = toplam > 0 && biten >= toplam;

  useEffect(() => {
    if (!calisiyor) return;
    const z = setInterval(() => ciz((n) => n + 1), 1000);
    return () => clearInterval(z);
  }, [calisiyor]);

  const setIsaretle = (h: Hareket, i: number) => {
    const onceki = yapilan(h);
    // Dolu sete dokunmak onu ve sonrasını geri alır.
    const n = i < onceki ? i : i + 1;
    sesiHazirla();
    degistir(setleriYaz(durum, bugun, h, n));
    const sonSet = biten - onceki + n >= toplam;
    const simdi = Date.now();
    saatYaz((k) => ({
      ...(sonSet ? duraklat(k, simdi) : n > onceki ? baslat(k, simdi) : k),
      bitis: n > onceki && h.dinlenme > 0 && !sonSet ? simdi + h.dinlenme * 1000 : null,
    }));
  };
  const kgYaz = (h: Hareket, kg: number) =>
    degistir(gunYaz(durum, bugun, { kg: { ...kayit.kg, [h.anahtar]: kg } }));
  const saatiDurdur = () => saatYaz((k) => ({ ...duraklat(k, Date.now()), bitis: null }));
  const hepsiniSec = () => {
    saatiDurdur();
    degistir(
      hepsiniYaz(durum, bugun, a.hareketler, !hepsiBitti),
      hepsiBitti ? 'Antrenman işaretleri kaldırıldı.' : 'Tüm hareketler işaretlendi.',
    );
  };
  const antrenmaniBitir = () => {
    saatiDurdur();
    degistir(
      hepsiniYaz(durum, bugun, a.hareketler, true),
      sure > 0 ? `Antrenman bitti (${sureYaz(sure)}).` : 'Antrenman bitti.',
    );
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
          <p class="soluk">{buGun ? 'Bugün' : GUNLER[gun]}</p>
          <h2>{a.ad || (a.hareketler.length > 0 ? 'Antrenman' : 'Dinlenme')}</h2>
          {buGun && toplam > 0 ? (
            <>
              <div class="spor-sure">
                <b aria-label={`Geçen süre ${sureYaz(sure)}`}>{sureYaz(sure)}</b>
                <button
                  type="button"
                  onClick={() => {
                    sesiHazirla();
                    saatYaz((k) => (calisiyor ? duraklat : baslat)(k, Date.now()));
                  }}
                >
                  {calisiyor ? 'Duraklat' : sure > 0 ? 'Devam et' : 'Başlat'}
                </button>
              </div>
              <p class="spor-alt-bilgi">
                {bitenHareket} / {a.hareketler.length} egzersiz · {biten} / {toplam} set
              </p>
            </>
          ) : (
            toplam > 0 && (
              <p class="buyuk">
                {a.hareketler.length} <small>egzersiz · {toplam} set</small>
              </p>
            )
          )}
        </div>
        <Beden bolgeler={bolgeBul(a)} />
        {toplam > 0 && <Halter oran={biten / toplam} />}
      </section>
      {a.hareketler.map((h, sira) => {
        const n = yapilan(h);
        const tamam = n === h.set;
        const kg = gecerliKg(durum, bugun, h);
        const agirlikli = agirlikliMi(h);
        const tekrarlar = buGun ? (kayit.tekrar?.[h.anahtar] ?? []) : [];
        const onceki = agirlikli ? oncekiKayit(durum, h.anahtar, bugun) : null;
        return (
          <section key={h.anahtar} class={`kutu hareket ${tamam ? 'bitti' : ''}`}>
            <div class="hareket-bas">
              <div>
                <p class="soluk">
                  {sira + 1}. hareket{h.adlar.length > 1 && ', süperset'}
                </p>
                {h.adlar.map((x) => {
                  const eslesen = animasyonluHareket(x.ad);
                  return (
                    <div key={x.ad}>
                      <h2>{x.ad}</h2>
                      {x.hedef && h.adlar.length > 1 && <p class="soluk">{x.hedef}</p>}
                      {eslesen && (
                        <a class="hareket-studyo-link" href={adresYap('studyo', eslesen.id)}>
                          Nasıl yapılır? İzle →
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
              {tamam && (
                <span class="hareket-tik" aria-label="Tamamlandı">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12.5l4.2 4.2L19 7.5" />
                  </svg>
                </span>
              )}
            </div>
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
                Geçen sefer: {onceki.kg > 0 && <b>{onceki.kg.toLocaleString('tr-TR')} kg</b>}
                {onceki.kg > 0 && ', '}
                {onceki.tekrar.some((t) => t > 0)
                  ? `${onceki.tekrar.map((t) => (t > 0 ? t : '?')).join(', ')} tekrar`
                  : `${onceki.set} set`}{' '}
                · {neZaman(gunFarki(onceki.tarih, bugun))}
              </p>
            )}
            {artirabilirMi(h, onceki) && (
              <p class="onceki iyi">Bütün setlerde üst sınıra ulaştın, ağırlığı artırabilirsin.</p>
            )}
            {buGun && (
              <div class="setler">
                {Array.from({ length: h.set }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    class="set"
                    aria-pressed={i < n}
                    aria-label={`${i + 1}. set${i < n && tekrarlar[i] ? `, ${tekrarlar[i]} tekrar` : ''}`}
                    onClick={() => setIsaretle(h, i)}
                  >
                    {i < n && tekrarlar[i] ? `×${tekrarlar[i]}` : i + 1}
                  </button>
                ))}
              </div>
            )}
            {buGun && agirlikli && (
              <div class="set-ayar">
                <SayiAyari
                  ad={`${h.adlar[0]?.ad ?? ''} ağırlığı`}
                  birim="kg"
                  deger={kg}
                  adim={2.5}
                  yap={(x) => kgYaz(h, x)}
                />
                {n > 0 && (
                  <SayiAyari
                    key={n}
                    ad={`${h.adlar[0]?.ad ?? ''}, ${n}. set`}
                    birim="tekrar"
                    deger={tekrarlar[n - 1] ?? 0}
                    adim={1}
                    yap={(x) => degistir(tekrarYaz(durum, bugun, h, n - 1, x))}
                  />
                )}
              </div>
            )}
          </section>
        );
      })}
      {buGun && toplam > 0 && (
        <div class="spor-bitir">
          <button type="button" class="anahtar" aria-pressed={hepsiBitti} onClick={hepsiniSec}>
            <span class="anahtar-iz" aria-hidden="true" />
            <span>Hepsini seç</span>
          </button>
          <button type="button" class="dugme" onClick={antrenmaniBitir}>
            {hepsiBitti ? 'Antrenman tamam' : 'Antrenmanı bitir'}
          </button>
        </div>
      )}
      {duzenle ? (
        <ProgramDuzenle {...p} tur="spor" gun={gun} kapat={() => setDuzenle(false)} />
      ) : (
        <div class="ikili">
          <button
            type="button"
            class={`dugme ${a.hareketler.length > 0 ? 'ikincil' : ''}`}
            onClick={() => setDuzenle(true)}
          >
            {a.hareketler.length > 0 ? 'Günü düzenle' : 'Antrenman yaz'}
          </button>
          <button type="button" class="dugme ikincil" onClick={() => setSablonAcik(true)}>
            Hazır program
          </button>
        </div>
      )}
      <Kart href="#studyo" ad="Hareket stüdyosu" ozet="24 hareket: kas, form, tempo ve nefes" />
      <Kart
        href="#nefes"
        ad="Nefes & Diyafram"
        ozet="360° nefes, burun vızıltısı ve kaldırış tekniği"
      />
      <Kart href="#gelisim" ad="Gelişim" ozet="Haftan, ölçülerin ve ağırlıkların" />
      {sablonAcik && (
        <Pencere baslik="Hazır 4 günlük programlar" kapat={() => setSablonAcik(false)}>
          <div class="sablon-liste">
            {HAZIR_SPOR_SABLONLARI.map((s) => (
              <div key={s.id} class="sablon-kart">
                <b>{s.ad}</b>
                <p>{s.ozet}</p>
                <p class="soluk">{s.sureNotu}</p>
                <button
                  type="button"
                  class="dugme"
                  onClick={() => {
                    const program = { ...durum.program, spor: { ...s.spor } };
                    if (degistir({ ...durum, program }, `${s.ad} uygulandı.`)) {
                      setSablonAcik(false);
                    }
                  }}
                >
                  Bu programı uygula
                </button>
              </div>
            ))}
          </div>
        </Pencere>
      )}
    </>
  );
}
