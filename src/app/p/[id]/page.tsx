import { notFound } from 'next/navigation';
import { AddToCart } from '@/components/add-to-cart';
import { getProduct, LemoonError, money } from '@/lib/lemoon';

export const revalidate = 60;

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id).catch((e: unknown) => {
    if (e instanceof LemoonError && (e.status === 404 || e.status === 400)) notFound();
    throw e;
  });
  const sku = product.skus.find((s) => s.buybox) ?? product.skus[0];
  const offer = sku?.buybox ?? null;
  const image = sku?.images?.[0];
  return (
    <div style={{ display: 'grid', gap: 32, gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {image ? <img className="thumb" src={image.url} alt={image.alt ?? product.name} /> : <div className="thumb" />}
      <div>
        <h1>{product.name}</h1>
        {offer ? (
          <>
            {offer.listPriceCents && offer.listPriceCents > offer.priceCents && <p className="list">{money(offer.listPriceCents)}</p>}
            <p className="price" style={{ fontSize: 28 }}>
              {money(offer.priceCents)}
            </p>
            <p style={{ color: 'var(--muted)' }}>Vendido por {offer.sellerName}</p>
            <AddToCart offerId={offer.offerId} />
          </>
        ) : (
          <p>Indisponível no momento.</p>
        )}
        {/* A descrição vem higienizada pela Lemoon. */}
        {product.description && <div style={{ marginTop: 24 }} dangerouslySetInnerHTML={{ __html: product.description }} />}
      </div>
    </div>
  );
}
