import Link from 'next/link';
import { money, searchProducts } from '@/lib/lemoon';

export const revalidate = 60;

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string; pagina?: string }> }) {
  const { q, pagina } = await searchParams;
  const page = Math.max(1, Number(pagina) || 1);
  const result = await searchProducts({ q, page, pageSize: 24 });
  return (
    <>
      <form style={{ marginBottom: 24 }}>
        <input name="q" defaultValue={q} placeholder="Buscar produtos" style={{ padding: 10, width: '100%', maxWidth: 420 }} />
      </form>
      <div className="grid">
        {result.items.map((p) => (
          <Link key={p.id} href={`/p/${p.id}`} className="card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.image ? <img src={p.image} alt={p.name} loading="lazy" /> : <div className="thumb" />}
            <span>{p.name}</span>
            {p.listPriceCents && p.listPriceCents > p.priceCents && <span className="list">{money(p.listPriceCents)}</span>}
            <span className="price">{money(p.priceCents)}</span>
          </Link>
        ))}
      </div>
      {result.total > page * result.pageSize && (
        <p style={{ marginTop: 24 }}>
          <Link className="button" href={`/?${new URLSearchParams({ ...(q ? { q } : {}), pagina: String(page + 1) })}`}>
            Mais produtos
          </Link>
        </p>
      )}
    </>
  );
}
