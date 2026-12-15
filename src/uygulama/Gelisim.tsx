import { useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import {
  agirlikSerileri,
  haftaBasi,
  haftaOzeti,
  OLCULER,
  olcumSil,
  olcumYaz,
  olcuSerisi,
  type Nokta,
  type Olcu,
  type Olcum,
} from '../lib/gelisim';
import { GUN_KISA, HAFTA } from '../lib/program';
import type { EkranOzellik } from './ortak';
import { suYaz } from '../lib/takip';
import Pencere from './Pencere';

const OLCU = Object.entries(OLCULER) as [Olcu, readonly [string, string]][];
const HAREKET_SAYISI = 8;

const tarihYaz = (t: string) =>
  new Date(`${t}T00:00:00`).toLocaleDateString('tr', { day: 'numeric', month: 'short' });
const sayiYaz = (n: number) => n.toLocaleString('tr', { maximumFractionDigits: 1 });
const farkYaz = (n: number, birim: string) =>
  Math.abs(n) < 0.05 ? 'Değişmedi' : `${n > 0 ? '+' : '−'}${sayiYaz(Math.abs(n))} ${birim}`;

/** Tek seri; noktaya dokununca o günün değeri yazar. */
export function Cizgi({ seri, birim, ad }: { seri: Nokta[]; birim: string; ad: string }) {
  const [secili, setSecili] = useState<number | null>(null);
  const i = Math.min(secili ?? seri.length - 1, seri.length - 1);
  const n = seri[i];
  if (!n) return null;
  const ilk = Date.parse(seri[0]?.tarih ?? n.tarih);
  const sure = Date.parse(seri.at(-1)?.tarih ?? n.tarih) - ilk || 1;
  const degerler = seri.map((x) => x.deger);
  const [az, cok] = [Math.min(...degerler), Math.max(...degerler)];
  const acik = cok - az || 1;
  const nokta = seri.map((x) => ({
    x: 12 + ((Date.parse(x.tarih) - ilk) / sure) * 296,
    y: 88 - ((x.deger - az) / acik) * 72,
  }));
  const s = nokta[i] ?? { x: 0, y: 0 };
  return (
    <figure class="cizgi">
      <figcaption>
        <b>
          {sayiYaz(n.deger)} {birim}
        </b>
        <span class="soluk">{tarihYaz(n.tarih)}</span>
      </figcaption>
      <svg
        viewBox="0 0 320 100"
        role="img"
        aria-label={`${ad}: ${seri.map((x) => `${tarihYaz(x.tarih)} ${sayiYaz(x.deger)} ${birim}`).join(', ')}`}
        onPointerDown={(e) => {
          const k = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - k.left) / k.width) * 320;
          let yakin = 0;
          nokta.forEach((p, j) => {
            if (Math.abs(p.x - x) < Math.abs((nokta[yakin]?.x ?? 0) - x)) yakin = j;
          });
          setSecili(yakin);
        }}
      >
        <path class="taban" d="M12 96H308" />
        <path class="imlec" d={`M${s.x} 8V96`} />
        <polyline points={nokta.map((p) => `${p.x},${p.y}`).join(' ')} />
        {nokta.map((p, j) => (
          <circle key={j} cx={p.x} cy={p.y} r={j === i ? 6 : 4} />
        ))}
      </svg>
      <div class="cizgi-alt soluk">
        <span>{tarihYaz(seri[0]?.tarih ?? '')}</span>
        <span>
          En az {sayiYaz(az)}, en çok {sayiYaz(cok)} {birim}
        </span>
        <span>{tarihYaz(seri.at(-1)?.tarih ?? '')}</span>
      </div>
    </figure>
  );
}

const yuzdeFark = (seri: Nokta[]): { yazi: string; yon: 'yukari' | 'asagi' | 'sabit' } | null => {
  if (seri.length < 2) return null;
  const son = seri.at(-1)?.deger ?? 0;
  const onc = seri.at(-2)?.deger ?? 0;
  if (onc <= 0) return null;
  const y = ((son - onc) / onc) * 100;
  if (Math.abs(y) < 0.05) return { yazi: '%0,0', yon: 'sabit' };
  return {
    yazi: `%${Math.abs(y).toLocaleString('tr', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`,
    yon: y > 0 ? 'yukari' : 'asagi',
  };
};

