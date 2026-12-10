import { useState } from 'preact/hooks';
import { disaAktar, iceAktar, type Durum } from '../lib/depo';

import type { EkranOzellik } from './ortak';
import { ProgramYapistir } from './ProgramDuzenle';

type Tema = 'acik' | 'koyu';

function indir(durum: Durum) {
  const adres = URL.createObjectURL(new Blob([disaAktar(durum)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = adres;
  a.download = `life-app-yedek-${new Date().toLocaleDateString('sv')}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(adres), 1000);
}

export default function Ayarlar(p: EkranOzellik) {
  const { durum, degistir } = p;
  const [yapistir, setYapistir] = useState(false);
  const [tema, setTema] = useState(document.documentElement.dataset['tema'] as Tema);
  const [mesaj, setMesaj] = useState<{ metin: string; hata: boolean } | null>(null);

  function temaSec(yeni: Tema) {
    document.documentElement.dataset['tema'] = yeni;
    localStorage.setItem('life-app:tema', yeni);
    setTema(yeni);
  }

  async function yedektenAl(girdi: HTMLInputElement) {
    const dosya = girdi.files?.[0];
    if (!dosya) return;
    try {
      const yeni = iceAktar(await dosya.text());
      if (confirm('Bu cihazdaki veriler yedektekiyle değiştirilecek. Devam edilsin mi?')) {
        if (degistir(yeni)) setMesaj({ metin: 'Yedek geri yüklendi.', hata: false });
      }
    } catch (e) {
      setMesaj({ metin: e instanceof Error ? e.message : 'Dosya okunamadı.', hata: true });
    }
    girdi.value = '';
  }

  return (
    <>
      <section class="kutu">
        <h2>Program</h2>
        <p class="soluk">Öğün, antrenman ve takviyeni tek seferde yapıştır.</p>
        <button type="button" class="dugme" onClick={() => setYapistir(true)}>
          Programı yapıştır
        </button>
        {yapistir && <ProgramYapistir {...p} kapat={() => setYapistir(false)} />}
      </section>
      <section class="kutu">
        <h2>Tema</h2>
        <div class="ikili">
          {(['acik', 'koyu'] as const).map((t) => (
            <button
              key={t}
              type="button"
              class={`dugme ${t === tema ? '' : 'ikincil'}`}
              aria-pressed={t === tema}
              onClick={() => temaSec(t)}
            >
              {t === 'acik' ? 'Açık' : 'Koyu'}
            </button>
          ))}
        </div>
      </section>
      <section class="kutu">
        <h2>Yedek</h2>
        <p class="soluk">Verilerin yalnız bu cihazda durur. Yedeği dosya olarak sakla.</p>
        <div class="ikili">
          <button type="button" class="dugme" onClick={() => indir(durum)}>
            Yedek indir
          </button>
          <label class="dugme ikincil">
            Yedekten yükle
            <input
              class="gizli"
              type="file"
              accept="application/json"
              onChange={(e) => void yedektenAl(e.currentTarget)}
            />
          </label>
        </div>
        {mesaj && (
          <p role="status" class={mesaj.hata ? 'kotu' : ''}>
            {mesaj.metin}
          </p>
        )}
      </section>
    </>
  );
}
