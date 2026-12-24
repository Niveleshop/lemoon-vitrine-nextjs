'use client';

import { useEffect, useState } from 'react';
import { currentCart, updateItem } from '@/lib/cart';
import { checkoutUrl, money, type Cart } from '@/lib/lemoon';

export default function CartPage() {
  const [cart, setCart] = useState<Cart | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    currentCart().then(setCart, (e: Error) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (cart === undefined) return <p>Carregando…</p>;
  if (!cart || cart.items.length === 0) return <p>Seu carrinho está vazio.</p>;

  const change = async (offerId: string, quantity: number) => {
    try {
      setCart(await updateItem(cart.id, offerId, quantity));
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <>
      <h1>Carrinho</h1>
      {cart.items.map((item) => (
        <div key={item.offerId} className="row">
          <span>{item.name}</span>
          <span>
            <button onClick={() => change(item.offerId, item.quantity - 1)}>−</button> {item.quantity}{' '}
            <button onClick={() => change(item.offerId, item.quantity + 1)}>+</button>
          </span>
          <span className="price">{money(item.totalCents)}</span>
        </div>
      ))}
      {cart.warnings.map((w) => (
        <p key={w} className="error">
          {w}
        </p>
      ))}
      <p className="price" style={{ fontSize: 22 }}>
        Produtos: {money(cart.itemsTotalCents - cart.itemsDiscountCents)}
      </p>
      <p style={{ color: 'var(--muted)' }}>Frete e pagamento no próximo passo.</p>
      {/* O checkout é o da Lemoon: o carrinho vai junto e o cliente volta para cá depois da compra. */}
      <a className="button" href={checkoutUrl(cart.id)}>
        Finalizar compra
      </a>
    </>
  );
}
