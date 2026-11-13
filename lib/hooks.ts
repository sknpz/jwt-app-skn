'use client';

import { useEffect, useState } from 'react';
import api, { getErrorMessage } from './http';

export function useApiList<T>(url: string) {
  const [items, setItems] = useState<T[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    // Ignora a resposta de uma URL antiga: busca lenta não sobrescreve a nova.
    let ignore = false;
    api.get<T[]>(url)
      .then((response) => {
        if (!ignore) {
          setItems(response.data);
          setError(null);
        }
      })
      .catch((requestError) => {
        if (!ignore) {
          setError(getErrorMessage(requestError, 'Não foi possível carregar os dados'));
        }
      });
    return () => {
      ignore = true;
    };
  }, [url, version]);

  return {
    items: items ?? [],
    loading: items === null && !error,
    error,
    reload: () => setVersion((current) => current + 1),
  };
}

export function useAction() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function run(action: () => Promise<string>) {
    setPending(true);
    setError(null);
    setSuccess(null);
    try {
      setSuccess(await action());
      return true;
    } catch (actionError) {
      setError(getErrorMessage(actionError));
      return false;
    } finally {
      setPending(false);
    }
  }

  return { error, success, pending, run };
}
