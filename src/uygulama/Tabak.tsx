import { TABAKTA } from './yemekCizimleri';

type Yiyecek = keyof typeof TABAKTA;
const ESLE: [RegExp, Yiyecek][] = [
  [/^yumurta$/, 'yumurta'],
  [/peynir|^lor$|cokelek|mozzarella|labne|yogurt/, 'lor'],
  [/ekme|etimek|lavas/, 'ekmek'],
  [/salatalik|kabak|^biber$|kapya|dolmalik/, 'salatalik'],
  [/domates$/, 'domates'],
  [/patates|havuc/, 'patates'],
  [/tavuk/, 'tavuk'],
  [/hindi/, 'hindi'],
  [/kiyma|kusbasi|biftek|bonfile|pirzola|sucuk|fasulye|nohut|mercimek/, 'kiyma'],
  [/karides|mezgit|somon|levrek|cipura|hamsi|balig/, 'mezgit'],
  [/patlagi/, 'patlak'],
  [/karabugday|bulgur|makarna|kinoa|yulaf/, 'karabugday'],
  [/pirinc/, 'pirinc'],
  [/sebze|brokoli|karnabahar|bezelye|mantar|edamame/, 'sebze'],
  [/yesillik|marul|roka|ispanak|maydanoz/, 'salata'],
  [/muz|elma|cilek|kivi|hurma|meyve|portakal|armut|uzum|nar$/, 'meyve'],
  [/^sut$|kakao|irmik|chia|whey|cikolata|kahve|puding/, 'krema'],
];
const yiyecek = (id: string) => ESLE.find(([d]) => d.test(id))?.[1];

/** Öğündeki yiyecekleri üstüne dizen tabak. */
export default function Tabak({ urunler }: { urunler: (string | null)[] }) {
  const l = [...new Set(urunler.flatMap((u) => (u && yiyecek(u)) || []))].slice(0, 6);
  return (
    <svg class="tabak" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="62" r="57" fill="#000" opacity=".12" />
      <circle cx="60" cy="60" r="57" fill="var(--tabak)" />
      <circle cx="60" cy="60" r="44" fill="var(--tabak2)" />
      {l.map((k, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / l.length;
        const u = l.length > 1 ? 25 : 0;
        return (
          <g
            key={k}
            transform={`translate(${60 + Math.cos(a) * u} ${60 + Math.sin(a) * u}) scale(.56)`}
          >
            {TABAKTA[k]}
          </g>
        );
      })}
    </svg>
  );
}
