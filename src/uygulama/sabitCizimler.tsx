/** Doluluğa göre değişmeyen ürün ve gereç çizimleri; 72x84 alanına çizilir. */
export const SABIT_CIZIMLER = {
  beyaz: () => (
    <>
      <path d="M16 32l9-18h22l9 18v48H16z" fill="#fff" stroke="#b9cdd3" stroke-width="1.5" />
      <path d="M16 32h40l-9-18H25z" fill="#f2b632" />
      <rect x="27" y="8" width="18" height="8" rx="2" fill="#d79a17" />
      <ellipse cx="36" cy="54" rx="11" ry="14" fill="#fbe4c9" stroke="#f2b632" stroke-width="2.5" />
      <path d="M47 14l9 18v48h-6V34z" fill="#000" opacity=".07" />
    </>
  ),
  lor: () => (
    <>
      <path
        d="M11 30h50l-5 45q-1 6-7 6H23q-6 0-7-6z"
        fill="#fff"
        stroke="#b9cdd3"
        stroke-width="1.5"
      />
      <path d="M13 48q12-9 23 0t23 0l-2 19q-11 8-21 0t-21 0z" fill="#7cc4d4" />
      <rect x="7" y="21" width="58" height="10" rx="5" fill="#0b6673" />
      <rect x="7" y="21" width="58" height="4" rx="2" fill="#fff" opacity=".35" />
      <circle cx="28" cy="57" r="5" fill="#fff" />
      <circle cx="38" cy="55" r="6" fill="#fff" />
      <circle cx="45" cy="60" r="4" fill="#fff" />
    </>
  ),
  yogurt: () => (
    <>
      <path
        d="M11 30h50l-5 45q-1 6-7 6H23q-6 0-7-6z"
        fill="#fff"
        stroke="#b9cdd3"
        stroke-width="1.5"
      />
      <path d="M13 48q12-9 23 0t23 0l-2 19q-11 8-21 0t-21 0z" fill="#8fb7e6" />
      <rect x="7" y="21" width="58" height="10" rx="5" fill="#3f6fb5" />
      <rect x="7" y="21" width="58" height="4" rx="2" fill="#fff" opacity=".35" />
      <path d="M28 60q8-13 16 0-8 6-16 0z" fill="#fff" />
    </>
  ),
  tavuk: () => (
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
      <path d="M16 60q2-17 17-15 18 0 24 10-2 13-18 14-20 3-23-9z" fill="#f2b3a0" />
      <path
        d="M22 60q10-9 28-5M28 65q10-5 20-3"
        stroke="#e3937d"
        stroke-width="2.5"
        fill="none"
        stroke-linecap="round"
      />
      <rect x="42" y="30" width="18" height="14" rx="2" fill="#f2b632" />
      <path
        d="M14 44l10-4M16 54l22-13"
        stroke="#fff"
        stroke-width="3"
        stroke-linecap="round"
        opacity=".6"
      />
    </>
  ),
  mezgit: () => (
    <>
      <path d="M12 24q24 6 48 0l4 50q-28 10-56 0z" fill="#8dc3dd" />
      <path d="M10 14h52l-2 10q-24 6-48 0z" fill="#8dc3dd" />
      <path d="M13 19h46" stroke="#fff" stroke-width="2" stroke-dasharray="4 3" />
      <path
        d="M16 54q14-15 31-3l9-8-2 11 2 12-9-8q-17 11-31-4z"
        fill="#dfe9ec"
        stroke="#6b8b97"
        stroke-width="2"
      />
      <circle cx="24" cy="53" r="2" fill="#2d4148" />
      <path d="M33 49q3 5 0 9" stroke="#6b8b97" stroke-width="2" fill="none" />
      <path
        d="M50 29v12M45 32l10 6M55 32l-10 6"
        stroke="#fff"
        stroke-width="2"
        stroke-linecap="round"
      />
      <path d="M16 32l-2 32" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55" />
    </>
  ),
  sebze: () => (
    <>
      <path d="M12 24q24 6 48 0l4 50q-28 10-56 0z" fill="#6fb08a" />
      <path d="M10 14h52l-2 10q-24 6-48 0z" fill="#6fb08a" />
      <path d="M13 19h46" stroke="#fff" stroke-width="2" stroke-dasharray="4 3" />
      <circle cx="28" cy="46" r="8" fill="#2f7d46" />
      <circle cx="37" cy="43" r="8" fill="#3c9456" />
      <rect x="29" y="50" width="7" height="12" rx="3" fill="#a9d18c" />
      <path d="M44 48l12 5-14 14z" fill="#ef8a3c" />
      <circle cx="24" cy="65" r="4" fill="#d9e8a5" />
      <path d="M16 32l-2 32" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55" />
    </>
  ),
  salatalik: () => (
    <>
      <g transform="rotate(-32 36 60)">
        <rect x="2" y="50" width="66" height="19" rx="10" fill="#3f8f4d" />
        <rect x="5" y="53" width="60" height="5" rx="2.5" fill="#73bb6c" />
        <path
          d="M16 63h5M30 64h6M46 62h5"
          stroke="#2c6e39"
          stroke-width="2.5"
          stroke-linecap="round"
        />
      </g>
      <circle cx="52" cy="70" r="11" fill="#3f8f4d" />
      <circle cx="52" cy="70" r="8.5" fill="#dff0c4" />
      <path
        d="M52 64v3M52 73v3M46 70h3M55 70h3"
        stroke="#a5cf87"
        stroke-width="2.5"
        stroke-linecap="round"
      />
    </>
  ),
  domates: () => (
    <>
      <circle cx="46" cy="60" r="20" fill="#c93a2b" />
      <circle cx="26" cy="61" r="19" fill="#e2503d" />
      <path d="M26 45l-9-4 8 1 1-7 3 7 8-1-8 5z" fill="#3c8a4a" />
      <path d="M46 43l-5-4 6 1 2-6 2 6 6-1-6 5z" fill="#2f7340" />
      <path
        d="M14 58q1-6 6-8"
        stroke="#fff"
        stroke-width="3"
        stroke-linecap="round"
        fill="none"
        opacity=".6"
      />
    </>
  ),
  salata: () => (
    <>
      <path
        d="M36 80q-30-4-30-30 0-9 8-10 1-10 11-9 5-9 15-5 10-2 12 8 10 2 10 12 4 28-26 34z"
        fill="#5da84f"
      />
      <path d="M36 80q-20-8-19-28 8-6 13 2 6-12 14-2 8-4 10 4 0 18-18 24z" fill="#8ccb66" />
      <path
        d="M36 80V52M36 66l-9-8M36 68l10-9"
        stroke="#dff0c4"
        stroke-width="2.5"
        stroke-linecap="round"
        fill="none"
      />
    </>
  ),
  ekmek: () => (
    <>
      <path
        d="M6 46q0-14 14-14h32q14 0 14 14 0 7-5 9v20q0 5-5 5H16q-5 0-5-5V55q-5-2-5-9z"
        fill="#b87a3d"
      />
      <path
        d="M14 47q0-9 9-9h26q9 0 9 9 0 5-4 6v18q0 4-4 4H22q-4 0-4-4V53q-4-1-4-6z"
        fill="#e7bd84"
      />
      <g fill="#a96c33">
        <circle cx="28" cy="50" r="1.8" />
        <circle cx="40" cy="47" r="1.8" />
        <circle cx="45" cy="58" r="1.8" />
        <circle cx="30" cy="62" r="1.8" />
        <circle cx="38" cy="67" r="1.8" />
      </g>
    </>
  ),
  patates: () => (
    <>
      <path d="M8 66q4-18 24-20 22-2 34 14-6 18-28 19-24 2-30-13z" fill="#b65a3a" />
      <path
        d="M13 62q6-12 22-12"
        stroke="#df8a63"
        stroke-width="4"
        stroke-linecap="round"
        fill="none"
      />
      <path
        d="M40 60l4 2M30 70l4-1M52 66l3-2"
        stroke="#8a3f26"
        stroke-width="2.5"
        stroke-linecap="round"
      />
    </>
  ),
  sogan: () => (
    <>
      <path
        d="M36 22q-2 14-14 20-12 8-12 20 2 18 26 18t26-18q0-12-12-20-12-6-14-20z"
        fill="#d18b45"
      />
      <path
        d="M36 30q-14 22-2 50M36 30q14 22 2 50M30 44q-14 12-8 30"
        stroke="#a7652a"
        stroke-width="2"
        fill="none"
      />
    </>
  ),
  makarna: () => (
    <>
      <path d="M16 8h40v70q0 3-3 3H19q-3 0-3-3z" fill="#0b6673" />
      <rect x="23" y="28" width="26" height="42" rx="4" fill="#f5d57f" />
      <path
        d="M27 28v42M31 28v42M35 28v42M39 28v42M43 28v42M46.5 28v42"
        stroke="#dfae3e"
        stroke-width="1.8"
      />
      <path d="M16 14h40" stroke="#fff" stroke-width="2" stroke-dasharray="3 3" opacity=".7" />
      <rect x="23" y="18" width="26" height="6" rx="2" fill="#f2b632" />
    </>
  ),
  tuz: () => (
    <>
      <path
        d="M22 34h28l5 42q0 5-5 5H22q-5 0-5-5z"
        fill="#eef6f8"
        stroke="#b9cdd3"
        stroke-width="2"
      />
      <path d="M19 54h34l2 22q0 5-5 5H22q-5 0-5-5z" fill="#fff" />
      <path d="M22 34q0-16 14-16t14 16z" fill="#9fb4bc" />
      <g fill="var(--alet)">
        <circle cx="31" cy="27" r="1.7" />
        <circle cx="36" cy="24" r="1.7" />
        <circle cx="41" cy="27" r="1.7" />
      </g>
    </>
  ),
  sunger: () => (
    <>
      <rect x="8" y="52" width="56" height="28" rx="6" fill="#f2c849" />
      <rect x="8" y="46" width="56" height="13" rx="6" fill="#3f8f4d" />
      <g fill="#d8a823">
        <circle cx="20" cy="68" r="3" />
        <circle cx="34" cy="72" r="2" />
        <circle cx="46" cy="67" r="3" />
        <circle cx="56" cy="74" r="2" />
      </g>
    </>
  ),
  tava: () => (
    <>
      <rect x="32" y="4" width="8" height="32" rx="4" fill="var(--alet)" />
      <circle cx="36" cy="9" r="2" fill="var(--yuz)" />
      <circle cx="36" cy="57" r="25" fill="var(--alet)" />
      <circle cx="36" cy="57" r="20" fill="#46606a" />
      <path
        d="M22 52q3-9 12-11"
        stroke="#8fa9b2"
        stroke-width="3"
        stroke-linecap="round"
        fill="none"
      />
    </>
  ),
  spatula: () => (
    <>
      <rect x="33" y="4" width="6" height="42" rx="3" fill="#c9975a" />
      <circle cx="36" cy="9" r="1.8" fill="var(--yuz)" />
      <path d="M24 44h24l3 30q0 6-6 6H27q-6 0-6-6z" fill="#e2503d" />
      <path
        d="M30 54v18M36 54v18M42 54v18"
        stroke="var(--yuz)"
        stroke-width="3"
        stroke-linecap="round"
      />
    </>
  ),
  cirpici: () => (
    <>
      <rect x="32" y="4" width="8" height="32" rx="4" fill="#0b6673" />
      <g fill="none" stroke="#9fb4bc" stroke-width="2.5">
        <path d="M36 35q-24 26 0 45 24-19 0-45z" />
        <path d="M36 35q-12 26 0 45 12-19 0-45z" />
        <path d="M36 35v45" />
      </g>
    </>
  ),
  rende: () => (
    <>
      <path d="M26 22q0-16 10-16t10 16" fill="none" stroke="var(--alet)" stroke-width="5" />
      <path d="M22 20h28l7 60H15z" fill="#d4e0e4" stroke="#9fb4bc" stroke-width="2" />
      <g fill="#6b8b97">
        <ellipse cx="26" cy="34" rx="3" ry="2" />
        <ellipse cx="36" cy="34" rx="3" ry="2" />
        <ellipse cx="46" cy="34" rx="3" ry="2" />
        <ellipse cx="26" cy="46" rx="3" ry="2" />
        <ellipse cx="36" cy="46" rx="3" ry="2" />
        <ellipse cx="46" cy="46" rx="3" ry="2" />
        <ellipse cx="26" cy="58" rx="3" ry="2" />
        <ellipse cx="36" cy="58" rx="3" ry="2" />
        <ellipse cx="46" cy="58" rx="3" ry="2" />
        <ellipse cx="26" cy="70" rx="3" ry="2" />
        <ellipse cx="36" cy="70" rx="3" ry="2" />
        <ellipse cx="46" cy="70" rx="3" ry="2" />
      </g>
    </>
  ),
  bicak: () => (
    <>
      <rect x="31" y="4" width="11" height="30" rx="4" fill="var(--alet)" />
      <circle cx="36.5" cy="12" r="1.8" fill="#9fb4bc" />
      <circle cx="36.5" cy="25" r="1.8" fill="#9fb4bc" />
      <path d="M30 34h14v28q-2 14-14 18z" fill="#d4e0e4" />
      <path d="M30 34h5v42l-5 4z" fill="#9fb4bc" />
    </>
  ),
  kepce: () => (
    <>
      <rect x="33" y="4" width="6" height="50" rx="3" fill="#9fb4bc" />
      <path d="M16 56h40q0 22-20 22T16 56z" fill="#7f99a3" />
      <ellipse cx="36" cy="56" rx="20" ry="5" fill="#d4e0e4" />
    </>
  ),
  tencere: () => (
    <>
      <path d="M12 46h48v26q0 9-9 9H21q-9 0-9-9z" fill="#0b6673" />
      <rect x="3" y="50" width="12" height="7" rx="3.5" fill="var(--alet)" />
      <rect x="57" y="50" width="12" height="7" rx="3.5" fill="var(--alet)" />
      <path d="M10 45q4-17 26-17t26 17z" fill="#5b9aa4" />
      <rect x="31" y="20" width="10" height="8" rx="4" fill="var(--alet)" />
      <path d="M18 52v16" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".4" />
    </>
  ),
  tarti: () => (
    <>
      <path d="M10 40h52q-4 18-26 18T10 40z" fill="#d4e0e4" stroke="#9fb4bc" stroke-width="1.5" />
      <path d="M16 60h40l6 20H10z" fill="var(--alet)" />
      <rect x="25" y="65" width="22" height="10" rx="2" fill="#a6dccb" />
      <path d="M29 70h3M34 70h3M39 70h3" stroke="var(--alet)" stroke-width="2.5" />
    </>
  ),
  kap: () => (
    <>
      <rect
        x="14"
        y="26"
        width="44"
        height="22"
        rx="5"
        fill="var(--cam)"
        stroke="var(--cam-k)"
        stroke-width="2"
      />
      <rect x="11" y="20" width="50" height="8" rx="4" fill="#e2503d" />
      <rect
        x="8"
        y="58"
        width="56"
        height="22"
        rx="6"
        fill="var(--cam)"
        stroke="var(--cam-k)"
        stroke-width="2"
      />
      <rect x="5" y="50" width="62" height="9" rx="4" fill="#0b6673" />
    </>
  ),
  tahta: () => (
    <>
      <rect x="8" y="26" width="56" height="54" rx="8" fill="#d6a566" />
      <path
        d="M14 40q20-6 44 2M14 56q24 6 44-2M14 70q20-4 44 2"
        stroke="#b98345"
        stroke-width="2"
        fill="none"
      />
      <rect x="28" y="31" width="16" height="6" rx="3" fill="var(--yuz)" />
    </>
  ),
  blender: () => (
    <>
      <path d="M20 12h32l-5 42H25z" fill="var(--cam)" stroke="var(--cam-k)" stroke-width="2" />
      <path d="M23 32h26l-3 22H26z" fill="#e58aa0" />
      <rect x="18" y="5" width="36" height="8" rx="3" fill="var(--alet)" />
      <path d="M24 54h24l6 26H18z" fill="#0b6673" />
      <circle cx="36" cy="68" r="5" fill="#f2b632" />
    </>
  ),
  firin: () => (
    <>
      <rect x="10" y="22" width="52" height="58" rx="14" fill="var(--alet)" />
      <rect x="17" y="28" width="38" height="13" rx="6" fill="#46606a" />
      <circle cx="27" cy="34.5" r="3" fill="#f2b632" />
      <path d="M36 34.5h12" stroke="#a6dccb" stroke-width="3" stroke-linecap="round" />
      <rect x="16" y="46" width="40" height="28" rx="8" fill="#3a5058" />
      <rect x="28" y="54" width="16" height="7" rx="3.5" fill="#9fb4bc" />
    </>
  ),
};
