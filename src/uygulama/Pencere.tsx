import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

/** Alttan açılan pencere; dışına dokununca, Esc ile ya da Kapat ile kapanır. */
export default function Pencere({
  baslik,
  kapat,
  birakma,
  tam = false,
  geri,
  ust,
  alt,
  children,
}: {
  baslik: string;
  kapat: () => void;
  /** Kaydedilmemiş iş varsa kapatmadan önce sorulacak soru. */
  birakma?: string | undefined;
  /** Ekranı kaplar; içerik değişince boyu oynamaz. */
  tam?: boolean;
  /** Önceki adıma döner. */
  geri?: (() => void) | undefined;
  /** Başlıkla birlikte üstte kalır. */
  ust?: ComponentChildren;
  /** Altta kalır. */
  alt?: ComponentChildren;
  children: ComponentChildren;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  const kapanabilir = () => birakma === undefined || confirm(birakma);
  const dene = () => {
    if (kapanabilir()) ref.current?.close();
  };
  return (
    <dialog
      ref={ref}
      class={tam ? 'pencere tam' : 'pencere'}
      aria-label={baslik}
      onClose={kapat}
      onCancel={(e) => {
        if (!kapanabilir()) e.preventDefault();
      }}
      onClick={(e) => {
        if (e.target === ref.current) dene();
      }}
    >
      <div class="pencere-ic">
        <div class="pencere-ust">
          <div class="pencere-bas">
            {geri && (
              <button type="button" class="kucuk-dugme" onClick={geri}>
                Geri
              </button>
            )}
            <h2>{baslik}</h2>
            <button type="button" class="kucuk-dugme" onClick={dene}>
              Kapat
            </button>
          </div>
          {ust}
        </div>
        {children}
        {alt && <div class="alt-cubuk">{alt}</div>}
      </div>
    </dialog>
  );
}
