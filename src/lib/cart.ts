'use client';

import { createCart, getCart, setCartItem, type Cart } from './lemoon';

/** O id do carrinho fica neste navegador; o carrinho em si mora na Lemoon. */
const KEY = 'vitrine:cart';

export async function currentCart(): Promise<Cart | null> {
  const id = window.localStorage.getItem(KEY);
  if (!id) return null;
  try {
    return await getCart(id);
  } catch {
    window.localStorage.removeItem(KEY);
    return null;
  }
}

export async function addToCart(offerId: string, quantity = 1): Promise<Cart> {
  let cart = await currentCart();
  if (!cart) {
    cart = await createCart();
    window.localStorage.setItem(KEY, cart.id);
  }
  const current = cart.items.find((i) => i.offerId === offerId)?.quantity ?? 0;
  return setCartItem(cart.id, offerId, current + quantity);
}

export const updateItem = (cartId: string, offerId: string, quantity: number) => setCartItem(cartId, offerId, quantity);
