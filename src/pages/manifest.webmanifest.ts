import { yol } from '../lib/yol';

export const GET = () =>
  new Response(
    JSON.stringify({
      name: 'Edendia',
      short_name: 'Edendia',
      description: 'Mutfak, öğün, alışveriş, spor ve takviye takibi',
      lang: 'tr',
      start_url: yol(),
      scope: yol(),
      display: 'standalone',
      background_color: '#dfebef',
      theme_color: '#dfebef',
      icons: [192, 512].map((n) => ({
        src: yol(`ikon-${n}.png`),
        sizes: `${n}x${n}`,
        type: 'image/png',
        purpose: 'any maskable',
      })),
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
