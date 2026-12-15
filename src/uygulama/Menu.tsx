import { useState } from 'preact/hooks';
import { alisverisListesi } from '../lib/alisveris';
import { gununOgunleri } from '../lib/gunluk';
import {
  ALT_CUBUK_ADET,
  altCubukGuncelle,
  altCubukModulleri,
  MENU_KISAYOLLARI,
  MODUL_GRUPLARI,
  MODUL_LISTESI,
  modulAcikMi,
  modulBilgisi,
  modulDegistir,
  type ModulKimligi,
} from '../lib/modul';
import { idmanGunu } from '../lib/antrenman';
import { haftaninGunu, sporOku, takviyeOku } from '../lib/program';
import { kalanGun } from '../lib/rutin';
import { takvimOlaylari } from '../lib/takvimGorunum';
import { gunFarki } from '../lib/tarih';
import { Ok } from './Kart';
import { dikkatIsteyenler, tahlilTarihleri } from '../lib/tahlil';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';

function ModulIkon({ d }: { d: string }) {
  return (
    <span class="modul-ikon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d={d} />
      </svg>
    </span>
  );
}

/** Tüm modüllerin toplandığı ana menü + alt çubuk ve modül yönetimi. */
export default function Menu({ durum, bugun, degistir }: EkranOzellik) {
  const [cubukAcik, setCubukAcik] = useState(false);
  const [modulAcik, setModulAcik] = useState(false);
  const ayar = durum.moduller;
  const altCubuk = altCubukModulleri(ayar);
  const kisayollar = MENU_KISAYOLLARI.filter((k) => modulAcikMi(ayar, k.modul));

  const rutinler = durum.rutinler ?? [];
  const gecikenRutin = rutinler.filter((r) => kalanGun(r, bugun) < 0).length;
  const bugunRutin = rutinler.filter((r) => kalanGun(r, bugun) === 0).length;
  const bugunOlay = takvimOlaylari(durum, bugun, bugun, bugun).length;
  const stok = durum.stok ?? [];
  const sktYakin = stok.filter(
    (p) => p.skt !== null && p.skt >= bugun && gunFarki(bugun, p.skt) <= 3,
  ).length;
  const sepetSayisi = alisverisListesi(durum, bugun).length;
  const ogunSayisi = gununOgunleri(durum, haftaninGunu(bugun)).length;
  const takviyeSayisi = takviyeOku(durum.program?.takviye ?? '').length;
  const sonOlcumTarih = Object.keys(durum.olcumler ?? {}).sort((a, b) => b.localeCompare(a))[0];
  const sonKilo = sonOlcumTarih ? durum.olcumler?.[sonOlcumTarih]?.kilo : undefined;

  const modulOzeti = (id: ModulKimligi): string => {
    switch (id) {
      case 'takvim':
        return bugunOlay > 0 ? `Bugün ${bugunOlay} kayıt` : 'Aylık ve haftalık görünüm';
      case 'rutin':
        if (rutinler.length === 0) return 'Hazır listeden ev rutinlerini seç';
        if (gecikenRutin > 0) return `${gecikenRutin} iş gecikti · ${rutinler.length} rutin`;
        if (bugunRutin > 0) return `Bugün ${bugunRutin} iş var · ${rutinler.length} rutin`;
        return `${rutinler.length} rutin güncel`;
      case 'mutfak':
        if (stok.length === 0) return 'Dolaplar boş';
        return sktYakin > 0
          ? `${stok.length} ürün · ${sktYakin} tarihi yakın`
          : `${stok.length} ürün`;
      case 'alisveris':
        return sepetSayisi > 0 ? `${sepetSayisi} eksik ürün` : 'Liste boş';
      case 'tarifler':
        return `${(durum.favoriler ?? []).length} favori · evdekilerle öneri`;
      case 'ogunler':
        return ogunSayisi > 0 ? `Bugün ${ogunSayisi} öğün` : 'Öğün planı ekle';
      case 'spor': {
        if (Object.keys(durum.program?.spor ?? {}).length === 0) return 'Program ekle';
        const a = sporOku(durum.program?.spor?.[idmanGunu(durum, bugun)] ?? '');
        return a.hareketler.length > 0 ? `Bugün: ${a.ad || 'Antrenman'}` : 'Bugün dinlenme';
      }
      case 'takviye':
        return takviyeSayisi > 0 ? `${takviyeSayisi} zaman · kutu stoğu` : 'Takviye ekle';
      case 'gelisim':
        return sonKilo !== undefined
          ? `Son kayıt: ${sonKilo.toLocaleString('tr-TR')} kg`
          : 'Ölçü ve su geçmişi';
      case 'diyet':
        return durum.diyet ? 'Hedef ve makro hesabı' : 'İsteğe bağlı hedef ayarla';
      case 'tahliller': {
        const tarih = tahlilTarihleri(durum)[0];
        const dikkat = dikkatIsteyenler(durum).length;
        if (!tarih) return 'Sonuçlarını gir, değişimi izle';
        return dikkat > 0 ? `${dikkat} sonuç dikkat istiyor` : 'Son sonuçlar aralıkta';
      }
      case 'bilgi':
        return 'Antrenman, beslenme, nefes, tahlil';
    }
  };

  return (
    <>
      <section class="modul-ozet-sayilar" aria-label="Hızlı durum">
        <a class="modul-ozet-kutu" href="#rutin">
          <span>Geciken rutin</span>
          <strong>{gecikenRutin}</strong>
        </a>
        <a class="modul-ozet-kutu" href="#takvim">
          <span>Bugün takvim</span>
          <strong>{bugunOlay}</strong>
        </a>
        <a class="modul-ozet-kutu" href="#mutfak">
          <span>Tarihi yakın</span>
          <strong>{sktYakin}</strong>
        </a>
      </section>

      {MODUL_GRUPLARI.map((grup) => {
        const ogeler = MODUL_LISTESI.filter((m) => m.grup === grup.id && modulAcikMi(ayar, m.id));
        if (ogeler.length === 0) return null;
        return (
          <section key={grup.id} class="modul-grup" aria-label={grup.ad}>
            <h2 class="modul-grup-baslik">{grup.ad}</h2>
            <div class="modul-kartlar">
              {ogeler.map((m) => (
                <a key={m.id} class="modul-satir" href={`#${m.id}`}>
                  <ModulIkon d={m.ikon} />
                  <span>
                    <b>{m.ad}</b>
                    <small>{modulOzeti(m.id)}</small>
                  </span>
                  <Ok />
                </a>
              ))}
            </div>
          </section>
        );
      })}

      {kisayollar.length > 0 && (
        <section class="modul-grup" aria-label="Rehberler">
          <h2 class="modul-grup-baslik">Rehberler</h2>
          <div class="modul-kartlar">
            {kisayollar.map((k) => (
              <a key={k.adres} class="modul-satir" href={k.adres}>
                <ModulIkon d={k.ikon} />
                <span>
                  <b>{k.ad}</b>
                  <small>{k.ozet}</small>
                </span>
                <Ok />
              </a>
            ))}
          </div>
        </section>
      )}

      <section class="modul-grup" aria-label="Uygulama düzeni">
        <h2 class="modul-grup-baslik">Düzen ve ayarlar</h2>
        <div class="modul-kartlar">
          <button type="button" class="modul-satir" onClick={() => setCubukAcik(true)}>
            <ModulIkon d="M4 6h16M4 12h16M4 18h16" />
            <span>
              <b>Alt çubuğu düzenle</b>
              <small>Sabitlenenler: {altCubuk.map((id) => modulBilgisi(id).ad).join(', ')}</small>
            </span>
            <Ok />
          </button>
          <button type="button" class="modul-satir" onClick={() => setModulAcik(true)}>
            <ModulIkon d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
            <span>
              <b>Modülleri aç veya kapat</b>
              <small>
                {(ayar?.kapali?.length ?? 0) > 0
                  ? `${ayar?.kapali?.length} modül gizli`
                  : 'Tüm modüller açık'}
              </small>
            </span>
            <Ok />
          </button>
          <a class="modul-satir" href="#ayarlar">
            <ModulIkon d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            <span>
              <b>Ayarlar</b>
              <small>Tema, program, yedek ve hatırlatıcılar</small>
            </span>
            <Ok />
          </a>
        </div>
      </section>

      {cubukAcik && (
        <AltCubukPenceresi
          secili={altCubuk}
          aciklar={MODUL_LISTESI.filter((m) => modulAcikMi(ayar, m.id))}
          kaydet={(yeni) => {
            degistir(
              { ...durum, moduller: altCubukGuncelle(ayar, yeni) },
              'Alt çubuk güncellendi.',
            );
            setCubukAcik(false);
          }}
          kapat={() => setCubukAcik(false)}
        />
      )}

      {modulAcik && (
        <Pencere baslik="Modülleri aç veya kapat" kapat={() => setModulAcik(false)}>
          <p class="soluk">
            Kullanmadığın modülleri gizle; ne Bugün ekranında ne de menüde kalabalık yapar.
          </p>
          <ul class="secim-liste">
            {MODUL_LISTESI.filter((m) => m.kapatilabilir).map((m) => {
              const acik = modulAcikMi(ayar, m.id);
              return (
                <li key={m.id}>
                  <label class="secim-satir">
                    <input
                      type="checkbox"
                      checked={acik}
                      onChange={(e) =>
                        degistir(
                          {
                            ...durum,
                            moduller: modulDegistir(ayar, m.id, e.currentTarget.checked),
                          },
                          e.currentTarget.checked ? `${m.ad} açıldı.` : `${m.ad} gizlendi.`,
                        )
                      }
                    />
                    <span>
                      <b>{m.ad}</b>
                      <small>{m.aciklama}</small>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </Pencere>
      )}
    </>
  );
}

function AltCubukPenceresi({
  secili,
  aciklar,
  kaydet,
  kapat,
}: {
  secili: ModulKimligi[];
  aciklar: (typeof MODUL_LISTESI)[number][];
  kaydet: (yeni: ModulKimligi[]) => void;
  kapat: () => void;
}) {
  const [liste, setListe] = useState<ModulKimligi[]>(secili);

  const degistirSecim = (id: ModulKimligi) => {
    setListe((eski) => {
      if (eski.includes(id)) return eski.filter((x) => x !== id);
      if (eski.length >= ALT_CUBUK_ADET) return [...eski.slice(1), id];
      return [...eski, id];
    });
  };

  return (
    <Pencere
      baslik="Alt çubuğu düzenle"
      kapat={kapat}
      ust={
        <div class="modul-onizleme" aria-label="Alt çubuk önizlemesi">
          <span class="sabit">Bugün</span>
          {Array.from({ length: ALT_CUBUK_ADET }, (_, i) => {
            const id = liste[i];
            return (
              <span key={i} class={id ? 'secili' : 'sabit'}>
                {id ? modulBilgisi(id).ad : '…'}
              </span>
            );
          })}
          <span class="sabit">Menü</span>
        </div>
      }
      alt={
        <button
          type="button"
          class="dugme"
          disabled={liste.length !== ALT_CUBUK_ADET}
          onClick={() => kaydet(liste)}
        >
          Kaydet ({liste.length} / {ALT_CUBUK_ADET})
        </button>
      }
    >
      <p class="soluk">
        Bugün ve Menü sabit kalır. En sık kullandığın {ALT_CUBUK_ADET} modülü seç.
      </p>
      <ul class="secim-liste">
        {aciklar.map((m) => {
          const isaretli = liste.includes(m.id);
          return (
            <li key={m.id}>
              <label class="secim-satir">
                <input type="checkbox" checked={isaretli} onChange={() => degistirSecim(m.id)} />
                <span>
                  <b>{m.ad}</b>
                  <small>{m.aciklama}</small>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </Pencere>
  );
}
