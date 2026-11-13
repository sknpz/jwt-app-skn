import axios from 'axios';
import publicApi from '@/lib/api';
import { clearSessionTokens, getSessionTokens, setSessionTokens } from '@/lib/session';

export async function POST() {
  const { refreshToken } = await getSessionTokens();
  if (!refreshToken) {
    return Response.json({ error: 'Sessão expirada' }, { status: 401 });
  }

  try {
    const { data } = await publicApi.post('/auth/refresh', { refreshToken });
    await setSessionTokens(data.accessToken, data.refreshToken);
    return Response.json({ message: 'Sessão renovada' });
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      await clearSessionTokens();
      return Response.json({ error: 'Sessão expirada' }, { status: 401 });
    }
    return Response.json({ error: 'Não foi possível conectar à API' }, { status: 502 });
  }
}
