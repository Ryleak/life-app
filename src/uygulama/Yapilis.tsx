import type { UygulamaTarifi } from '../lib/oneri';
import { hazirlik, pufNoktalari } from '../lib/puf';

/** Tarifin adımları; kısa yazılmışsa hazırlığı ve püf noktalarıyla. */
export default function Yapilis({ t }: { t: UygulamaTarifi }) {
  const once = t.kendi ? [] : hazirlik(t);
  const puf = t.kendi ? [] : pufNoktalari(t);
  return (
    <>
      <h2>Yapılışı</h2>
      <ol class="adimlar">
        {[...once, ...t.adimlar].map((a, i) => (
          <li key={i}>{a}</li>
        ))}
      </ol>
      {puf.length > 0 && (
        <>
          <h2>Püf noktaları</h2>
          <ul class="adimlar">
            {puf.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
