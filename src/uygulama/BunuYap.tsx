import { useState } from 'preact/hooks';
import {
  cesitle,
  gecilenler,
  pisir,
  yemekOnerileri,
  yemekSec,
  yemektenVazgec,
  type YemekOnerisi,
} from '../lib/bunuYap';
import { tarifMakro } from '../lib/diyet';
import { gunYaz } from '../lib/gunluk';
import { miktarYaz } from '../lib/katalog';
import type { UygulamaTarifi } from '../lib/oneri';
import { stoktanDus } from '../lib/stok';
import { ALETLER, type Alet } from '../lib/tarif';
import { MakroSatiri } from './Ogunler';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';
import Tabak from './Tabak';
import Yemediklerim from './Yemediklerim';

const PLAN_GUN = 3;

export const tarifBilgisi = (t: UygulamaTarifi) =>
  [
    `${t.sure} dk`,
    t.alet && ALETLER[t.alet],
    t.bulasik === 0 ? 'yıkanacak kap yok' : t.bulasik && `${t.bulasik} kap yıkanır`,
    `${t.porsiyon} porsiyon`,
  ]
    .filter(Boolean)
    .join(', ');

export default function BunuYap(
  p: EkranOzellik & { site: UygulamaTarifi[] | null; hepsi: UygulamaTarifi[] | null },
) {
  const { durum, bugun, degistir, site } = p;
  const [istememAcik, setIstememAcik] = useState(false);
  const [planAcik, setPlanAcik] = useState(false);
  if (site === null) return <p class="soluk">Yemek seçiliyor…</p>;

  const plan = (durum.yemek?.plan ?? []).flatMap((id) => site.find((t) => t.id === id) ?? []);
  const secilen = plan[0];
  const oneri = yemekOnerileri(durum, site, bugun);
  const t = secilen ?? oneri[0]?.tarif;
  const alet = durum.yemek?.alet;
  const istemem = (durum.istemem?.gruplar?.length ?? 0) + (durum.istemem?.urunler?.length ?? 0);
  const eksik = t ? stoktanDus(durum.stok ?? [], t.malzemeler, bugun).eksik : [];

  return (
    <>
      <section class="ogun-sahne bunu-yap">
        {t && (
          <>
            <Tabak urunler={t.malzemeler.map((m) => m.urun)} />
            <p>{secilen ? 'Yapacağın yemek' : 'Bunu yap'}</p>
            <h2>{t.ad}</h2>
            <p>{tarifBilgisi(t)}</p>
            <MakroSatiri makro={tarifMakro(t, durum.besin)} />
            {eksik.length === 0 ? (
              <p>
                <b>Malzemenin hepsi evde var.</b>
              </p>
            ) : (
              <p>
                <b>{secilen ? 'Listende: ' : 'Alman gereken: '}</b>
                {eksik.map((k) => `${k.ad} ${miktarYaz(k.miktar, k.birim)}`).join(', ')}
              </p>
            )}
          </>
        )}
        {!t && <p>Seçimlerine uyan yemek yok. Pişirme şeklini ya da yemediklerini değiştir.</p>}
        {t && !secilen && (
          <>
            <button
              type="button"
              class="dugme"
              onClick={() =>
                degistir(
                  yemekSec(durum, [t]),
                  eksik.length > 0 ? `${eksik.length} malzeme alışveriş listesinde.` : undefined,
                )
              }
            >
              Bunu yapacağım
            </button>
            <button
              type="button"
              class="dugme sade"
              onClick={() =>
                degistir(gunYaz(durum, bugun, { gecilen: gecilenler(durum, bugun, t.id) }))
              }
            >
              Başka öner
            </button>
          </>
        )}
        {secilen && (
          <>
            {eksik.length > 0 && (
              <a class="dugme" href="#alisveris">
                Alışveriş listesini aç
              </a>
            )}
            <a class={eksik.length > 0 ? 'dugme sade' : 'dugme'} href={`#tarif-${secilen.id}`}>
              Nasıl yapılır?
            </a>
            <div class="ikili">
              <button
                type="button"
                class="dugme sade"
                onClick={() =>
                  degistir(
                    pisir(durum, secilen.id, secilen.malzemeler, bugun),
                    `${secilen.ad} pişti, stoktan düşüldü.`,
                  )
                }
              >
                Pişirdim
              </button>
              <button
                type="button"
                class="dugme sade"
                onClick={() =>
                  degistir(yemektenVazgec(durum, secilen.id), `${secilen.ad} plandan çıktı.`)
                }
              >
                Vazgeç
              </button>
            </div>
            {plan.length > 1 && (
              <p>
                Sonra:{' '}
                {plan
                  .slice(1)
                  .map((x) => x.ad)
                  .join(', ')}
              </p>
            )}
          </>
        )}
        {!secilen && (
          <>
            <div class="cipler">
              {([null, ...Object.keys(ALETLER)] as (Alet | null)[]).map((k) => (
                <button
                  key={k ?? ''}
                  type="button"
                  class="cip"
                  aria-pressed={(alet ?? null) === k}
                  onClick={() =>
                    degistir({ ...durum, yemek: { ...durum.yemek, alet: k ?? undefined } })
                  }
                >
                  {k ? ALETLER[k] : 'Fark etmez'}
                </button>
              ))}
            </div>
            <button type="button" class="dugme sade" onClick={() => setPlanAcik(true)}>
              {PLAN_GUN} günün yemeğini seç
            </button>
            <button type="button" class="dugme sade" onClick={() => setIstememAcik(true)}>
              Yemediklerim{istemem > 0 && ` (${istemem})`}
            </button>
          </>
        )}
      </section>
      {istememAcik && <Yemediklerim {...p} site={p.hepsi} kapat={() => setIstememAcik(false)} />}
      {planAcik && <PlanPenceresi {...p} oneri={oneri} kapat={() => setPlanAcik(false)} />}
    </>
  );
}

function PlanPenceresi({
  durum,
  degistir,
  oneri,
  kapat,
}: EkranOzellik & { oneri: YemekOnerisi[]; kapat: () => void }) {
  const [kaydir, setKaydir] = useState(0);
  const l = cesitle(oneri, PLAN_GUN, kaydir);
  return (
    <Pencere
      baslik={`${PLAN_GUN} günün yemeği`}
      kapat={kapat}
      alt={
        <button
          type="button"
          class="dugme"
          disabled={l.length === 0}
          onClick={() => {
            if (
              degistir(
                yemekSec(
                  durum,
                  l.map((o) => o.tarif),
                ),
                'Yemekler seçildi, eksikler alışveriş listesinde.',
              )
            )
              kapat();
          }}
        >
          Malzemeleri listeye ekle
        </button>
      }
    >
      <ul class="liste">
        {l.map(({ tarif: t, protein, eksik }) => (
          <li key={t.id} class="kutu tarif">
            <Tabak urunler={t.malzemeler.map((m) => m.urun)} />
            <span>
              <b>{t.ad}</b>
              <small class="soluk">
                {protein} g protein, {tarifBilgisi(t)}
              </small>
              <small class={eksik.length > 0 ? 'uyari' : 'iyi'}>
                {eksik.length > 0 ? `${eksik.length} malzeme alınacak` : 'Hepsi mutfakta var'}
              </small>
            </span>
          </li>
        ))}
      </ul>
      <button type="button" class="dugme ikincil" onClick={() => setKaydir(kaydir + 1)}>
        Başka öner
      </button>
    </Pencere>
  );
}
