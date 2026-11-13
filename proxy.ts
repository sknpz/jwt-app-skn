import { NextRequest, NextResponse } from 'next/server';

// Só evita mostrar a tela errada; quem valida a sessão de verdade é a API.
export function proxy(req: NextRequest) {
  const hasSession = req.cookies.has('refreshToken');
  const isLoginPage = req.nextUrl.pathname === '/';

  if (!hasSession && !isLoginPage) {
    return NextResponse.redirect(new URL('/', req.url));
  }
  if (hasSession && isLoginPage) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/dashboard/:path*'],
};
