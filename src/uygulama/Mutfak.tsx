import { useEffect } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import { alisverisListesi } from '../lib/alisveris';
import { miktarYaz, urunler, YERLER, type Yer } from '../lib/katalog';
import { grupla, kalanGun, type Grup } from '../lib/stok';
import Cizim from './Cizim';
import type { EkranOzellik } from './ortak';
import SktEtiket, { YAKIN_GUN } from './SktEtiket';
import Tabak from './Tabak';

export const MUTFAK_YERLERI: Record<string, string> = {
  yaklasan: 'Tarihi yaklaşan',
  buzdolabi: YERLER.buzdolabi,
  dondurucu: YERLER.dondurucu,
  kiler: YERLER.kiler,
  arac: YERLER.arac,
  temizlik: YERLER.temizlik,
};
const RESIM: Record<string, string> = {
  yaklasan: 'yogurt',
  buzdolabi: 'sut',
  dondurucu: 'karisik-sebze',
  kiler: 'makarna',
  arac: 'tava',
  temizlik: 'sunger',
};

const ASILAN = new Set(['tava', 'spatula', 'cirpici', 'rende', 'bicak', 'kepce']);
const asilir = (g: Grup) => ASILAN.has(urunler[g.enYakin.urun ?? '']?.cizim ?? '');

const yaklasanlar = ({ durum, bugun }: EkranOzellik) =>
  (durum.stok ?? [])
    .flatMap((x) => {
      const n = kalanGun(x, bugun);
      return n === null || n > YAKIN_GUN ? [] : [{ x, n }];
    })
    .sort((a, b) => a.n - b.n)
    .map(({ x }) => x);

export default function Mutfak(p: EkranOzellik & { ekle: () => void }) {
  const gruplar = grupla(p.durum.stok ?? []);
  const alinacak = alisverisListesi(p.durum, p.bugun).length;
  const sayi = (k: string) =>
    k === 'yaklasan'
      ? yaklasanlar(p).length
      : gruplar.filter((g) => g.yer === k || (k === 'buzdolabi' && g.yer === 'sebzelik')).length;

  return (
    <>
      <button type="button" class="dugme" onClick={p.ekle}>
        Ürün ekle
      </button>
      <nav class="kartlar" aria-label="Mutfak">
        <a href="#oneri">
          <Tabak urunler={['tavuk-gogsu', 'domates', 'pirinc']} />
          <b>Ne yesem?</b>
          <small>Bana öner</small>
        </a>
        <a href="#tarifler">
          <Cizim urun="tencere" />
          <b>Tarifler</b>
          <small>Evdekilerle</small>
        </a>
        <a href="#alisveris">
          <svg viewBox="0 0 72 84" aria-hidden="true">
            <path d="M16 6h40v72l-7-5-6 5-7-5-7 5-6-5-7 5z" fill="#fff" stroke="#b9cdd3" />
            <path d="M24 22h24M24 34h24M24 46h16" stroke="#6b8b97" stroke-width="4" />
          </svg>
          <b>Alışveriş</b>
          <small>{alinacak > 0 ? `${alinacak} alınacak` : 'Eksik yok'}</small>
        </a>
        {Object.entries(MUTFAK_YERLERI).map(([k, ad]) => {
          const n = sayi(k);
          return (
            <a key={k} href={adresYap('yer', k)} class={k === 'yaklasan' && n > 0 ? 'dikkat' : ''}>
              <Cizim urun={RESIM[k] ?? null} />
              <b>{ad}</b>
              <small>{n === 0 ? (k === 'yaklasan' ? 'Yok' : 'Boş') : `${n} ürün`}</small>
            </a>
          );
        })}
      </nav>
    </>
  );
}

// Kapak her açılışta değil, ilk girişte bir kez açılır.
let kapakAcildi = false;

/** Mutfağın tek bir yeri: kendi sayfasında açılır. */
export function MutfakYeri(
  p: EkranOzellik & { yer: string; sec: (idler: string[]) => void; ekle: () => void },
) {
  const { durum, bugun, sec, yer } = p;
  const kapak = yer === 'buzdolabi' && !kapakAcildi;
  useEffect(() => {
    if (yer === 'buzdolabi') kapakAcildi = true;
  }, [yer]);
  const gruplar = grupla(durum.stok ?? []);
  const yerde = (y: Yer) => gruplar.filter((g) => g.yer === y);

  const raf = (l: Grup[]) => (
    <div class="raf">
      {l.map((g) => (
        <button
          key={g.anahtar}
          type="button"
          class="urun"
          onClick={() => sec(g.partiler.map((x) => x.id))}
        >
          <span class="ust2">
            <Cizim urun={g.enYakin.urun} oran={g.miktar / g.ilk} />
          </span>
          <b>{g.ad}</b>
          <small>{miktarYaz(g.miktar, g.enYakin.birim)}</small>
          <SktEtiket parti={g.enYakin} bugun={bugun} />
        </button>
      ))}
      {Array.from({ length: l.length === 0 ? 3 : (3 - (l.length % 3)) % 3 }, (_, i) => (
        <div key={`bos${i}`} class="urun bos" aria-hidden="true">
          <span class="ust2" />
        </div>
      ))}
    </div>
  );
  const arac = yerde('arac');
  const yaklasan = yaklasanlar(p);

  return (
    <div class="mutfak">
      <button type="button" class="dugme" onClick={p.ekle}>
        Ürün ekle
      </button>
      {yer === 'yaklasan' && yaklasan.length === 0 && <p class="kutu">Tarihi yaklaşan ürün yok.</p>}
      {yer === 'yaklasan' && yaklasan.length > 0 && (
        <ul class="kutu liste">
          {yaklasan.map((x) => (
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
      )}
      {yer === 'buzdolabi' && (
        <div class="dolap">
          {kapak && <div class="kapak" />}
          <div class="bosluk">
            <div class="lamba" />
            {raf(yerde('buzdolabi'))}
            <h3>{YERLER.sebzelik}</h3>
            <div class="sebzelik">{raf(yerde('sebzelik'))}</div>
          </div>
        </div>
      )}
      {yer === 'dondurucu' && <div class="cekmece">{raf(yerde('dondurucu'))}</div>}
      {yer === 'kiler' && <div class="kiler">{raf(yerde('kiler'))}</div>}
      {yer === 'arac' && (
        <div class="duvar">
          <div class="asili">{raf(arac.filter(asilir))}</div>
          <div class="kiler">{raf(arac.filter((g) => !asilir(g)))}</div>
        </div>
      )}
      {yer === 'temizlik' && <div class="kiler">{raf(yerde('temizlik'))}</div>}
    </div>
  );
}
