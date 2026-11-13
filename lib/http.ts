import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const api = axios.create({ baseURL: '/api/v1' });

type TrackedConfig = InternalAxiosRequestConfig & {
  _retried?: boolean;
  _generation?: number;
};

// Fila: quem recebe 401 durante um refresh espera esta mesma promise.
let refreshInProgress: Promise<void> | null = null;

// 401 de requisição enviada antes do último refresh: basta repetir.
let generation = 0;

// Trava entre abas: a API revoga tudo se o mesmo refresh token for usado duas vezes.
function withBrowserLock(task: () => Promise<unknown>): Promise<unknown> {
  if (typeof navigator !== 'undefined' && navigator.locks) {
    return navigator.locks.request('session-refresh', task);
  }
  return task();
}

function refreshSession() {
  refreshInProgress ??= withBrowserLock(() => axios.post('/api/session/refresh'))
    .then(() => {
      generation += 1;
    })
    .finally(() => {
      refreshInProgress = null;
    });
  return refreshInProgress;
}

api.interceptors.request.use((config: TrackedConfig) => {
  config._generation = generation;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as TrackedConfig | undefined;

    if (error.response?.status !== 401 || !config || config._retried) {
      throw error;
    }
    config._retried = true;

    if (config._generation === generation) {
      try {
        await refreshSession();
      } catch (refreshError) {
        // Só 401 encerra a sessão; API fora do ar não desloga.
        if (axios.isAxiosError(refreshError) && refreshError.response?.status === 401) {
          window.location.href = '/';
        }
        throw error;
      }
    }
    return api(config);
  }
);

export function getErrorMessage(error: unknown, fallback = 'Não foi possível concluir a operação') {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error || fallback;
  }
  return fallback;
}

export default api;
