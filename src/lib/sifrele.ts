import { z } from 'zod';

// Parola yavaş türetilir: yedek ele geçse bile deneyerek bulmak zorlaşır.
const TUR = 600_000;
const zarfSemasi = z.object({
  bicim: z.literal('life-app-sifreli-1'),
  tuz: z.base64(),
  iv: z.base64(),
  veri: z.base64(),
});

function yaz64(b: Uint8Array): string {
  let s = '';
  for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return btoa(s);
}
const oku64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function anahtarTuret(parola: string, tuz: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const ham = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(parola.normalize('NFC')),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: tuz, iterations: TUR },
    ham,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function sifrele(metin: string, parola: string): Promise<string> {
  const tuz = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const veri = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await anahtarTuret(parola, tuz),
    new TextEncoder().encode(metin),
  );
  return JSON.stringify({
    bicim: 'life-app-sifreli-1',
    tuz: yaz64(tuz),
    iv: yaz64(iv),
    veri: yaz64(new Uint8Array(veri)),
  });
}

export async function sifreCoz(zarf: string, parola: string): Promise<string> {
  let z;
  try {
    z = zarfSemasi.parse(JSON.parse(zarf));
  } catch {
    throw new Error('Buluttaki yedek okunamadı. Verine dokunulmadı.');
  }
  try {
    const acik = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: oku64(z.iv) },
      await anahtarTuret(parola, oku64(z.tuz)),
      oku64(z.veri),
    );
    return new TextDecoder().decode(acik);
  } catch {
    throw new Error('Parola yanlış ya da yedek bozulmuş. Verine dokunulmadı.');
  }
}
