/**
 * Cliente da API pública da loja na Lemoon (/storefront/{loja}/...). Sem chave: a API pública não
 * usa chave no navegador. Valores de preço e frete vêm sempre do servidor da Lemoon.
 */
export const API = (process.env.NEXT_PUBLIC_LEMOON_API_URL ?? 'https://api.uselemoon.com.br').replace(/\/$/, '');
export const STORE = process.env.NEXT_PUBLIC_LEMOON_STORE ?? '';
export const STORE_URL = (process.env.NEXT_PUBLIC_LEMOON_STORE_URL ?? '').replace(/\/$/, '');
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

export interface StoreConfig {
  store: { name: string; slug: string; type: 'store' | 'marketplace' };
  appearance: { logoUrl?: string | null; theme?: Record<string, string> };
}
export interface ProductCard {
  id: string;
  name: string;
  slug: string;
  brand: string | null;
  priceCents: number;
  listPriceCents: number | null;
  image: string | null;
}
export interface SearchResult {
  page: number;
  pageSize: number;
  total: number;
  items: ProductCard[];
}
export interface Offer {
  offerId: string;
  sellerName: string;
  priceCents: number;
  listPriceCents: number | null;
  available?: number;
}
export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string | null;
  /** HTML já higienizado pela Lemoon. */
  description: string | null;
  skus: { id: string; name: string; images: { url: string; alt?: string }[] | null; buybox: Offer | null; offers: Offer[] }[];
}
export interface Cart {
  id: string;
  items: { offerId: string; name: string; image: string | null; quantity: number; unitPriceCents: number; totalCents: number }[];
  itemsTotalCents: number;
  itemsDiscountCents: number;
  /** Com CEP: o frete mais barato e o total estimado. */
  cheapestShippingCents: number | null;
  estimatedTotalCents: number | null;
  warnings: string[];
}

export class LemoonError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function call<T>(path: string, init?: RequestInit & { revalidate?: number }): Promise<T> {
  const { revalidate, ...rest } = init ?? {};
  const res = await fetch(`${API}/storefront/${STORE}${path}`, {
    ...rest,
    headers: { accept: 'application/json', ...(rest.body ? { 'content-type': 'application/json' } : {}), ...rest.headers },
    ...(revalidate !== undefined ? { next: { revalidate } } : { cache: 'no-store' }),
  });
  const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) throw new LemoonError(Array.isArray(data.message) ? data.message.join(', ') : (data.message ?? 'Erro na API da Lemoon'), res.status);
  return data as T;
}

/** Leituras de catálogo (no servidor): em cache por 60 s. */
export const getConfig = () => call<StoreConfig>('/config', { revalidate: 60 });
export const searchProducts = (params: { q?: string; categoryId?: string; page?: number; pageSize?: number } = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, String(v)]));
  return call<SearchResult>(`/products?${qs}`, { revalidate: 60 });
};
export const getProduct = (id: string) => call<Product>(`/products/${id}`, { revalidate: 60 });

/** Carrinho (no navegador): precisa do endereço desta vitrine liberado no painel da loja. */
export const createCart = (postalCode?: string) => call<Cart>('/carts', { method: 'POST', body: JSON.stringify(postalCode ? { postalCode } : {}) });
export const getCart = (cartId: string) => call<Cart>(`/carts/${cartId}`);
export const setCartItem = (cartId: string, offerId: string, quantity: number) =>
  call<Cart>(`/carts/${cartId}/items`, { method: 'PUT', body: JSON.stringify({ offerId, quantity }) });

/** O checkout é o da Lemoon: o cliente paga lá e volta para esta vitrine pela página do pedido. */
export const checkoutUrl = (cartId: string) =>
  `${STORE_URL}/checkout?carrinho=${encodeURIComponent(cartId)}&voltar=${encodeURIComponent(`${SITE_URL}/`)}`;

/**
 * Área do cliente (login sem senha): o cliente pede um código no e-mail usado nas compras e
 * troca por uma sessão de 30 dias. A sessão vai no cabeçalho X-Customer-Token.
 */
export interface Account {
  customer: { name: string; email: string; phone: string | null; document: string | null } | null;
  addresses: unknown[];
  orders: {
    id: string;
    number: number;
    status: string;
    totalCents: number;
    createdAt: string;
    linkToken: string;
    items: { name: string; quantity: number }[];
    packages: { status: string; trackingCode: string | null; trackingUrl: string | null }[];
  }[];
}
export const requestLoginCode = (email: string) => call<{ sent: boolean }>('/account/code', { method: 'POST', body: JSON.stringify({ email }) });
export const createSession = (email: string, code: string) =>
  call<{ sessionToken: string; expiresAt: string }>('/account/session', { method: 'POST', body: JSON.stringify({ email, code }) });
export const getAccount = (token: string) => call<Account>('/account', { headers: { 'x-customer-token': token } });
export const getAccountName = (token: string) => call<{ firstName: string | null }>('/account/me', { headers: { 'x-customer-token': token } });
export const logout = (token: string) => call<void>('/account/logout', { method: 'POST', headers: { 'x-customer-token': token } });
/** Página do pedido na loja da Lemoon (rastreio, pagamento, nota). */
export const orderUrl = (order: { id: string; linkToken: string }) => `${STORE_URL}/pedido/${order.id}?k=${encodeURIComponent(order.linkToken)}`;

export const money = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
