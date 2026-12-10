import { useEffect, useState } from 'preact/hooks';
import { miktarYaz, urunler, YERLER, type Yer } from '../lib/katalog';
import { grupla, type Grup, type Parti } from '../lib/stok';
import Cizim from './Cizim';
import SktEtiket from './SktEtiket';

const ASILAN = new Set(['tava', 'spatula', 'cirpici', 'rende', 'bicak', 'kepce']);
const asilir = (g: Grup) => ASILAN.has(urunler[g.enYakin.urun ?? '']?.cizim ?? '');

// Kapak her açılışta değil, ilk girişte bir kez açılır.
let kapakAcildi = false;

export default function Mutfak({
  stok,
  bugun,
  sec,
}: {
  stok: Parti[];
  bugun: string;
  sec: (idler: string[]) => void;
}) {
  const [yer, setYer] = useState<Yer | null>(null);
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

  // Sebzelik buzdolabının içindedir.
  const secenekler = (Object.keys(YERLER) as Yer[]).filter((y) => y !== 'sebzelik');
  const goster = (y: Yer) => yer === null || yer === y;

  return (
    <div class="mutfak">
      <div class="cipler">
        {[null, ...secenekler].map((y) => (
          <button
            key={y}
            type="button"
            class="cip"
            aria-pressed={y === yer}
            onClick={() => setYer(y)}
          >
            {y === null ? 'Hepsi' : YERLER[y]}
          </button>
        ))}
      </div>
      {goster('buzdolabi') && (
        <>
          <h2>{YERLER.buzdolabi}</h2>
          <div class="dolap">
            {kapak && <div class="kapak" />}
            <div class="bosluk">
              <div class="lamba" />
              {raf(yerde('buzdolabi'))}
              <h3>{YERLER.sebzelik}</h3>
              <div class="sebzelik">{raf(yerde('sebzelik'))}</div>
            </div>
          </div>
        </>
      )}
      {goster('dondurucu') && (
        <>
          <h2>{YERLER.dondurucu}</h2>
          <div class="cekmece">{raf(yerde('dondurucu'))}</div>
        </>
      )}
      {goster('kiler') && (
        <>
          <h2>{YERLER.kiler}</h2>
          <div class="kiler">{raf(yerde('kiler'))}</div>
        </>
      )}
      {goster('arac') && (
        <>
          <h2>{YERLER.arac}</h2>
          <div class="duvar">
            <div class="asili">{raf(arac.filter(asilir))}</div>
            <div class="kiler">{raf(arac.filter((g) => !asilir(g)))}</div>
          </div>
        </>
      )}
      {goster('temizlik') && (
        <>
          <h2>{YERLER.temizlik}</h2>
          <div class="kiler">{raf(yerde('temizlik'))}</div>
        </>
      )}
    </div>
  );
}
