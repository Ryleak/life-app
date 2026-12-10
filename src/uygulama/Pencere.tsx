import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

/** Alttan açılan pencere; dışına dokununca, Esc ile ya da Kapat ile kapanır. */
export default function Pencere({
  baslik,
  kapat,
  birakma,
  children,
}: {
  baslik: string;
  kapat: () => void;
  /** Kaydedilmemiş iş varsa kapatmadan önce sorulacak soru. */
  birakma?: string | undefined;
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
      class="pencere"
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
        <div class="pencere-bas">
          <h2>{baslik}</h2>
          <button type="button" class="kucuk-dugme" onClick={dene}>
            Kapat
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
