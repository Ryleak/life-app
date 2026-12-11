import type { ComponentChildren } from 'preact';
import { useEffect } from 'preact/hooks';
import { alisverisListesi } from '../lib/alisveris';
import { miktarYaz, urunler, YERLER, type Yer } from '../lib/katalog';
import { grupla, kalanGun, type Grup } from '../lib/stok';
import Cizim from './Cizim';
import type { EkranOzellik } from './ortak';
import SktEtiket, { YAKIN_GUN } from './SktEtiket';

/** Dokununca yerinde açılan bölüm. */
export function Bolum({
  ad,
  ozet,
  acik = false,
  children,
}: {
  ad: string;
  ozet?: string;
  acik?: boolean;
  children: ComponentChildren;
}) {
  return (
    <details class="bolum" open={acik}>
      <summary>
        <span>
          <b>{ad}</b>
          {ozet && <small>{ozet}</small>}
        </span>
        <svg class="ok" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <div class="bolum-ic">{children}</div>
    </details>
  );
}

/** Alt sayfaya giden satır. */
export function Git({ href, ad, ozet }: { href: string; ad: string; ozet?: string }) {
  return (
    <a class="bolum git" href={href}>
      <span>
        <b>{ad}</b>
        {ozet && <small>{ozet}</small>}
      </span>
      <svg class="ok" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 6l6 6-6 6" />
      </svg>
    </a>
  );
}

const kacUrun = (n: number) => (n === 0 ? 'Boş' : `${n} ürün`);

const ASILAN = new Set(['tava', 'spatula', 'cirpici', 'rende', 'bicak', 'kepce']);
const asilir = (g: Grup) => ASILAN.has(urunler[g.enYakin.urun ?? '']?.cizim ?? '');

// Kapak her açılışta değil, ilk girişte bir kez açılır.
let kapakAcildi = false;

export default function Mutfak({
  durum,
  bugun,
  sec,
  ekle,
}: EkranOzellik & {
  sec: (idler: string[]) => void;
  ekle: () => void;
}) {
  const stok = durum.stok ?? [];
  const kapak = !kapakAcildi;
  useEffect(() => {
    kapakAcildi = true;
  }, []);
  const gruplar = grupla(stok);
  const yerde = (yer: Yer) => gruplar.filter((g) => g.yer === yer);

  const raf = (l: Grup[]) => (
    <div class="raf">
      {l.map((g) => (
        <button
          key={g.anahtar}
          type="button"
          class="urun"
          onClick={() => sec(g.partiler.map((p) => p.id))}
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

  const tarihli = stok
    .flatMap((x) => {
      const n = kalanGun(x, bugun);
      return n === null || n > YAKIN_GUN ? [] : [{ x, n }];
    })
    .sort((a, b) => a.n - b.n);
  const alinacak = alisverisListesi(durum, bugun).length;
  const sayi = (...yerler: Yer[]) => yerler.reduce((t, y) => t + yerde(y).length, 0);

  return (
    <div class="mutfak">
      <button type="button" class="dugme" onClick={ekle}>
        Ürün ekle
      </button>
      <Git
        href="#alisveris"
        ad="Alışveriş listesi"
        ozet={alinacak > 0 ? `${alinacak} ürün alınacak` : 'Eksik yok'}
      />
      <Git href="#tarifler" ad="Tarifler" ozet="Evdekilerle ne pişirsem?" />
      {tarihli.length > 0 && (
        <Bolum ad="Tarihi yaklaşanlar" ozet={kacUrun(tarihli.length)} acik>
          <ul class="liste">
            {tarihli.map(({ x }) => (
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
        </Bolum>
      )}
      <Bolum ad={YERLER.buzdolabi} ozet={kacUrun(sayi('buzdolabi', 'sebzelik'))}>
        <div class="dolap">
          {kapak && <div class="kapak" />}
          <div class="bosluk">
            <div class="lamba" />
            {raf(yerde('buzdolabi'))}
            <h3>{YERLER.sebzelik}</h3>
            <div class="sebzelik">{raf(yerde('sebzelik'))}</div>
          </div>
        </div>
      </Bolum>
      <Bolum ad={YERLER.dondurucu} ozet={kacUrun(sayi('dondurucu'))}>
        <div class="cekmece">{raf(yerde('dondurucu'))}</div>
      </Bolum>
      <Bolum ad={YERLER.kiler} ozet={kacUrun(sayi('kiler'))}>
        <div class="kiler">{raf(yerde('kiler'))}</div>
      </Bolum>
      <Bolum ad={YERLER.arac} ozet={kacUrun(sayi('arac'))}>
        <div class="duvar">
          <div class="asili">{raf(arac.filter(asilir))}</div>
          <div class="kiler">{raf(arac.filter((g) => !asilir(g)))}</div>
        </div>
      </Bolum>
      <Bolum ad={YERLER.temizlik} ozet={kacUrun(sayi('temizlik'))}>
        <div class="kiler">{raf(yerde('temizlik'))}</div>
      </Bolum>
    </div>
  );
}
