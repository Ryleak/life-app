import { useId } from 'preact/hooks';
import { urunler } from '../lib/katalog';
import { SABIT_CIZIMLER } from './sabitCizimler';

interface Ozellik {
  renk: string;
  oran: number;
}
const sinirla = (n: number) => Math.max(0, Math.min(1, n));

function Kavanoz({ renk, oran }: Ozellik) {
  const id = useId();
  const y = 79 - 52 * sinirla(oran);
  const cam = 'M19 22h34q9 5 9 15v33q0 10-10 10H20q-10 0-10-10V37q0-10 9-15z';
  return (
    <>
      <clipPath id={id}>
        <path d={cam} />
      </clipPath>
      <path d={cam} fill="var(--cam)" />
      <g clip-path={`url(#${id})`}>
        <rect x="8" y={y} width="56" height="60" fill={renk} />
        <ellipse cx="36" cy={y} rx="27" ry="3.5" fill="#fff" opacity=".4" />
        {Array.from({ length: 16 }, (_, i) => {
          const tx = 14 + ((i * 19) % 46);
          const ty = y + 6 + ((i * 13) % Math.max(6, 74 - y));
          return (
            <ellipse
              key={i}
              cx={tx}
              cy={ty}
              rx="2.6"
              ry="1.2"
              transform={`rotate(${i * 47} ${tx} ${ty})`}
              fill="#fff"
              opacity=".28"
            />
          );
        })}
        <path d="M52 24v56h12V24z" fill="#000" opacity=".07" />
      </g>
      <path d={cam} fill="none" stroke="var(--cam-k)" stroke-width="2" />
      <path d="M17 40v26" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7" />
      <rect x="14" y="7" width="44" height="14" rx="4" fill="#c9975a" />
      <rect x="14" y="7" width="44" height="5" rx="2.5" fill="#e0b57c" />
      <path d="M14 17h44" stroke="#9c6f3a" stroke-width="1.5" />
    </>
  );
}

function Sise({ renk, oran }: Ozellik) {
  const id = useId();
  const y = 80 - 50 * sinirla(oran);
  const cam = 'M30 12h12v10q11 7 11 20v31q0 7-7 7H26q-7 0-7-7V42q0-13 11-20z';
  return (
    <>
      <clipPath id={id}>
        <path d={cam} />
      </clipPath>
      <path d={cam} fill="var(--cam)" />
      <g clip-path={`url(#${id})`}>
        <rect x="17" y={y} width="40" height="60" fill={renk} />
      </g>
      <path d={cam} fill="none" stroke="var(--cam-k)" stroke-width="2" />
      <rect x="28" y="3" width="16" height="11" rx="3" fill="#2f5c3a" />
      <rect x="19" y="50" width="34" height="18" fill="#fffbe8" />
      <circle cx="36" cy="59" r="5" fill={renk} />
      <path d="M24 40v7" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7" />
    </>
  );
}

function Yumurta({ oran }: Ozellik) {
  const dolu = Math.ceil(sinirla(oran) * 6);
  return (
    <>
      <path d="M3 50h66v10H3z" fill="#96836a" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 18 + (i % 3) * 18;
        const y = i < 3 ? 46 : 57;
        return i < dolu ? (
          <g key={i}>
            <ellipse cx={x} cy={y} rx="8.5" ry="12" fill={i % 2 ? '#efbd92' : '#f6d3b1'} />
            <ellipse cx={x - 3} cy={y - 5} rx="2" ry="3.5" fill="#fff" opacity=".6" />
          </g>
        ) : (
          <ellipse key={i} cx={x} cy={y + 4} rx="8" ry="5" fill="#7d6b55" />
        );
      })}
      <path d="M2 58q8 8 17 0 8 8 17 0 9 8 17 0 9 8 17 0l-5 22H7z" fill="#b8a488" />
      <path d="M7 72h58" stroke="#96836a" stroke-width="2" />
    </>
  );
}

const parlak = (d: string) => (
  <path d={d} stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".5" />
);

