import { alisverisListesi } from '../lib/alisveris';
import { eksikler, gunKaydi, seciliKalemler, siradakiOgun } from '../lib/gunluk';
import { miktarYaz } from '../lib/katalog';
import { bosMu, ornekDurum } from '../lib/ornek';
import { haftaninGunu, takviyeOku } from '../lib/program';
import { kalanGun } from '../lib/stok';
import { sonYedek, yedekGecikti } from '../lib/yedekHatirlat';
import type { UygulamaTarifi } from '../lib/oneri';
import BunuYap from './BunuYap';
import Cizim from './Cizim';
import { MakroSatiri, yedim } from './Ogunler';
import type { EkranOzellik } from './ortak';
import SktEtiket, { YAKIN_GUN } from './SktEtiket';
import { antrenmanDurumu, Halter } from './Spor';
import Tabak from './Tabak';
import { HapGozu } from './Takviye';

export default function Bugun(
  p: EkranOzellik & {
    sec: (idler: string[]) => void;
    site: UygulamaTarifi[] | null;
    hepsi: UygulamaTarifi[] | null;
  },
) {
  const { durum, bugun, sec } = p;
  const stok = durum.stok ?? [];
  const kayit = gunKaydi(durum, bugun);
  const tarihli = stok
    .map((x) => ({ p: x, n: kalanGun(x, bugun) }))
    .flatMap(({ p: x, n }) => (n === null ? [] : [{ p: x, n }]))
    .sort((a, b) => a.n - b.n);
  const gecen = tarihli.filter((x) => x.n < 0);
  const yakin = tarihli.filter((x) => x.n >= 0 && x.n <= YAKIN_GUN);

  const ogun = siradakiOgun(durum, bugun);
  const kalemler = ogun ? seciliKalemler(ogun, kayit) : [];
  const yok = eksikler(stok, kalemler, bugun);
  const { a, toplam, biten } = antrenmanDurumu(durum, bugun);
  const takviye = takviyeOku(durum.program?.takviye ?? '').find(
    (z) => !kayit.takviye?.includes(z.ad),
  );
  const alinacak = alisverisListesi(durum, bugun).length;
  const programVar = Boolean(
    durum.program?.ogun?.[haftaninGunu(bugun)] || toplam > 0 || durum.program?.takviye,
  );

  const liste = (l: typeof tarihli) => (
    <ul class="liste">
      {l.map(({ p: x }) => (
        <li key={x.id}>
          <button type="button" class="satir" onClick={() => sec([x.id])}>
            <Cizim urun={x.urun} oran={x.miktar / x.ilk} />
            <span>
              <b>{x.ad}</b>
              <small>{miktarYaz(x.miktar, x.birim)}</small>
            </span>
            <SktEtiket parti={x} bugun={bugun} />
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <BunuYap durum={durum} bugun={bugun} degistir={p.degistir} site={p.site} hepsi={p.hepsi} />
      <nav class="kisayol" aria-label="Kısayollar">
        <a href="#alisveris">
          <b>Alışveriş</b>
          <small>{alinacak > 0 ? `${alinacak} ürün` : 'Eksik yok'}</small>
        </a>
        <a href="#tarifler">
          <b>Ne pişirsem?</b>
          <small>Tarifler</small>
        </a>
        <a href="#diyet">
          <b>Diyet</b>
          <small>Hedefim</small>
        </a>
      </nav>
      {ogun && (
        <section class="ogun-sahne">
          <Tabak urunler={kalemler.map((k) => k.urun)} />
          <h2>{ogun.ad} sırada</h2>
          <p>{kalemler.map((k) => k.ad).join(', ')}</p>
          {ogun.makro && <MakroSatiri makro={ogun.makro} />}
          {yok.length > 0 && <p>Mutfakta yetmeyen: {yok.map((k) => k.ad).join(', ')}</p>}
          <button type="button" class="dugme" onClick={() => yedim(p, ogun)}>
            Yedim
          </button>
          <a href="#ogunler">Öğünü aç</a>
        </section>
      )}
      {toplam > 0 && (
        <a class="spor-ust" href="#spor">
          <div>
            <h2>{a.ad || 'Antrenman'}</h2>
            <p>
              {biten} / {toplam} set
            </p>
          </div>
          <span />
          <Halter oran={biten / toplam} />
        </a>
      )}
      {takviye && (
        <div class="hapkutu">
          <HapGozu z={takviye} p={p} />
        </div>
      )}
      {bosMu(durum) && (
        <section class="kutu">
          <h2>Üç adımda başla</h2>
          <ol class="adimlar">
            <li>Evdekileri yaz: alttaki “Ekle”ye dokun.</li>
            <li>Öğün ve antrenman programını ekle.</li>
            <li>Alışveriş listen ve yemek önerilerin kendiliğinden çıksın.</li>
          </ol>
          <button
            type="button"
            class="dugme ikincil"
            onClick={() => p.degistir({ ...durum, ...ornekDurum(bugun) }, 'Örnek veri yüklendi.')}
          >
            Önce örnekle dene
          </button>
        </section>
      )}
      {!programVar && (
        <section class="kutu">
          <h2>Programını ekle</h2>
          <p class="soluk">Öğün, antrenman ve takviyeni yaz; her gün burada sıran gelsin.</p>
          <a class="dugme" href="#ayarlar">
            Hepsini yapıştır
          </a>
          <div class="ikili">
            <a class="dugme ikincil" href="#ogunler">
              Öğün yaz
            </a>
            <a class="dugme ikincil" href="#spor">
              Antrenman yaz
            </a>
          </div>
        </section>
      )}
      {!bosMu(durum) && yedekGecikti(sonYedek(), bugun) && (
        <a class="kutu tarif" href="#ayarlar">
          <span>
            <b>Yedeğini al</b>
            <small class="soluk">Verin yalnız bu telefonda; kaybolursa geri gelmez.</small>
          </span>
        </a>
      )}
      {gecen.length > 0 && (
        <section class="kutu">
          <h2>Tarihi geçenler</h2>
          <p class="kotu">Tüketmeden önce pakete bak. ~ işaretliler tahmindir.</p>
          {liste(gecen)}
        </section>
      )}
      <section class="kutu">
        <h2>Tarihi yaklaşanlar</h2>
        {yakin.length > 0 ? (
          liste(yakin)
        ) : (
          <p class="soluk">
            {stok.length === 0
              ? 'Mutfağın boş. Alttaki "Ekle"ye dokunup evdekileri yaz.'
              : 'Önümüzdeki üç günde tarihi dolan ürün yok.'}
          </p>
        )}
      </section>
    </>
  );
}
