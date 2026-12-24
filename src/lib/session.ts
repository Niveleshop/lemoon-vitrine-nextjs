'use client';

/** Sessão da área do cliente neste navegador (30 dias). Sair apaga daqui e encerra na Lemoon. */
const KEY = 'vitrine:customer';

export const getToken = () => window.localStorage.getItem(KEY);
export const saveToken = (token: string) => window.localStorage.setItem(KEY, token);
export const clearToken = () => window.localStorage.removeItem(KEY);