export default function Gelisim(p: EkranOzellik) {
  const { durum, bugun, degistir } = p;
  const [kaydir, setKaydir] = useState(0);
  const [olcu, setOlcu] = useState<Olcu>('kilo');
  const [ekle, setEkle] = useState(false);
  const bas = haftaBasi(bugun, kaydir);
  const hafta = haftaOzeti(durum, bas);
  const onceki = haftaOzeti(durum, haftaBasi(bugun, kaydir - 1));
  const dolu = OLCU.map(([k, [ad, birim]]) => ({
    k,
    ad,
    birim,
    seri: olcuSerisi(durum, k),
  })).filter((x) => x.seri.length > 0);
  const acik = dolu.find((x) => x.k === olcu) ?? dolu[0];
  const agirlik = agirlikSerileri(durum).slice(0, HAREKET_SAYISI);
  const kayitlar = Object.entries(durum.olcumler ?? {}).sort((a, b) => b[0].localeCompare(a[0]));

  return (
    <>
      <section class="kutu">
        <div class="hafta-bas">
          <button type="button" aria-label="Önceki hafta" onClick={() => setKaydir(kaydir - 1)}>
            ‹
          </button>
          <h2>
            {kaydir === 0
              ? 'Bu hafta'
              : kaydir === -1
                ? 'Geçen hafta'
                : `${tarihYaz(bas)} – ${tarihYaz(hafta.gunler[6]?.tarih ?? bas)}`}
          </h2>
          <button
            type="button"
            aria-label="Sonraki hafta"
            disabled={kaydir === 0}
            onClick={() => setKaydir(kaydir + 1)}
          >
            ›
          </button>
        </div>
        <ul class="hafta-gun">
          {hafta.gunler.map((g, i) => (
            <li key={g.tarih} class={g.set > 0 ? 'dolu' : ''}>
              <small>{GUN_KISA[HAFTA[i] ?? 0]}</small>
              <b>{g.set > 0 ? g.set : '·'}</b>
            </li>
          ))}
        </ul>
        <dl class="makrolar">
          <div>
            <dt>Antrenman</dt>
            <dd>{hafta.antrenman} gün</dd>
          </div>
          <div>
            <dt>Set</dt>
            <dd>{hafta.set}</dd>
          </div>
          <div>
            <dt>Yenen öğün</dt>
            <dd>{hafta.ogun}</dd>
          </div>
          <div>
            <dt>Su, günlük ort.</dt>
            <dd>{hafta.su > 0 ? suYaz(hafta.su) : '-'}</dd>
          </div>
        </dl>
        {(hafta.set > 0 || onceki.set > 0) && (
          <p class="soluk">
            Bir önceki hafta: {onceki.antrenman} gün, {onceki.set} set.
          </p>
        )}
      </section>

      <section class="kutu">
        <h2 class="bolum-baslik">Vücut Analizi</h2>
        {!acik && <p class="soluk">Kilonu ve ölçülerini yaz; değişimi burada gör.</p>}
        {acik && (
          <>
            <Cizgi key={acik.k} seri={acik.seri} birim={acik.birim} ad={acik.ad} />
            <ul class="olcu-kartlar">
              {dolu.map((x) => {
                const son = x.seri.at(-1)?.deger ?? 0;
                const yf = yuzdeFark(x.seri);
                return (
                  <li key={x.k}>
                    <button
                      type="button"
                      class="olcu-kart"
                      aria-pressed={x.k === acik.k}
                      onClick={() => setOlcu(x.k)}
                    >
                      <span class="olcu-kart-sol">
                        <span class="olcu-kart-ad">{x.ad}</span>
                        <span class="olcu-deger">
                          <b>{sayiYaz(son)}</b>
                          <small>{x.birim}</small>
                        </span>
                      </span>
                      {yf && (
                        <span class="olcu-fark">
                          {yf.yazi}
                          <span class="olcu-ok" aria-hidden="true">
                            {yf.yon === 'yukari' ? '▲' : yf.yon === 'asagi' ? '▼' : '~'}
                          </span>
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <button type="button" class="dugme" onClick={() => setEkle(true)}>
          Yeni ölçüm
        </button>
        {kayitlar.length > 0 && (
          <details>
            <summary>Bütün ölçümler</summary>
            <ul class="liste">
              {kayitlar.map(([tarih, o]) => (
                <li key={tarih} class="olcum">
                  <span>
                    <b>{tarihYaz(tarih)}</b>
                    <small class="soluk">
                      {OLCU.flatMap(([k, [ad, birim]]) => {
                        const v = o[k];
                        return v === undefined ? [] : [`${ad} ${sayiYaz(v)} ${birim}`];
                      }).join(', ')}
                    </small>
                  </span>
                  <button
                    type="button"
                    class="kucuk-dugme"
                    onClick={() => degistir(olcumSil(durum, tarih), 'Ölçüm silindi.')}
                  >
                    Sil
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <section class="kutu">
        <h2 class="bolum-baslik">Kaldırdığın Ağırlık</h2>
        {agirlik.length === 0 ? (
          <p class="soluk">Antrenmanda ağırlığını yazdıkça gelişimin burada çıkar.</p>
        ) : (
          <ul class="liste">
            {agirlik.map(({ anahtar, ad, seri }) => {
              const fark = (seri.at(-1)?.deger ?? 0) - (seri[0]?.deger ?? 0);
              return (
                <li key={anahtar} class="olcum">
                  <span>
                    <a class="olcum-ac" href={adresYap('hareket-gecmis', anahtar)}>
                      {ad}
                    </a>
                    <small class="soluk">
                      {seri.length > 1
                        ? `${tarihYaz(seri[0]?.tarih ?? '')}: ${sayiYaz(seri[0]?.deger ?? 0)} kg`
                        : 'İlk kayıt'}
                    </small>
                  </span>
                  <span class="al">
                    <b>{sayiYaz(seri.at(-1)?.deger ?? 0)} kg</b>
                    {seri.length > 1 && (
                      <small class={fark > 0 ? 'iyi' : 'soluk'}>{farkYaz(fark, 'kg')}</small>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      {ekle && <OlcumEkle {...p} kapat={() => setEkle(false)} />}
    </>
  );
}

function OlcumEkle({ durum, bugun, degistir, kapat }: EkranOzellik & { kapat: () => void }) {
  const [tarih, setTarih] = useState(bugun);
  const [yazi, setYazi] = useState<Partial<Record<Olcu, string>>>({});
  const girilen = OLCU.flatMap(([k]) => {
    const s = yazi[k]?.trim();
    return s ? [[k, Number(s.replace(',', '.'))] as const] : [];
  });
  const gecerli = girilen.every(([, n]) => n > 0 && n <= 400);
  const tamam = girilen.length > 0 && gecerli && tarih !== '' && tarih <= bugun;
  return (
    <Pencere
      baslik="Ölçüm ekle"
      kapat={kapat}
      alt={
        <button
          type="button"
          class="dugme"
          disabled={!tamam}
          onClick={() => {
            const o = Object.fromEntries(girilen) as Olcum;
            if (degistir(olcumYaz(durum, tarih, o), 'Ölçüm kaydedildi.')) kapat();
          }}
        >
          Kaydet
        </button>
      }
    >
      <p class="soluk">Ölçtüklerini yaz, kalanı boş bırak.</p>
      <div class="ikili">
        {OLCU.map(([k, [ad, birim]]) => (
          <label key={k} class="alan">
            {ad} ({birim})
            <input
              type="text"
              inputMode="decimal"
              autocomplete="off"
              placeholder={sonDeger(durum, k)}
              value={yazi[k] ?? ''}
              onInput={(e) => {
                const v = e.currentTarget.value;
                setYazi((y) => ({ ...y, [k]: v }));
              }}
            />
          </label>
        ))}
      </div>
      <label class="alan">
        Tarih
        <input
          type="date"
          max={bugun}
          value={tarih}
          onInput={(e) => setTarih(e.currentTarget.value)}
        />
      </label>
      {!gecerli && <p class="kotu">Sayıları kontrol et; 0’dan büyük, en çok 400 olmalı.</p>}
    </Pencere>
  );
}

const sonDeger = (d: EkranOzellik['durum'], k: Olcu) => {
  const n = olcuSerisi(d, k).at(-1);
  return n ? `son: ${sayiYaz(n.deger)}` : '';
};
