import { useEffect, useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import {
  agirlikliMi,
  antrenmanYaz,
  artirabilirMi,
  hepsiniYaz,
  kgPlani,
  setiDuzelt,
  setiSil,
  setleriYaz,
  tekrarAraligi,
  yapilanSetler,
} from '../lib/antrenman';
import type { Durum } from '../lib/depo';
import { setlerYaz } from '../lib/gecmis';
import { gunKaydi } from '../lib/gunluk';
import { HAZIR_SPOR_SABLONLARI } from '../lib/hareketler';
import { animasyonKimligi } from '../lib/studyo';
import { baslat, duraklat, gecenSaniye, sifirla } from '../lib/kronometre';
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
  const kayit = gunKaydi(durum, bugun);
  const toplam = a.hareketler.reduce((t, h) => t + h.set, 0);
  const biten = a.hareketler.reduce(
    (t, h) => t + Math.min(h.set, kayit.setler?.[h.anahtar] ?? 0),
    0,
  );
  return { a, toplam, biten, bitti: kayit.antrenman?.bitti === true || biten >= toplam };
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
  const [sifirlaAcik, setSifirlaAcik] = useState(false);
  const [saat, saatYaz] = useKronometre(bugun);
  const [, ciz] = useState(0);
  // Düzeltilen set; seçilmediyse son yapılan.
  const [secili, setSecili] = useState<{ anahtar: string; set: number } | null>(null);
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
  const bitti = hepsiBitti || kayit.antrenman?.bitti === true;
  const basladi = calisiyor || sure > 0 || biten > 0 || bitti;
  const siradaki = a.hareketler.find((h) => yapilan(h) < h.set)?.anahtar;

  useEffect(() => {
    if (!calisiyor) return;
    const z = setInterval(() => ciz((n) => n + 1), 1000);
    return () => clearInterval(z);
  }, [calisiyor]);

  const setIsaretle = (h: Hareket, i: number) => {
    const onceki = yapilan(h);
    if (i < onceki && agirlikliMi(h)) {
      setSecili({ anahtar: h.anahtar, set: i });
      return;
    }
    // Ağırlığı yazılmayan harekette dolu sete dokunmak onu ve sonrasını geri alır.
    const n = i < onceki ? i : i + 1;
    sesiHazirla();
    setSecili(null);
    const yeni = setleriYaz(durum, bugun, h, n);
    // Bittikten sonra eklenen unutulmuş set saati ve dinlenmeyi yeniden başlatmaz.
    if (bitti) {
      degistir(yeni);
      return;
    }
    degistir(antrenmanYaz(yeni, bugun, { ad: a.ad, sn: sure }));
    const sonSet = biten - onceki + n >= toplam;
    const simdi = Date.now();
    saatYaz((k) => ({
      ...(sonSet ? duraklat(k, simdi) : n > onceki ? baslat(k, simdi) : k),
      bitis: n > onceki && h.dinlenme > 0 && !sonSet ? simdi + h.dinlenme * 1000 : null,
    }));
  };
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
    // Tek tek işaretlendiyse yapılmayan set yapılmış sayılmaz.
    const yeni = biten > 0 ? durum : hepsiniYaz(durum, bugun, a.hareketler, true);
    degistir(
      antrenmanYaz(yeni, bugun, { ad: a.ad, bitti: true, ...(sure > 0 && { sn: sure }) }),
      `Antrenman bitti: ${biten > 0 ? biten : toplam} set${sure > 0 ? `, ${sureYaz(sure)}` : ''}.`,
    );
  };
  const sureyiSifirla = () => {
    saatYaz(() => sifirla(bugun));
    setSifirlaAcik(false);
    degistir(antrenmanYaz(durum, bugun, { sn: 0 }));
  };
  const hepsiniSifirla = () => {
    saatYaz(() => sifirla(bugun));
    setSifirlaAcik(false);
    setSecili(null);
    degistir(
      antrenmanYaz(hepsiniYaz(durum, bugun, a.hareketler, false), bugun, { sn: 0 }),
      'Bugünün antrenmanı sıfırlandı.',
    );
  };
  const basla = () => {
    sesiHazirla();
    saatYaz((k) => (calisiyor ? duraklat : baslat)(k, Date.now()));
    if (!calisiyor && kayit.antrenman?.bitti)
      degistir(antrenmanYaz(durum, bugun, { bitti: false }));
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
              {basladi && (
                <div class="spor-sure">
                  <b aria-label={`Geçen süre ${sureYaz(sure)}`}>{sureYaz(sure)}</b>
                  {!hepsiBitti && (
                    <button type="button" onClick={basla}>
                      {calisiyor ? 'Duraklat' : 'Devam et'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => (biten > 0 ? setSifirlaAcik(true) : hepsiniSifirla())}
                  >
                    Sıfırla
                  </button>
                </div>
              )}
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
        {toplam > 0 && (basladi || !buGun) && <Halter oran={biten / toplam} />}
        {buGun && toplam > 0 && !basladi && (
          <div class="spor-basla">
            <button type="button" class="dugme" onClick={basla}>
              İdmanı başlat
            </button>
            <p>Seti bitirince dokun, dinlenme kendiliğinden saymaya başlar.</p>
          </div>
        )}
      </section>
      {a.hareketler.map((h, sira) => {
        const n = yapilan(h);
        const tamam = n === h.set;
        const agirlikli = agirlikliMi(h);
        const setler = buGun ? yapilanSetler(kayit, h.anahtar) : [];
        const plan = agirlikli && buGun ? kgPlani(durum, bugun, h) : [];
        const hedef = tekrarAraligi(h);
        const duzenlenen = secili?.anahtar === h.anahtar && secili.set < n ? secili.set : n - 1;
        const duzenlenenSet = agirlikli ? setler[duzenlenen] : undefined;
        const hareketAdi = h.adlar[0]?.ad ?? '';
        const onceki = agirlikli ? oncekiKayit(durum, h.anahtar, bugun) : null;
        return (
          <section key={h.anahtar} class={`kutu hareket ${tamam ? 'bitti' : ''}`}>
            <div class="hareket-bas">
              <div>
                <p class="soluk">
                  {sira + 1}. hareket{h.adlar.length > 1 && h.set > 1 && ', süperset'}
                </p>
                {h.adlar.map((x) => {
                  const sahne = animasyonKimligi(x.ad);
                  return (
                    <div key={x.ad}>
                      <h2>{x.ad}</h2>
                      {x.hedef && h.adlar.length > 1 && <p class="soluk">{x.hedef}</p>}
                      {sahne && (
                        <a class="hareket-studyo-link" href={adresYap('studyo', sahne)}>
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
                <a href={adresYap('hareket-gecmis', h.anahtar)}>
                  <b>Geçen sefer ({neZaman(gunFarki(onceki.tarih, bugun))}):</b>{' '}
                  {setlerYaz(yapilanSetler(gunKaydi(durum, onceki.tarih), h.anahtar))}
                  <span> Geçmiş →</span>
                </a>
              </p>
            )}
            {artirabilirMi(h, onceki) && (
              <p class="onceki iyi">Bütün setlerde üst sınıra ulaştın, ağırlığı artırabilirsin.</p>
            )}
            {buGun && (
              <div class={`setler ${agirlikli ? 'agirlikli' : ''}`}>
                {Array.from({ length: h.set }, (_, i) => {
                  const x = agirlikli ? setler[i] : undefined;
                  const kg = plan[i] ?? 0;
                  const kgYazi = kg.toLocaleString('tr-TR');
                  const deger = !agirlikli
                    ? String(i + 1)
                    : x
                      ? `${kg > 0 ? kgYazi : ''}×${x.tekrar || '?'}`
                      : kg > 0
                        ? `${kgYazi} kg`
                        : hedef
                          ? [...new Set(hedef)].join('-')
                          : 'Yap';
                  const secildi = n > 1 && duzenlenenSet !== undefined && i === duzenlenen;
                  return (
                    <button
                      key={i}
                      type="button"
                      class={`set ${siradaki === h.anahtar && i === n ? 'sirada' : ''} ${secildi ? 'secili' : ''}`}
                      aria-pressed={i < n}
                      aria-label={
                        x
                          ? `${i + 1}. set: ${kgYazi} kg, ${x.tekrar} tekrar. Düzelt`
                          : `${i + 1}. set${kg > 0 ? `, ${kgYazi} kg` : ''}`
                      }
                      onClick={() => setIsaretle(h, i)}
                    >
                      {agirlikli && <small>{i + 1}. set</small>}
                      <span>{deger}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {duzenlenenSet && (
              <>
                <div class="set-bas">
                  <b>{duzenlenen + 1}. set</b>
                  <button
                    type="button"
                    onClick={() => {
                      setSecili(null);
                      degistir(
                        setiSil(durum, bugun, h, duzenlenen),
                        `${duzenlenen + 1}. set silindi.`,
                      );
                    }}
                  >
                    Bu seti sil
                  </button>
                </div>
                <div class="set-ayar" key={duzenlenen}>
                  <SayiAyari
                    ad={`${hareketAdi}, ${duzenlenen + 1}. set`}
                    birim="kg"
                    deger={duzenlenenSet.kg}
                    adim={2.5}
                    yap={(kg) => degistir(setiDuzelt(durum, bugun, h, duzenlenen, { kg }))}
                  />
                  <SayiAyari
                    ad={`${hareketAdi}, ${duzenlenen + 1}. set`}
                    birim="tekrar"
                    deger={duzenlenenSet.tekrar}
                    adim={1}
                    yap={(tekrar) => degistir(setiDuzelt(durum, bugun, h, duzenlenen, { tekrar }))}
                  />
                </div>
              </>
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
          <button type="button" class="dugme" disabled={bitti} onClick={antrenmaniBitir}>
            {bitti ? 'Antrenman tamam' : 'Antrenmanı bitir'}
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
      <Kart href="#antrenmanlar" ad="Geçmiş antrenmanlar" ozet="Hangi gün, kaç kilo, kaç tekrar" />
      <Kart href="#studyo" ad="Hareket stüdyosu" ozet="24 hareket: kas, form, tempo ve nefes" />
      <Kart
        href="#nefes"
        ad="Nefes & Diyafram"
        ozet="360° nefes, burun vızıltısı ve kaldırış tekniği"
      />
      <Kart href="#gelisim" ad="Gelişim" ozet="Haftan, ölçülerin ve ağırlıkların" />
      {sifirlaAcik && (
        <Pencere baslik="Neyi sıfırlayayım?" kapat={() => setSifirlaAcik(false)}>
          <div class="sablon-liste">
            <button type="button" class="dugme" onClick={sureyiSifirla}>
              Yalnız süreyi
            </button>
            <p class="soluk">Saat sıfırlanır, {biten} setin kilosu ve tekrarı kalır.</p>
            <button type="button" class="dugme ikincil" onClick={hepsiniSifirla}>
              Süreyi ve bugünün setlerini
            </button>
            <p class="soluk">Antrenman baştan başlar. Geçmiş günlere dokunulmaz.</p>
          </div>
        </Pencere>
      )}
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
