import { yol } from '../lib/yol';

export const GET = () =>
  new Response(
    JSON.stringify({
      name: 'life-app',
      short_name: 'life-app',
      description: 'Mutfak, öğün, alışveriş, spor ve takviye takibi',
      lang: 'tr',
      start_url: yol(),
      scope: yol(),
      display: 'standalone',
      background_color: '#dfebef',
      theme_color: '#0b6673',
      icons: [192, 512].map((n) => ({
        src: yol(`ikon-${n}.png`),
        sizes: `${n}x${n}`,
        type: 'image/png',
        purpose: 'any maskable',
      })),
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
