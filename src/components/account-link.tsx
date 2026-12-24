'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getAccountName } from '@/lib/lemoon';
import { getToken } from '@/lib/session';

/** "Entrar" ou "Olá, Ana" no cabeçalho. */
export function AccountLink() {
  const pathname = usePathname();
  const [name, setName] = useState<string | null>(null);
  // Confere a cada troca de página: entrou ou saiu sem recarregar o site.
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setName(null);
      return;
    }
    getAccountName(token).then((r) => setName(r.firstName ?? 'Minha conta'), () => setName(null));
  }, [pathname]);
  return <Link href={name ? '/minha-conta' : '/entrar'}>{name ? `Olá, ${name}` : 'Entrar'}</Link>;
}
