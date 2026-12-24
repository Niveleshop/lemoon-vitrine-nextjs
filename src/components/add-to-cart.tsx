'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { addToCart } from '@/lib/cart';

export function AddToCart({ offerId }: { offerId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <button
        className="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            await addToCart(offerId);
            router.push('/carrinho');
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Não foi possível adicionar');
          } finally {
            setBusy(false);
          }
        }}
      >
        Adicionar ao carrinho
      </button>
      {error && <p className="error">{error}</p>}
    </>
  );
}
