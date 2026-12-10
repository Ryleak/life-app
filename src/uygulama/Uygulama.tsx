import { useEffect, useState } from 'preact/hooks';
import { yol } from '../lib/yol';
import Ayarlar from './Ayarlar';

const EKRANLAR = {
  bugun: {
    ad: 'Bugün',
    ozet: 'Sıradaki öğün, tarihi yaklaşanlar ve antrenmanın burada toplanacak.',
    ikon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
  },
  mutfak: {
    ad: 'Mutfak',
    ozet: 'Buzdolabı, dondurucu, kiler ve araç gerecin burada duracak.',
    ikon: 'M8.5 2h7A2.5 2.5 0 0 1 18 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 6 19.5v-15A2.5 2.5 0 0 1 8.5 2zM6 9.5h12M9 5.5V7M9 13v3',
  },
  ogunler: {
    ad: 'Öğünler',
    ozet: 'Beslenme planını buradan gireceksin ve değiştireceksin.',
    ikon: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7c-3 0-3-11 0-11z',
  },
  spor: {
    ad: 'Spor',
    ozet: 'Antrenman programın, setlerin ve ağırlıkların burada olacak.',
    ikon: 'M7 12h10M4 9v6M7 7v10M17 7v10M20 9v6',
  },
  takviye: {
    ad: 'Takviye',
    ozet: 'Hap kutun ve takviye stokun burada olacak.',
    ikon: 'M4.5 19.5a5 5 0 0 1 0-7l8-8a5 5 0 0 1 7 7l-8 8a5 5 0 0 1-7 0zM8.5 8.5l7 7',
  },
} as const;
type Ekran = keyof typeof EKRANLAR;

function adresten(): Ekran | 'ayarlar' {
  const ad = location.hash.slice(1);
  if (ad === 'ayarlar') return ad;
  return Object.hasOwn(EKRANLAR, ad) ? (ad as Ekran) : 'bugun';
}

export default function Uygulama() {
  const [ekran, setEkran] = useState(adresten);

  useEffect(() => {
    const degisti = () => {
      setEkran(adresten());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', degisti);
    return () => window.removeEventListener('hashchange', degisti);
  }, []);

  const baslik = ekran === 'ayarlar' ? 'Ayarlar' : EKRANLAR[ekran].ad;
  useEffect(() => {
    document.title = `${baslik} | life-app`;
  }, [baslik]);

  return (
    <div class="sayfa">
      <header class="ust">
        <h1>{baslik}</h1>
        <p class="soluk">{ekran === 'ayarlar' ? 'Tema ve yedek' : EKRANLAR[ekran].ozet}</p>
      </header>
      <main class="icerik">
        {ekran === 'ayarlar' && <Ayarlar />}
        {ekran === 'mutfak' && (
          <a class="dugme" href={yol('tarifler/')}>
            Tariflere bak
          </a>
        )}
        {ekran === 'bugun' && (
          <a class="dugme ikincil" href="#ayarlar">
            Ayarlar ve yedek
          </a>
        )}
      </main>
      <nav class="menu" aria-label="Ana menü">
        {(Object.keys(EKRANLAR) as Ekran[]).map((k) => (
          <a key={k} href={`#${k}`} aria-current={k === ekran ? 'page' : undefined}>
            <span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={EKRANLAR[k].ikon} />
              </svg>
            </span>
            {EKRANLAR[k].ad}
          </a>
        ))}
      </nav>
    </div>
  );
}
