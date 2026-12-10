import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

/** Alttan açılan pencere; dışına dokununca, Esc ile ya da Kapat ile kapanır. */
export default function Pencere({
  baslik,
  kapat,
  children,
}: {
  baslik: string;
  kapat: () => void;
  children: ComponentChildren;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      class="pencere"
      aria-label={baslik}
      onClose={kapat}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
    >
      <div class="pencere-ic">
        <div class="pencere-bas">
          <h2>{baslik}</h2>
          <button type="button" class="kucuk-dugme" onClick={() => ref.current?.close()}>
            Kapat
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
