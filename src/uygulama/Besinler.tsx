import { useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import { HEDEFLER, PUANLAR, TURLER, URUN_NOTLARI, type Hedef } from '../lib/besinMetin';
import {
  besinOzeti,
  porsiyonu,
  rehberListesi,
  SIRALAMALAR,
  type BesinOzeti,
  type RehberSuzgeci,
  type Siralama,
} from '../lib/besinRehberi';
import type { Durum } from '../lib/depo';
import { makroHesapla } from '../lib/diyet';
import { miktarYaz, urunler } from '../lib/katalog';
import { Ok } from './Kart';

const SAYFA = 40;
const say = (n: number) => n.toLocaleString('tr', { maximumFractionDigits: 1 });

// Besin sayfasından dönünce arama ve sıralama yerinde kalsın.
let sonSuzgec: RehberSuzgeci = { arama: '', tur: '', sirala: 'protein' };

function Satir({ b }: { b: BesinOzeti }) {
  return (
    <a class="kart besin-kart" href={adresYap('besin', b.id)}>
      <span>
        <b>{b.ad}</b>
        <small>
          P {say(b.protein)} · K {say(b.karb)} · Y {say(b.yag)} g
        </small>
      </span>
      <span class="besin-kcal">
        <b>{b.kcal}</b>
        <small>kcal / {b.birim}</small>
      </span>
      <Ok />
    </a>
  );
}

export default function Besinler({ durum }: { durum: Durum }) {
  const [s, setS] = useState(sonSuzgec);
  const [kac, setKac] = useState(SAYFA);
  const yaz = (yeni: Partial<RehberSuzgeci>) => {
    sonSuzgec = { ...s, ...yeni };
    setS(sonSuzgec);
    setKac(SAYFA);
  };
  const liste = rehberListesi(s, durum.besin);
  return (
    <>
      <div class="besin-suzgec">
        <label class="alan">
          Besin ara
          <input
            type="search"
            value={s.arama}
            placeholder="muz, tavuk, yulaf"
            autocomplete="off"
            onInput={(e) => {
              yaz({ arama: e.currentTarget.value });
            }}
          />
        </label>
        <label class="alan">
          Tür
          <select
            value={s.tur}
            onChange={(e) => {
              yaz({ tur: e.currentTarget.value as RehberSuzgeci['tur'] });
            }}
          >
            <option value="">Hepsi</option>
            {Object.entries(TURLER).map(([id, t]) => (
              <option key={id} value={id}>
                {t.ad}
              </option>
            ))}
          </select>
        </label>
        <label class="alan">
          Sırala
          <select
            value={s.sirala}
            onChange={(e) => {
              yaz({ sirala: e.currentTarget.value as Siralama });
            }}
          >
            {Object.entries(SIRALAMALAR).map(([id, ad]) => (
              <option key={id} value={id}>
                {ad}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p class="soluk" role="status">
        {liste.length} besin. P protein, K karbonhidrat, Y yağ. Et çiğ, tahıl ve baklagil kuru
        tartılır.
      </p>
      <div class="kart-liste">
        {liste.slice(0, kac).map((b) => (
          <Satir key={b.id} b={b} />
        ))}
      </div>
      {liste.length > kac && (
        <button
          type="button"
          class="dugme ikincil"
          onClick={() => {
            setKac(kac + SAYFA);
          }}
        >
          Daha çok göster ({liste.length - kac})
        </button>
      )}
    </>
  );
}

export function BesinSayfasi({ durum, id }: { durum: Durum; id: string }) {
  const b = besinOzeti(id, durum.besin);
  const u = urunler[id];
  if (!b || !u) return <p class="soluk">Bu besin bulunamadı.</p>;
  const tur = TURLER[b.tur];
  const miktar = porsiyonu(id);
  const p = makroHesapla([{ urun: id, miktar }], durum.besin);
  const notlar = URUN_NOTLARI[id] ?? [];
  return (
    <>
      <section class="kutu">
        <p class="hedef">
          <b>{b.kcal}</b> kcal / {b.birim}
        </p>
        <dl class="makrolar">
          {(
            [
              ['Protein', b.protein],
              ['Karbonhidrat', b.karb],
              ['Yağ', b.yag],
              ['Lif', b.lif],
            ] as const
          ).map(([ad, n]) => (
            <div key={ad}>
              <dt>{ad}</dt>
              <dd>{say(n)} g</dd>
            </div>
          ))}
        </dl>
        <p>
          <b>Bir porsiyon ({miktarYaz(miktar, u.birim)}):</b> {p.kcal} kcal, {p.protein} g protein,{' '}
          {p.karb} g karbonhidrat, {p.yag} g yağ.
        </p>
        <p class="soluk">
          {tur.ad}. Karbonhidrata lif dahil değil.
          {b.yaklasik ? ' Değerler yaklaşıktır; paketli üründe etikete bak.' : ''}
        </p>
      </section>
      <section class="kutu">
        <h2 class="bolum-baslik">Ne zaman yenir</h2>
        <ul class="bilgi-madde">
          {tur.zaman.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </section>
      <section class="kutu">
        <h2 class="bolum-baslik">Hedefine göre</h2>
        <ul class="besin-hedef">
          {(Object.keys(HEDEFLER) as Hedef[]).map((h) => {
            const [puan, neden] = tur.hedef[h];
            return (
              <li key={h}>
                <span>
                  <b>{HEDEFLER[h]}</b>
                  <em class={puan}>{PUANLAR[puan]}</em>
                </span>
                <span>{neden}</span>
              </li>
            );
          })}
        </ul>
      </section>
      <section class="kutu">
        <h2 class="bolum-baslik">Sporda etkisi</h2>
        <p>{tur.etki}</p>
        {notlar.length > 0 && (
          <ul class="bilgi-madde">
            {notlar.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}
      </section>
      <a class="dugme ikincil" href={adresYap('bilgi-konu', 'ogun-zamani')}>
        Ne zaman ne yenir
      </a>
    </>
  );
}
