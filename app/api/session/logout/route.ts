import axios from 'axios';
import publicApi from '@/lib/api';
import { clearSessionTokens, getSessionTokens } from '@/lib/session';

export async function POST() {
  const { accessToken, refreshToken } = await getSessionTokens();

  try {
    await publicApi.post(
      '/auth/logout',
      { refreshToken },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
  } catch (error) {
    // A API exige access válido: com 401 o interceptor renova, repete e o refresh é revogado.
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return Response.json({ error: 'Token expirado' }, { status: 401 });
    }
  }

  await clearSessionTokens();
  return Response.json({ message: 'Logout realizado' });
}
