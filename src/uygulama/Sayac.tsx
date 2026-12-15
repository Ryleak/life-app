import { useEffect, useState } from 'preact/hooks';
import { KRONOMETRE_ANAHTARI, kronometreOku, type Kronometre } from '../lib/kronometre';

const dinleyiciler = new Set<() => void>();
// Depolama kapalıysa süre yalnız bellekte tutulur.
let bellek: string | null = null;
const oku = (tarih: string): Kronometre => {
  try {
    return kronometreOku(localStorage.getItem(KRONOMETRE_ANAHTARI) ?? bellek, tarih);
  } catch {
    return kronometreOku(bellek, tarih);
  }
};

/** Antrenman saati; bütün ekranlarda aynıdır. */
export function useKronometre(
  tarih: string,
): [Kronometre, (f: (k: Kronometre) => Kronometre) => void] {
  const [, ciz] = useState(0);
  useEffect(() => {
    const f = () => ciz((n) => n + 1);
    dinleyiciler.add(f);
    return () => {
      dinleyiciler.delete(f);
    };
  }, []);
  return [
    oku(tarih),
    (f) => {
      bellek = JSON.stringify(f(oku(tarih)));
      try {
        localStorage.setItem(KRONOMETRE_ANAHTARI, bellek);
      } catch {
        // Yer yoksa bellektekiyle sürer.
      }
      for (const d of dinleyiciler) d();
    },
  ];
}

let ses: AudioContext | null = null;
/** Tarayıcı sesi yalnız dokunuşla açar; sete dokununca hazırlanır. */
export function sesiHazirla() {
  try {
    ses ??= new AudioContext();
    if (ses.state !== 'running') void ses.resume();
  } catch {
    ses = null;
  }
}
function cal() {
  navigator.vibrate?.([200, 100, 200]);
  if (ses?.state !== 'running') return;
  for (const i of [0, 1, 2]) {
    const t = ses.currentTime + i * 0.25;
    const o = ses.createOscillator();
    const g = ses.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.connect(g);
    g.connect(ses.destination);
    o.start(t);
    o.stop(t + 0.2);
  }
}

/** Set arası dinlenme; alt çubuğun içinde durur, ekran değişse de saymayı sürdürür. */
export default function DinlenmeSayaci({ bugun }: { bugun: string }) {
  const [{ bitis }, yaz] = useKronometre(bugun);
  const [, ciz] = useState(0);
  useEffect(() => {
    if (bitis === null) return;
    const say = () => {
      const ms = bitis - Date.now();
      ciz((n) => n + 1);
      if (ms > 0) return;
      // Süre uygulama kapalıyken dolduysa geç gelen ses çalınmaz.
      if (ms > -3000) cal();
      yaz((k) => (k.bitis === bitis ? { ...k, bitis: null } : k));
    };
    say();
    const z = setInterval(say, 250);
    return () => clearInterval(z);
  }, [bitis]);

  const acik = bitis !== null;
  useEffect(() => {
    // Ekran kapanırsa ses çalamaz; dinlenirken açık tutulur.
    if (!acik || !('wakeLock' in navigator)) return;
    let kilit: WakeLockSentinel | null = null;
    let bitti = false;
    const al = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const k = await navigator.wakeLock.request('screen');
        if (bitti) void k.release();
        else kilit = k;
      } catch {
        // Pil tasarrufunda izin verilmeyebilir.
      }
    };
    const gorundu = () => void al();
    gorundu();
    document.addEventListener('visibilitychange', gorundu);
    return () => {
      bitti = true;
      document.removeEventListener('visibilitychange', gorundu);
      void kilit?.release();
    };
  }, [acik]);

  if (bitis === null) return null;
  const sn = Math.max(0, Math.ceil((bitis - Date.now()) / 1000));
  return (
    <div class="sayac" role="timer">
      <span>Dinlen</span>
      <b>
        {Math.floor(sn / 60)}:{String(sn % 60).padStart(2, '0')}
      </b>
      <button type="button" onClick={() => yaz((k) => ({ ...k, bitis: bitis + 15_000 }))}>
        +15 sn
      </button>
      <button type="button" onClick={() => yaz((k) => ({ ...k, bitis: null }))}>
        Geç
      </button>
    </div>
  );
}
