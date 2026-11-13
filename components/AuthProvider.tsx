'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import api, { getErrorMessage } from '@/lib/http';
import type { User } from '@/lib/types';

type AuthContextValue = {
  user: User | null;
  error: string | null;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function logout() {
  try {
    await api.post('/logout', null, { baseURL: '/api/session' });
  } finally {
    window.location.href = '/';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<User>('/auth/me')
      .then((response) => setUser(response.data))
      .catch((requestError) => setError(getErrorMessage(requestError, 'Não foi possível carregar a sessão')));
  }, []);

  // Sempre renderiza as telas: o Next precisa delas para validar a navegação.
  return <AuthContext.Provider value={{ user, error, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth precisa estar dentro de AuthProvider');
  }
  return value;
}
