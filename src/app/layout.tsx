import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { AccountLink } from '@/components/account-link';
import { getConfig } from '@/lib/lemoon';

export async function generateMetadata(): Promise<Metadata> {
  const config = await getConfig().catch(() => null);
  return { title: config?.store.name ?? 'Vitrine' };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const config = await getConfig().catch(() => null);
  return (
    <html lang="pt-BR">
      <body>
        <header className="header">
          <Link href="/" className="brand">
            {config?.store.name ?? 'Minha loja'}
          </Link>
          <nav>
            <AccountLink />
            <Link href="/carrinho">Carrinho</Link>
          </nav>
        </header>
        <main className="main">{children}</main>
        <footer className="footer">Vitrine feita com a API da Lemoon · checkout seguro na Lemoon</footer>
      </body>
    </html>
  );
}