const BOYALI: Record<string, (o: Ozellik) => preact.JSX.Element> = {
  kavanoz: (o) => <Kavanoz {...o} />,
  sise: (o) => <Sise {...o} />,
  yumurta: (o) => <Yumurta {...o} />,
  kutu: ({ renk }) => (
    <>
      <path
        d="M11 30h50l-5 45q-1 6-7 6H23q-6 0-7-6z"
        fill="#fff"
        stroke="#b9cdd3"
        stroke-width="1.5"
      />
      <path d="M13 48q12-9 23 0t23 0l-2 19q-11 8-21 0t-21 0z" fill={renk} />
      <rect x="7" y="21" width="58" height="10" rx="5" fill={renk} />
      <rect x="7" y="21" width="58" height="4" rx="2" fill="#fff" opacity=".4" />
    </>
  ),
  poset: ({ renk }) => (
    <>
      <path d="M12 24q24 6 48 0l4 50q-28 10-56 0z" fill={renk} />
      <path d="M10 14h52l-2 10q-24 6-48 0z" fill={renk} />
      <path d="M13 19h46" stroke="#fff" stroke-width="2" stroke-dasharray="4 3" />
      <rect x="23" y="40" width="26" height="22" rx="6" fill="#fff" opacity=".85" />
      <circle cx="36" cy="51" r="6" fill={renk} />
      {parlak('M16 32l-2 32')}
    </>
  ),
  paket: ({ renk }) => (
    <>
      <path d="M15 16h42v62q0 3-3 3H18q-3 0-3-3z" fill={renk} />
      <path d="M15 16l4-6h34l4 6z" fill={renk} />
      <path d="M15 16h42M15 22h42" stroke="#000" stroke-width="1.5" opacity=".16" />
      <rect x="22" y="34" width="28" height="26" rx="5" fill="#fffbe8" />
      <circle cx="36" cy="47" r="7" fill={renk} />
      <path d="M50 16h7v62q0 3-3 3h-4z" fill="#000" opacity=".09" />
      {parlak('M19 30v34')}
    </>
  ),
  tepsi: ({ renk }) => (
    <>
      <rect
        x="4"
        y="34"
        width="64"
        height="46"
        rx="10"
        fill="#f4f8f9"
        stroke="#b9cdd3"
        stroke-width="2"
      />
      <rect x="10" y="40" width="52" height="34" rx="6" fill="#dbe7ea" />
      <path d="M15 60q2-16 17-14 18 0 25 9-2 13-18 14-21 3-24-9z" fill={renk} />
      <path
        d="M22 59q10-8 27-4M28 65q9-4 18-2"
        stroke="#fff"
        stroke-width="2.5"
        fill="none"
        stroke-linecap="round"
        opacity=".5"
      />
      {parlak('M14 46l12-5')}
    </>
  ),
  karton: ({ renk }) => (
    <>
      <path d="M18 30l8-16h20l8 16v51H18z" fill="#fff" stroke="#b9cdd3" stroke-width="1.5" />
      <path d="M18 30h36l-8-16H26z" fill={renk} />
      <rect x="25" y="7" width="22" height="8" rx="2" fill={renk} />
      <path d="M18 52q9-8 18 0t18 0v29H18z" fill={renk} />
      <path d="M46 14l8 16v51h-6V31z" fill="#000" opacity=".08" />
    </>
  ),
  yuvarlak: ({ renk }) => (
    <>
      <circle cx="46" cy="60" r="20" fill={renk} />
      <circle cx="46" cy="60" r="20" fill="#000" opacity=".12" />
      <circle cx="27" cy="59" r="21" fill={renk} />
      <path
        d="M27 40q0-7 6-10"
        stroke="#5d4a2c"
        stroke-width="3"
        stroke-linecap="round"
        fill="none"
      />
      <path d="M30 37q8-9 16-3-7 8-16 3z" fill="#4f9448" />
      {parlak('M13 57q2-8 8-10')}
    </>
  ),
  uzun: ({ renk }) => (
    <>
      {[0, 1].map((i) => (
        <g key={i} transform={`rotate(${i ? -12 : -34} 36 62) translate(0 ${i ? 8 : -4})`}>
          <path d="M8 58q0-9 10-9 26 1 46 8-20 10-46 11-10 0-10-10z" fill={renk} />
          {i === 1 && (
            <path d="M8 58q0-9 10-9 26 1 46 8-20 10-46 11-10 0-10-10z" fill="#000" opacity=".1" />
          )}
          <path d="M9 58q-6-3-7-8 6-1 10 5-4 8-10 9 1-4 7-6z" fill="#3f7d3c" />
          {parlak('M18 54q14-1 24 2')}
        </g>
      ))}
    </>
  ),
  baharat: ({ renk }) => (
    <>
      <path
        d="M20 34h32v42q0 5-5 5H25q-5 0-5-5z"
        fill="var(--cam)"
        stroke="var(--cam-k)"
        stroke-width="2"
      />
      <path d="M21 48h30v28q0 4-4 4H25q-4 0-4-4z" fill={renk} />
      <rect x="18" y="20" width="36" height="15" rx="4" fill="var(--alet)" />
      <rect x="25" y="54" width="22" height="14" rx="2" fill="#fff6dc" />
    </>
  ),
};

export const CIZIM_ADLARI = [...Object.keys(BOYALI), ...Object.keys(SABIT_CIZIMLER)];

export default function Cizim({ urun, oran = 1 }: { urun: string | null; oran?: number }) {
  const u = urun === null ? undefined : urunler[urun];
  const ad = u?.cizim ?? 'kutu';
  const ciz = BOYALI[ad];
  const sabit = SABIT_CIZIMLER[ad as keyof typeof SABIT_CIZIMLER] as
    (() => preact.JSX.Element) | undefined;
  return (
    <svg viewBox="0 0 72 84" aria-hidden="true">
      {ciz ? ciz({ renk: u?.renk ?? '#8fb7c4', oran }) : sabit?.()}
    </svg>
  );
}
