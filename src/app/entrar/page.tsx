'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { createSession, requestLoginCode } from '@/lib/lemoon';
import { saveToken } from '@/lib/session';

/** Login sem senha: código de 6 dígitos no e-mail usado nas compras da loja. */
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ask = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await requestLoginCode(email);
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const confirm = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const session = await createSession(email, code);
      saveToken(session.sessionToken);
      router.push('/minha-conta');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1>Entrar</h1>
      {!sent ? (
        <form onSubmit={ask} className="form">
          <label>
            E-mail usado nas compras
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
          <button className="button" disabled={busy}>
            Receber código
          </button>
        </form>
      ) : (
        <form onSubmit={confirm} className="form">
          <p>Se houver compras com {email}, enviamos um código de 6 dígitos. Ele vale por alguns minutos.</p>
          <label>
            Código
            <input inputMode="numeric" pattern="[0-9]{6}" required value={code} onChange={(e) => setCode(e.target.value.trim())} autoComplete="one-time-code" />
          </label>
          <button className="button" disabled={busy}>
            Entrar
          </button>
          <button type="button" className="link" onClick={() => setSent(false)}>
            Usar outro e-mail
          </button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
    </>
  );
}
