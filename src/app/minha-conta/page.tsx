'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getAccount, logout, money, orderUrl, type Account } from '@/lib/lemoon';
import { clearToken, getToken } from '@/lib/session';

const STATUS: Record<string, string> = {
  pending_payment: 'Aguardando pagamento',
  paid: 'Pago',
  shipped: 'Enviado',
  delivered: 'Entregue',
  canceled: 'Cancelado',
  payment_failed: 'Pagamento recusado',
  expired: 'Expirado',
};

/** Área do cliente: dados e pedidos. Detalhes, rastreio e nota ficam na página do pedido da loja. */
export default function AccountPage() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/entrar');
      return;
    }
    getAccount(token).then(setAccount, (e: Error & { status?: number }) => {
      // Sessão vencida ou encerrada: volta para o login.
      if (e.status === 401) {
        clearToken();
        router.replace('/entrar');
      } else setError(e.message);
    });
  }, [router]);

  const exit = async () => {
    const token = getToken();
    clearToken();
    if (token) await logout(token).catch(() => undefined);
    router.push('/');
  };

  if (error) return <p className="error">{error}</p>;
  if (!account) return <p>Carregando…</p>;

  return (
    <>
      <h1>Olá{account.customer?.name ? `, ${account.customer.name.split(' ')[0]}` : ''}</h1>
      <p style={{ color: 'var(--muted)' }}>{account.customer?.email}</p>
      <h2>Meus pedidos</h2>
      {account.orders.length === 0 && (
        <p>
          Nenhum pedido ainda. <Link href="/">Ver produtos</Link>
        </p>
      )}
      {account.orders.map((o) => (
        <div key={o.id} className="row">
          <span>
            <strong>#{o.number}</strong> · {new Date(o.createdAt).toLocaleDateString('pt-BR')}
            <br />
            <small>{o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}</small>
          </span>
          <span>{STATUS[o.status] ?? o.status}</span>
          <span className="price">{money(o.totalCents)}</span>
          <a href={orderUrl(o)}>Ver pedido</a>
        </div>
      ))}
      <p>
        <button className="link" onClick={exit}>
          Sair
        </button>
      </p>
    </>
  );
}
